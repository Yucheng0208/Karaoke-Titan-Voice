'use strict';
// Runs in the page that plays the song (YouTube, or another site). Sound goes
// through the karaoke processor, which plays DELAY seconds late so the AI can
// work ahead; the picture is held back by the same amount and drawn on an
// overlay that also hides the page's own controls.
const { ipcRenderer, webFrame } = require('electron');

const AT_ONCE = Boolean(globalThis.ktvAtOnce); // no AI here (Android), so nothing to wait for: far less work for a television
const DELAY = AT_ONCE ? 0.06 : 4.5; // seconds; the least is what centre removal needs
const RATE = 44100;       // the separation model's sample rate
const DOT = 0.8;          // seconds per countdown dot
const isYouTube = /(^|\.)youtube\.com$/.test(location.hostname);
const web = globalThis.ktvWeb; // 'own' or 'youtube' in the web version, see ../web/frame.js
const isEmbed = web === 'youtube'; // YouTube's embedded player: its sound and picture stay as they are
const isOwn = location.protocol === 'ktv:' || web === 'own'; // a file of the user's own
const isPlayer = isOwn || isEmbed || location.protocol === 'https:' && (!isYouTube || location.pathname === '/watch');
const currentId = () => (isEmbed ? youtubeMedia.id : isYouTube ? new URLSearchParams(location.search).get('v') : null);
const pageId = currentId(); // the song this page was opened for

let settings = null;
let media = null;         // the <video> or <audio> element being sung to
let audio = null;         // audio graph, once the worklet is ready
let effects = 'loading';  // 'loading' | 'on' | 'unavailable'
let usingAi = false;
let inAd = false;
let ending = false;
let aiPort = null;
const wired = new WeakSet();

// --- Picture -------------------------------------------------------------

// Keeps the last few seconds as compressed video; raw frames would need gigabytes.
class DelayedPicture {
  constructor(canvas) {
    this.canvas = canvas;
    this.g = canvas.getContext('2d');
    this.chunks = [];
    this.frames = [];
    this.source = '';
    this.last = -1;
    this.key = true;
    if (AT_ONCE) return;
    this.encoder = new VideoEncoder({
      output: (chunk, meta) => {
        if (meta?.decoderConfig) this.config = { ...meta.decoderConfig, optimizeForLatency: true };
        this.chunks.push({ chunk, config: this.config });
      },
      error: (e) => { console.error('KTV encoder:', e); this.encoder = null; },
    });
    this.decoder = new VideoDecoder({
      output: (frame) => this.frames.push(frame),
      error: (e) => { console.error('KTV decoder:', e); this.decoder = null; },
    });
  }

  // The largest size wanted that this computer can keep: what its hardware offers
  // above 4K differs, and VP8 always works.
  async configure(video) {
    const wanted = Math.min(Number(settings.quality) || 1080, this.limit || Infinity);
    const sizes = [wanted, ...[2160, 1440, 1080].filter((h) => h < Math.min(wanted, video.videoHeight))];
    const at = (height) => {
      const scale = Math.min(1, height / video.videoHeight, (height * 16) / 9 / video.videoWidth), even = (n) => Math.max(2, Math.round((n * scale) / 2) * 2);
      const width = even(video.videoWidth), tall = even(video.videoHeight), pixels = width * tall;
      return { width, height: tall, bitrate: Math.round(8e6 * Math.max(1, pixels / (1920 * 1080)) ** 0.75), framerate: 30, latencyMode: 'realtime' };
    };
    let config = null;
    for (const height of sizes) {
      const size = at(height), pixels = size.width * size.height;
      const codecs = pixels <= 1920 * 1088 ? [['avc1.640028']] : pixels <= 4096 * 2304 ? [['avc1.640034']]
        : [['avc1.64003E', 'prefer-hardware'], ['hvc1.1.6.L186.B0', 'prefer-hardware'], ['av01.0.16M.08', 'prefer-hardware']];
      for (const [codec, hardwareAcceleration = 'no-preference'] of codecs) {
        const attempt = { ...size, codec, hardwareAcceleration };
        const [a, b] = await Promise.all([VideoEncoder.isConfigSupported(attempt), VideoDecoder.isConfigSupported({ codec, codedWidth: size.width, codedHeight: size.height })]).catch(() => []);
        if (a?.supported && b?.supported) { config = attempt; break; }
      }
      if (config) break;
    }
    config ||= { ...at(Math.min(wanted, 1080)), codec: 'vp8' };
    this.encoder?.configure(config);
    this.height = config.height;
    this.tried = this.missed = 0;
    this.key = true;
    this.ready = true;
  }

  // Too much for this computer: the next smaller size.
  keepUp(missed) {
    this.tried++;
    if (missed) this.missed++;
    if (this.tried < 90) return;
    if (this.missed > 30 && this.height > 1080) { this.limit = [2160, 1440, 1080].find((h) => h < this.height); this.source = ''; }
    this.tried = this.missed = 0;
  }

  capture(video, now) {
    if (!settings || !this.encoder || !video.videoWidth || now - this.last < 1 / 32) return;
    const source = `${video.videoWidth}x${video.videoHeight}`;
    if (source !== this.source) {
      this.source = source;
      this.ready = false;
      this.configure(video);
    }
    if (!this.ready) return;
    this.last = now;
    const busy = this.encoder.encodeQueueSize > 3;
    this.keepUp(busy);
    if (busy) return;
    const frame = new VideoFrame(video, { timestamp: Math.round(now * 1e6) });
    this.encoder.encode(frame, { keyFrame: this.key });
    this.key = false;
    frame.close();
  }

  // Draws the frame captured at `when`. False while there is nothing to show.
  draw(when) {
    this.fresh = false;
    if (!this.decoder) return false;
    while (this.chunks.length && this.chunks[0].chunk.timestamp / 1e6 < when + 0.2 && this.decoder.decodeQueueSize < 8) {
      const { chunk, config } = this.chunks.shift();
      if (config !== this.decoding) { this.decoder.configure(config); this.decoding = config; }
      this.decoder.decode(chunk);
    }
    while (this.frames.length > 1 && this.frames[1].timestamp / 1e6 <= when) this.frames.shift().close();
    const frame = this.frames[0];
    if (!frame || frame.timestamp / 1e6 > when) return this.shown;
    if (this.canvas.width !== frame.displayWidth) this.canvas.width = frame.displayWidth;
    if (this.canvas.height !== frame.displayHeight) this.canvas.height = frame.displayHeight;
    this.g.drawImage(frame, 0, 0);
    this.frames.shift().close();
    this.shown = this.fresh = true;
    return true;
  }

  // The video as it is now.
  copy(video, most = Infinity) {
    const scale = Math.min(1, most / video.videoHeight), width = Math.round(video.videoWidth * scale), height = Math.round(video.videoHeight * scale);
    if (this.canvas.width !== width) this.canvas.width = width;
    if (this.canvas.height !== height) this.canvas.height = height;
    this.g.drawImage(video, 0, 0, width, height);
    this.height = height;
  }

  // A new picture without any delay.
  show(video) {
    if (!video.videoWidth || !settings) return;
    this.copy(video, Number(settings.quality) || 1080);
    this.shown = this.fresh = true;
  }

  // Encode again at the size now wanted.
  restart() { this.source = ''; this.limit = 0; }

  flush() {
    for (const f of this.frames) f.close();
    this.frames = [];
    this.chunks = [];
    if (this.decoder?.state === 'configured') this.decoder.reset();
    this.decoding = null;
    this.source = ''; // forces a fresh key frame and decoder config
    this.last = -1;
    this.shown = false;
  }
}

// --- Overlay ---------------------------------------------------------------

const make = (tag, css, parent) => {
  const el = document.createElement(tag);
  el.style.cssText = css;
  parent?.append(el);
  return el;
};
const FONT = '-apple-system, "PingFang TC", "Hiragino Sans", "Noto Sans CJK TC", sans-serif';
// Shared characters are drawn differently in each language.
const FONTS = {
  'zh-TW': '"PingFang TC", "Noto Sans CJK TC"', 'zh-HK': '"PingFang HK", "Noto Sans CJK HK"', 'zh-CN': '"PingFang SC", "Noto Sans CJK SC"',
  ja: '"Hiragino Sans", "Noto Sans CJK JP"', ko: '"Apple SD Gothic Neo", "Noto Sans CJK KR"',
};

const PART_COLOURS = { m: '#4aa8ff', f: '#ff7ab8', b: '#ffd23f' };

// How much of a line has been sung, 0 to 1. Without word times it is estimated
// from the length of the line, within the time it has.
function progress(line, next, time) {
  if (line.words) {
    const { words, text } = line;
    let i = words.length - 1;
    while (i > 0 && words[i][0] > time) i--;
    const [from, start] = words[i];
    const [to, end] = words[i + 1] || [Math.min(from + 0.8, next?.time ?? Infinity), text.length];
    return (start + (end - start) * Math.min(1, Math.max(0, (time - from) / Math.max(0.05, to - from)))) / text.length;
  }
  // One unit per character in Chinese, Japanese and Korean, per syllable elsewhere.
  const units = (line.text.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]|[aeiouy\u00c0-\u024f\u1e00-\u1eff]+/gi) || []).length;
  const length = Math.min(((next?.time ?? Infinity) - line.time) * 0.92, units * 0.36 + 0.6);
  return Math.min(1, Math.max(0, (time - line.time) / length));
}

const overlay = {
  build() {
    // The page behind may be longer than the window; its scroll bar would stand beside the picture.
    // Other sites can still be scrolled, which their players may need.
    for (const [name, value] of isOwn || isYouTube ? [['overflow', 'hidden']] : [['scrollbar-width', 'none']]) document.documentElement.style.setProperty(name, value, 'important');
    this.host = make('div', 'all:initial;position:fixed;inset:0;z-index:2147483647;overflow:hidden;background:#000;');
    const root = this.host.attachShadow({ mode: 'closed' });
    const layer = make('div', 'position:absolute;inset:0;container-type:size;color:#fff;', root);
    this.layer = layer;
    this.canvas = make('canvas', 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;', layer);
    this.sharp = make('canvas', 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:none;', layer);
    this.message = make('div', `position:absolute;inset:0;background:#000;font:700 7cqh ${FONT};`, layer);
    this.ads = make('div', 'position:absolute;inset:0;', this.message);
    this.preparing = make('div', '', this.message);
    this.letters = make('div', '', this.preparing);
    this.coming = make('div', '', this.preparing);
    this.comingWhat = make('div', 'font-size:.62em;opacity:.8;', this.coming);
    this.comingName = make('div', 'max-width:100%;', this.coming);
    this.caption = make('div', `position:absolute;left:8%;right:8%;bottom:7%;text-align:center;white-space:pre-line;font:600 calc(5cqh * var(--size))/1.35 ${FONT};text-shadow:0 0 6px #000,0 2px 4px #000;`, layer);
    this.lyrics = make('div', `position:absolute;left:5%;right:5%;bottom:5%;display:grid;font:700 calc(7cqh * var(--size))/1.4 ${FONT};paint-order:stroke;-webkit-text-stroke:.17em #000;white-space:pre;`, layer);
    // Each row is the words twice: plain, and coloured on top, uncovered from the left.
    this.rows = [0, 1].map(() => {
      const el = make('div', 'position:relative;width:max-content;height:1.4em;', this.lyrics);
      return { el, plain: make('span', '', el), sung: make('span', 'position:absolute;left:0;top:0;', el), shown: null };
    });
    this.dots = make('div', 'position:absolute;left:8%;bottom:24%;display:flex;gap:2.4cqh;', layer);
    for (let i = 0; i < 3; i++) make('i', 'width:6cqh;height:6cqh;border-radius:50%;border:.6cqh solid #fff;box-shadow:0 0 12px #000;', this.dots);
    this.name = make('div', `position:absolute;left:8%;right:8%;top:22%;text-align:center;font:800 8cqh/1.3 ${FONT};`, layer);
    this.party = new Party(make('canvas', 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;', layer));
    // The way in for everyone, large enough to scan from the sofa.
    this.time = make('div', `position:absolute;right:2.5cqh;top:2.5cqh;display:none;padding:.6cqh 2cqh;border-radius:4cqh;background:#0008;font:700 4cqh/1.3 ${FONT};font-variant-numeric:tabular-nums;white-space:pre;`, layer);
    setInterval(() => this.clock(), 1000);
    this.invite = make('div', `position:absolute;left:0;right:0;top:36%;display:none;justify-items:center;gap:2cqh;font:700 4.6cqh/1.3 ${FONT};text-align:center;white-space:pre-line;`, layer);
    this.inviteQr = make('canvas', 'height:38cqh;padding:1.6cqh;border-radius:2cqh;background:#fff;box-shadow:0 0 8cqh #0009;', this.invite);
    this.inviteText = make('div', 'padding:0 6cqw;text-wrap:balance;', this.invite);
    // The QR code, bottom right: while a song is prepared and when nobody sings.
    this.card = make('div', `position:absolute;right:2.5cqh;bottom:2.5cqh;display:none;align-items:center;gap:2cqh;max-width:70cqw;padding:1.6cqh;border-radius:2cqh;background:#000b;font:600 3.2cqh/1.35 ${FONT};`, layer);
    this.qr = make('canvas', 'width:24cqh;border-radius:1cqh;flex:none;', this.card);
    const beside = make('div', 'display:grid;gap:.6cqh;', this.card);
    this.scan = make('div', 'max-width:34cqh;text-wrap:balance;', beside);
    this.pin = make('div', 'font-size:5cqh;font-variant-numeric:tabular-nums;', beside);
    // The same code in the middle of the song for a few seconds, when it is clicked.
    this.big = make('div', `position:absolute;inset:0;display:none;place-content:center;justify-items:center;gap:2.4cqh;background:#000a;font:700 5cqh/1.3 ${FONT};text-align:center;`, layer);
    this.bigQr = make('canvas', 'height:60cqh;padding:2cqh;border-radius:2.4cqh;background:#fff;', this.big);
    this.bigText = make('div', '', this.big);
    if (!isEmbed) {
      this.picture = new DelayedPicture(this.canvas);
      this.sharpener = new Sharpener(this.sharp);
    }
    document.documentElement.append(this.host);
    this.dots.style.display = 'none';
    if (settings) this.drawQr(settings.qr);
    const loop = () => { requestAnimationFrame(loop); this.frame(); };
    loop();
  },

  captions: [],
  entries: [],

  frame() {
    if (!settings) return;
    const on = effects === 'on' && !inAd;
    // Other sites keep their own page visible, so only the video itself is covered.
    // A page that is not covered may need one press to begin; once it plays, touching it does nothing.
    if (isEmbed || (!isYouTube && !isOwn)) {
      if (media && (!media.paused || media.currentTime > 0)) this.shielded = true;
      this.shield ||= make('div', 'all:initial;position:fixed;inset:0;z-index:2147483647;');
      if (this.shielded && !this.shield.isConnected) document.documentElement.append(this.shield);
    }
    if (isEmbed) {
      this.host.style.pointerEvents = 'none';
      this.host.style.background = 'transparent';
    } else if (!isYouTube && !isOwn) {
      const r = media instanceof HTMLVideoElement && on ? media.getBoundingClientRect() : { width: 0 };
      this.host.style.display = r.width ? 'block' : 'none';
      if (r.width) Object.assign(this.host.style, { inset: 'auto', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, pointerEvents: 'none' });
    } else {
      // Nobody sees or reaches YouTube's page; only skipping an ad opens it for a moment.
      this.host.style.pointerEvents = skipping ? 'none' : 'auto';
      this.host.style.background = effects === 'unavailable' && isOwn ? 'transparent' : '#000';
      // YouTube's page is wider than a phone, and what is fixed to it grows along: only what is seen counts.
      const v = visualViewport, zoomed = Math.abs(v.scale - 1) > 0.001 || Math.abs(innerWidth - v.width) > 1;
      if (zoomed || this.zoomed) Object.assign(this.host.style, zoomed ? { inset: 'auto', left: `${v.offsetLeft}px`, top: `${v.offsetTop}px`, width: `${v.width}px`, height: `${v.height}px` } : { inset: '0', width: 'auto', height: 'auto' });
      this.zoomed = zoomed;
      if (!this.host.isConnected) document.documentElement.append(this.host);
    }
    const when = audio ? audio.ctx.currentTime - DELAY : -1;
    // A song without a picture shows its name between moving lights.
    const soundOnly = isOwn && on && media.readyState > 0 && !media.videoWidth;
    this.begun ||= audio?.ctx.currentTime || 0;
    // Without the karaoke sound the picture is not held back either.
    const live = isYouTube && !isEmbed && effects === 'unavailable' && !inAd && media instanceof HTMLVideoElement && media.readyState > 1 && media.videoWidth > 0;
    if (live) this.picture.copy(media);
    const showing = isEmbed ? Boolean(media) : live || on && (soundOnly ? when >= this.begun : AT_ONCE ? this.picture.shown : this.picture.draw(when));
    const late = isEmbed || live ? 0 : DELAY * settings.tempo;
    this.canvas.style.display = showing && !soundOnly && !isEmbed ? 'block' : 'none';
    this.name.style.display = showing && soundOnly ? 'block' : 'none';
    ktvRoll(this.name, document.title);
    // Without a graphics card the repair can hold everything up; then do without.
    const now = performance.now();
    if (this.sharp.style.display === 'block') this.pace = (this.pace || 16) * 0.95 + Math.min(300, now - this.lastFrame) * 0.05;
    this.lastFrame = now;
    if (this.pace > (AT_ONCE ? 40 : 60)) this.tooSlow = true;
    if (!showing || soundOnly || isEmbed || live || !settings.enhance || this.tooSlow) this.sharp.style.display = 'none';
    else if (this.picture.fresh || this.sharp.style.display === 'none') {
      this.sharp.style.display = 'block'; // first, so that its size is known
      if (!this.sharpener.draw(this.canvas)) this.sharp.style.display = 'none';
      if (AT_ONCE) this.picture.fresh = false;
    }
    const preparing = !showing && (isEmbed ? !youtubeMedia.failed : isYouTube || effects !== 'unavailable');
    this.prepare(preparing, showing && soundOnly);
    const ads = preparing && settings.ads.length > 0;
    this.layer.style.setProperty('--size', settings.textSize);
    this.layer.style.cursor = settings.hideCursor ? 'none' : 'default';

    while (this.captions.length > 1 && this.captions[1].at <= when) this.captions.shift();
    this.caption.textContent = showing && settings.captions && this.captions[0]?.at <= when ? this.captions[0].shown ?? this.captions[0].text : '';

    const words = showing && settings.lyrics?.lines.length ? settings.lyrics : null;
    this.lyrics.style.display = words ? 'grid' : 'none';
    if (words) {
      this.caption.textContent = '';
      const time = media.currentTime - late - words.offset;
      this.sing(words, time);
    }
    const resting = showing && (words ? this.interlude(words, media.currentTime - late - words.offset) : this.unsung());
    if (resting) this.lyrics.style.display = 'none';
    // The bar below shows the code too, except while full screen hides it.
    const alone = settings.hideCursor || (AT_ONCE && innerWidth < 1000); // nor has a phone's bar room for it
    this.card.style.display = settings.qr && (resting || ads) ? 'flex' : 'none';
    this.qr.style.display = this.pin.style.display = alone || ads ? 'block' : 'none';
    this.pin.textContent = `PIN ${settings.pin}`;
    this.scan.textContent = resting ? settings.text.scanHere : settings.text.scan;

    while (this.entries.length && this.entries[0] <= (audio?.ctx.currentTime ?? 0)) this.entries.shift();
    const left = this.entries.length ? this.entries[0] - audio.ctx.currentTime : Infinity;
    this.dots.style.display = showing && left <= 3 * DOT ? 'flex' : 'none';
    [...this.dots.children].forEach((d, i) => { d.style.background = i < Math.ceil(left / DOT) ? settings.accent : 'transparent'; });
  },

  // While a song is being prepared: the user's own advertisements in turn, or
  // moving lights with hopping letters.
  prepare(on, lights) {
    this.message.style.display = on ? 'block' : 'none';
    const ads = on ? settings.ads : [];
    this.party.wait(lights || (on && !ads.length) ? settings.accent : null, lights);
    const { text, qr } = settings;
    this.invite.style.display = on && !ads.length && qr ? 'grid' : 'none';
    this.inviteText.textContent = `${text.scanInvite}\nPIN ${settings.pin}`;
    // "Getting the song ready" and "Up next: ..." take turns.
    const now = performance.now(), turned = now > (this.turnEnd || 0);
    if (turned) { this.nameTurn = !this.nameTurn; this.turnEnd = now + 3500; }
    const turnOf = text.comingUp && this.nameTurn;
    this.letters.style.display = turnOf ? 'none' : 'block';
    this.coming.style.display = turnOf ? 'block' : 'none';
    // What it is stands above, the name below.
    if (this.comingWhat.textContent !== text.comingUp) this.comingWhat.textContent = text.comingUp;
    const pass = ktvRoll(this.comingName, text.title || '');
    if (turned && turnOf) this.turnEnd = now + Math.max(3500, pass); // a long name is seen to its end
    this.comingName.lang = settings.titleLanguage;
    const key = on ? JSON.stringify([text.preparing, ads, Boolean(qr)]) : '';
    if (key === this.prepared) return;
    this.prepared = key;
    clearTimeout(this.adTimer);
    this.ads.replaceChildren();
    this.letters.replaceChildren();
    if (!on) return;
    this.preparing.style.cssText = ads.length
      ? `position:absolute;${settings.clock && settings.clockPlace === 'left' ? 'right' : 'left'}:2.5cqh;top:2.5cqh;padding:1cqh 2.2cqh;border-radius:4cqh;background:#000b;font-size:3.4cqh;max-width:${settings.clock ? 55 : 80}cqw;`
      : `position:absolute;left:5%;right:5%;top:${qr ? 4 : 30}%;height:28cqh;display:grid;grid-template-columns:minmax(0,1fr);align-content:center;text-align:center;line-height:1.25;`;
    [...text.preparing].forEach((letter, i) => {
      const el = make('span', 'display:inline-block;white-space:pre;', this.letters);
      el.textContent = letter;
      el.animate([{ transform: 'none' }, { transform: 'translateY(-.32em) rotate(-5deg)', offset: 0.2 }, { transform: 'none', offset: 0.4 }, { transform: 'none' }], { duration: 1500, delay: i * 90, iterations: Infinity });
    });
    let turn = settings.adTurn;
    const next = () => {
      const src = ads[turn++ % ads.length];
      const el = make(/\.(mp4|m4v|mov|webm)$/i.test(src) ? 'video' : 'img', 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;');
      const after = (ms) => { if (el.isConnected) { clearTimeout(this.adTimer); this.adTimer = setTimeout(next, ms); } };
      el.addEventListener('error', () => after(1000));
      this.ads.replaceChildren(el);
      if (el instanceof HTMLVideoElement) { el.muted = el.autoplay = true; el.addEventListener('ended', () => after(0)); }
      else after(5000);
      el.src = src;
    };
    if (ads.length) next();
  },

  // Whether nobody sings for a while: a few seconds after a line, until a few
  // seconds before the next one.
  interlude({ lines }, time) {
    let i = lines.length - 1;
    while (i >= 0 && lines[i].time > time) i--;
    while (i > 0 && !lines[i].text && !lines[i - 1].text) i--;
    const line = lines[i], next = lines.find((l) => l.text && l.time > time);
    const from = !line ? 0 : line.text ? line.time + 7 : line.time + 1;
    const to = next ? next.time - 4 : Infinity;
    return time >= from && time < to && to - from >= 4;
  },

  // The same without lyrics, from the voice that the AI hears. It hears about
  // four seconds ahead, so the hint is gone before the singing starts.
  heard: 0, voiced: 0,
  unsung() {
    if (!audio) return false;
    const now = audio.ctx.currentTime;
    return usingAi && now - this.heard < 2 && now - this.voiced > 5;
  },

  // One line (or line and next line) of the lyrics.
  sing(words, time) {
    const lines = words.lines.filter((l) => l.text);
    if (this.lyrics.lang !== words.language) {
      this.lyrics.lang = words.language;
      this.lyrics.style.fontFamily = `${FONTS[words.language] || ''}${FONTS[words.language] ? ', ' : ''}${FONT}`;
    }
    let i = lines.length - 1;
    while (i >= 0 && lines[i].time > time) i--;
    // A line stays until the next one, unless the words' own timing has a break.
    const gap = words.lines.find((l) => !l.text && l.time > (lines[i]?.time ?? 0));
    const over = i >= 0 && gap && gap.time <= time && gap.time > lines[i].time && gap.time < (lines[i + 1]?.time ?? Infinity);
    const sides = settings.lyricsLayout === 'sides';
    const now = over ? null : lines[i], next = settings.nextLine ? lines[i + 1] : null;
    // Karaoke style: lines alternate between upper left and lower right.
    const rows = sides && (i + 2) % 2 ? [next, now] : [now, next];
    this.rows.forEach((row, n) => {
      const line = rows[n];
      row.el.style.display = line || !sides ? 'block' : 'none';
      row.el.style.gridRow = n + 1;
      row.el.style.justifySelf = !sides ? 'center' : n ? 'end' : 'start';
      const colour = PART_COLOURS[line?.part] || settings.accent;
      const waiting = line && line === next;
      row.sung.style.color = colour;
      row.plain.style.color = waiting && line.part ? colour : '#fff';
      row.plain.style.opacity = waiting && !sides ? 0.75 : 1;
      const key = `${line?.text}|${settings.textSize}|${this.layer.clientWidth}|${this.layer.clientHeight}`;
      if (row.shown !== key) {
        row.shown = key;
        row.plain.textContent = row.sung.textContent = line?.text || '';
        row.el.style.fontSize = '';
        const room = this.lyrics.clientWidth, wide = row.el.offsetWidth;
        if (wide > room) row.el.style.fontSize = `${room / wide}em`;
      }
      const done = line && line === now ? progress(line, lines[i + 1], time) : 0;
      row.sung.style.clipPath = `inset(-20% ${done >= 1 ? -10 : 100 - done * 100}% -20% ${done > 0 ? -10 : 0}%)`;
    });
  },

  drawQr(url) {
    if (url === this.qrShown) return;
    this.qrShown = url;
    if (!url) return;
    // Drawn from bytes, since the page's own rules may refuse data: images.
    const bytes = Uint8Array.from(atob(url.split(',')[1]), (c) => c.charCodeAt(0));
    createImageBitmap(new Blob([bytes], { type: 'image/png' })).then((image) => {
      for (const canvas of [this.qr, this.inviteQr, this.bigQr]) {
        Object.assign(canvas, { width: image.width, height: image.height });
        canvas.getContext('2d').drawImage(image, 0, 0);
      }
    });
  },

  // The QR code, large, until it shrinks by itself.
  enlarge(ms) {
    if (!settings.qr) return;
    clearTimeout(this.bigTimer);
    this.bigText.textContent = `${settings.text.scan}  PIN ${settings.pin}`;
    this.big.style.display = ms ? 'grid' : 'none';
    this.bigQr.animate([{ transform: 'translate(40cqw, 40cqh) scale(.2)' }, { transform: 'none' }], { duration: 250, easing: 'ease-out' });
    this.bigTimer = setTimeout(() => { this.big.style.display = 'none'; }, ms);
  },

  // The time of day, in the corner, for whoever asked for it.
  clock() {
    const corner = settings?.clock && settings.clockText && settings.clockPlace !== 'marquee', left = settings?.clockPlace === 'left';
    this.time.style.display = corner ? 'block' : 'none';
    this.time.style.left = left ? '2.5cqh' : 'auto';
    this.time.style.right = left ? 'auto' : '2.5cqh';
    if (this.live && settings?.clockText) this.bar.firstElementChild.textContent = settings.clockText;
    this.time.style.top = `calc(${this.low || 0}px + 2.5cqh)`;
    if (settings?.clock) this.time.textContent = settings.clockText;
  },

  marquee(line) {
    this.bar?.remove();
    this.bar = null;
    this.live = false;
    this.low = line ? line.height : 0;
    this.clock();
    if (!line) return;
    const { text, color, ink, height, duration } = line;
    this.bar = make('div', `position:absolute;left:0;right:0;top:0;height:${height}px;overflow:hidden;white-space:nowrap;font:600 ${height / 2}px/${height}px ${FONT};text-shadow:0 0 5px #0008;`, this.layer);
    Object.assign(this.bar.style, { background: color, color: ink });
    const words = make('span', 'position:absolute;left:0;', this.bar), from = this.bar.clientWidth;
    words.textContent = text;
    this.live = Boolean(line.live);
    words.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${-words.offsetWidth}px)` }], { duration, fill: 'forwards' });
  },

  // Greetings from the phones float over the upper half, clear of the lyrics.
  say(text) {
    this.lane = ((this.lane ?? -1) + 1) % 5;
    const el = make('div', `position:absolute;left:100%;top:calc(${this.low || 0}px + ${6 + this.lane * 9}%);white-space:nowrap;font:600 4.6cqh ${FONT};text-shadow:0 0 6px #000,0 2px 4px #000;`, this.layer);
    el.textContent = text;
    el.animate([{ transform: 'none' }, { transform: 'translateX(calc(-100cqw - 100%))' }], { duration: 9000 });
    setTimeout(() => el.remove(), 9000);
  },

  flush() {
    this.voiced = 0;
    this.begun = audio?.ctx.currentTime || 0;
    this.picture.flush();
    this.captions = [];
    this.entries = [];
  },
};

// --- Sound -------------------------------------------------------------------

const audioReady = !isPlayer || isEmbed ? Promise.resolve() : (async () => {
  const ctx = new AudioContext({ latencyHint: 'playback', sampleRate: RATE });
  await ctx.audioWorklet.addModule(typeof ktvWorklet === 'string' ? ktvWorklet : web ? '/ktv-processor.js' : 'ktv://app/ktv-processor.js');
  const node = new AudioWorkletNode(ctx, 'ktv-processor', {
    outputChannelCount: [2], channelCount: 2, channelCountMode: 'explicit', processorOptions: { delay: DELAY, ai: !AT_ONCE },
  });
  const bass = new BiquadFilterNode(ctx, { type: 'lowshelf', frequency: 160 });
  const mid = new BiquadFilterNode(ctx, { type: 'peaking', frequency: 1200, Q: 0.7 });
  const treble = new BiquadFilterNode(ctx, { type: 'highshelf', frequency: 5000 });
  const gain = new GainNode(ctx);
  const limiter = new DynamicsCompressorNode(ctx, { threshold: -2, knee: 0, ratio: 20, attack: 0.002, release: 0.1 });
  const level = new GainNode(ctx), meter = new AnalyserNode(ctx, { fftSize: 4096 });
  node.connect(meter);
  node.connect(level).connect(bass).connect(mid).connect(treble).connect(gain).connect(limiter).connect(ctx.destination);
  node.port.onmessage = ({ data }) => {
    if (data.type === 'block') aiPort?.postMessage({ at: data.at, l: data.l, r: data.r, reset: data.reset });
    else if (data.type === 'ai') usingAi = data.on;
    else if (data.type === 'ahead') {
      // `time` is the position in the song at which each note is sung.
      const heard = media ? media.currentTime - DELAY * settings.tempo : 0;
      ipcRenderer.send('stage:ahead', { uid: settings.uid, notes: data.notes.map((n) => ({ ...n, time: heard + n.in * settings.tempo })) });
      overlay.heard = ctx.currentTime;
      if (!overlay.voiced || data.notes.some((n) => n.singing)) overlay.voiced = ctx.currentTime;
      overlay.entries.push(...data.entries.filter((s) => s > DOT).map((s) => ctx.currentTime + s));
    }
  };
  audio = { ctx, node, gain, bass, mid, treble, level, meter };
  setInterval(evenOut, 100);
  apply();
})().catch((e) => { effects = 'unavailable'; console.error('KTV audio:', e); });

ipcRenderer.on('stage:ai', (e) => {
  [aiPort] = e.ports;
  aiPort.onmessage = ({ data }) => {
    audio?.node.port.postMessage({ type: 'separated', ...data }, [data.l.buffer, data.r.buffer]);
  };
});

let sink = '';
async function chooseOutput() {
  if (!audio || settings.output === sink) return;
  sink = settings.output;
  try {
    const device = sink && (await navigator.mediaDevices.enumerateDevices()).find((d) => d.kind === 'audiooutput' && d.label === sink);
    await audio.ctx.setSinkId(device ? device.deviceId : '');
  } catch (e) { console.error('KTV output:', e); }
}

// Every song about as loud as the next: the song's own average so far, silence
// left out, decides how much louder or softer it is played.
const EVEN = { loud: 0.13, least: 0.5, most: 1.6, quiet: 0.004, from: 20, window: 600 }; // the last two in tenths of a second
// The automatic style: the song's balance of bass, mid and treble so far decides.
const tone = { bass: 0, treble: 0, n: 0, set: false, power: { bass: 0, mid: 0, treble: 0 }, bins: new Float32Array(2048) };
function listenForTone() {
  const { meter, ctx } = audio, { bins, power } = tone, hz = ctx.sampleRate / meter.fftSize;
  meter.getFloatFrequencyData(bins);
  const now = { bass: 0, mid: 0, treble: 0 };
  for (let i = Math.ceil(30 / hz); i * hz < 14000; i++) now[i * hz < 160 ? 'bass' : i * hz < 3500 ? 'mid' : 'treble'] += 10 ** (bins[i] / 10);
  tone.n = Math.min(900, tone.n + 1);
  for (const band of Object.keys(power)) power[band] += (now[band] - power[band]) / tone.n;
  if (tone.n < 50 || tone.n % 20) return; // from five seconds on, every two
  const { bass, treble } = ktvStyles.balance(power);
  if (bass === tone.bass && treble === tone.treble) return;
  Object.assign(tone, { bass, treble, set: true });
  apply();
  tone.set = false;
}
const heardSoFar = { power: 0, n: 0, samples: new Float32Array(4096) };
function evenOut() {
  const { samples } = heardSoFar, { level, meter, ctx } = audio;
  let to = 1;
  if (settings?.soundStyle === 'auto' && media && !media.paused && !inAd) listenForTone();
  if (settings?.evenSound) {
    meter.getFloatTimeDomainData(samples);
    const power = samples.reduce((sum, x) => sum + x * x, 0) / samples.length;
    if (power > EVEN.quiet ** 2) {
      heardSoFar.n = Math.min(EVEN.window, heardSoFar.n + 1);
      heardSoFar.power += (power - heardSoFar.power) / heardSoFar.n;
    }
    if (heardSoFar.n >= EVEN.from) to = Math.min(EVEN.most, Math.max(EVEN.least, EVEN.loud / Math.sqrt(heardSoFar.power)));
  }
  level.gain.setTargetAtTime(to, ctx.currentTime, 1);
}

function apply() {
  if (!settings) return;
  if (media && media.playbackRate !== settings.tempo) {
    media.preservesPitch = true;
    media.playbackRate = settings.tempo;
  }
  // Without the karaoke sound the page has to be quiet by itself.
  if (media && effects === 'unavailable') { if (isEmbed) media.silence(Boolean(settings.silent)); else if (isYouTube) media.muted = Boolean(settings.silent); }
  if (!audio) return;
  const { vocalRemoval, channel, key } = settings;
  audio.node.port.postMessage({ type: 'set', vocalRemoval, channel, key });
  const now = audio.ctx.currentTime;
  audio.gain.gain.setTargetAtTime(settings.silent ? 0 : settings.volume, now, 0.03);
  for (const band of ['bass', 'mid', 'treble']) audio[band].gain.setTargetAtTime(settings[band] + (settings.soundStyle === 'auto' && tone[band] || 0), now, tone.set ? 0.8 : 0.03);
  chooseOutput();
}

function flush() {
  audio?.node.port.postMessage({ type: 'flush' });
  overlay.flush();
  ending = false;
  ipcRenderer.send('stage:ahead', null);
}

async function wire(el) {
  await audioReady;
  if (!audio || wired.has(el)) return;
  // A cross-origin file would come out silent, so leave it untouched.
  const src = el.currentSrc;
  if (!src.startsWith('blob:') && new URL(src, location.href).origin !== location.origin && !el.crossOrigin) {
    console.error('KTV audio: from', new URL(src, location.href).host);
    effects = 'unavailable';
    return;
  }
  wired.add(el);
  audio.ctx.createMediaElementSource(el).connect(audio.node);
  if (audio.ctx.state === 'suspended' && !el.paused) await audio.ctx.resume();
  effects = 'on';
  if (el instanceof HTMLVideoElement) {
    const grab = () => {
      el.requestVideoFrameCallback(grab);
      if (el !== media || inAd) return;
      try { if (AT_ONCE) overlay.picture.show(el); else overlay.picture.capture(el, audio.ctx.currentTime); } catch (e) { console.error('KTV picture:', e); }
    };
    el.requestVideoFrameCallback(grab);
  }
  report();
}

// --- Page --------------------------------------------------------------------

const adShowing = () => isYouTube && Boolean(document.querySelector('#movie_player.ad-showing'));

// Ads are muted and covered, and skipped as soon as YouTube offers the button.
function watchAds() {
  const ad = adShowing();
  if (ad !== inAd) {
    inAd = ad;
    audio?.node.port.postMessage({ type: 'set', muted: ad });
    flush();
  }
  if (!ad) return;
  const button = document.querySelector('.ytp-skip-ad-button, .ytp-ad-skip-button-modern, .ytp-ad-skip-button');
  const r = button?.getBoundingClientRect();
  if (!r?.width || skipping || performance.now() - skipped < 1000) return;
  skipped = performance.now();
  const { scale, offsetLeft, offsetTop } = visualViewport;
  skipping = { x: (r.left + r.width / 2 - offsetLeft) * scale, y: (r.top + r.height / 2 - offsetTop) * scale };
  overlay.host.style.pointerEvents = 'none';
  // Two frames later the page can be clicked; a busy or hidden page draws late or not at all.
  let pressed = false;
  const press = () => {
    if (pressed) return;
    pressed = true;
    if (!adShowing()) { skipping = null; return; } // it ended by itself
    ipcRenderer.send('stage:skip-ad', skipping);
    setTimeout(() => { skipping = null; }, 250);
  };
  requestAnimationFrame(() => requestAnimationFrame(press));
  setTimeout(press, 300);
}
let skipping = null; // where the ad's skip button is, while it is being pressed
let skipped = -Infinity;
if (isYouTube && isPlayer && !isEmbed) {
  // Whatever else gets past the cover goes nowhere.
  for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'auxclick', 'dblclick', 'contextmenu', 'touchstart', 'touchmove', 'touchend', 'wheel']) {
    window.addEventListener(type, (e) => {
      if (e.target === overlay.host || (skipping && Math.hypot(e.clientX - skipping.x, e.clientY - skipping.y) < 3)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    }, { capture: true, passive: false });
  }
}

function watchCaptions() {
  if (!isYouTube || !audio) return;
  const text = [...document.querySelectorAll('.ytp-caption-window-container .caption-visual-line')].map((l) => l.textContent).join('\n');
  if (text === (overlay.captions.at(-1)?.text ?? '')) return;
  overlay.captions.push({ at: audio.ctx.currentTime, text });
  if (/[\u3400-\u9fff]/.test(text)) ipcRenderer.send('stage:caption', text);
}

function report(extra) {
  if (!settings || !isPlayer) return;
  const failed = isEmbed ? youtubeMedia.failed : isYouTube && Boolean(document.querySelector('#movie_player .ytp-error, yt-playability-error-supported-renderers:not([hidden])'));
  if (!media && !failed) return;
  const late = effects === 'on' ? DELAY * settings.tempo : 0;
  const title = isEmbed ? youtubeMedia.title : isYouTube ? document.title.replace(/^\(\d+\)\s*/, '').replace(/ - YouTube$/, '').replace(/^YouTube$/, '') : document.title;
  ipcRenderer.send('stage:status', {
    uid: settings.uid,
    pageId,
    id: currentId(),
    title,
    time: media ? Math.max(0, media.currentTime - late) : 0,
    duration: media && Number.isFinite(media.duration) ? media.duration : 0,
    paused: media ? media.paused && !ending : true,
    ad: inAd,
    effects,
    ai: usingAi,
    height: Math.min(media?.videoHeight || 0, (effects === 'on' && overlay.picture?.height) || Infinity),
    failed,
    ...extra,
  });
}

// Slow televisions sometimes stop in the middle of a song that is already loaded.
const still = { at: 0, since: 0, tries: 0 };
setInterval(() => {
  const now = performance.now(), el = media;
  if (!el || el.paused || el.ended || el.seeking || inAd || Math.abs(el.currentTime - still.at) > 0.05) {
    if (still.tries && el?.currentTime > still.from + 10) still.tries = 0;
    Object.assign(still, { at: el?.currentTime || 0, since: now });
    return;
  }
  if (now - still.since < 6000) return;
  still.since = now;
  const { buffered, currentTime } = el;
  const loaded = [...Array(buffered.length).keys()].some((i) => buffered.start(i) <= currentTime + 0.5 && buffered.end(i) > currentTime + 2);
  if (!loaded || ++still.tries > 5) return; // it waits for the network
  still.from = currentTime;
  console.error('KTV: the song stood still at', currentTime.toFixed(1));
  if (audio?.ctx.state !== 'running') audio?.ctx.resume();
  else el.currentTime = currentTime + 0.3 * still.tries;
}, 1000);

// Media events do not bubble, but they can be captured on the document.
const isMain = (el) => el instanceof HTMLMediaElement
  && (isYouTube ? Boolean(el.closest('#movie_player')) || !document.querySelector('#movie_player') : !el.muted);
document.addEventListener('playing', (e) => {
  if (!isMain(e.target)) return;
  media = e.target;
  audio?.ctx.resume();
  wire(media);
  apply();
  report();
}, true);
document.addEventListener('ratechange', (e) => { if (e.target === media) apply(); }, true);
document.addEventListener('pause', (e) => {
  if (e.target !== media || media.ended) return; // at the end, the last seconds still have to play
  audio?.ctx.suspend();
  report();
}, true);
document.addEventListener('seeking', (e) => { if (e.target === media && !inAd) flush(); }, true);
document.addEventListener('ended', (e) => {
  if (e.target !== media || adShowing()) return;
  if (effects !== 'on') { report({ ended: true }); return; }
  ending = true;
  const until = audio.ctx.currentTime + DELAY;
  const timer = setInterval(() => {
    if (!ending) clearInterval(timer);
    else if (audio.ctx.currentTime >= until) { clearInterval(timer); ending = false; report({ ended: true }); }
  }, 100);
}, true);

if (isEmbed) {
  effects = 'unavailable';
  window.addEventListener('youtube', ({ detail }) => {
    if (detail === 'playing') media = youtubeMedia;
    apply();
    report(detail === 'ended' ? { ended: true } : {});
  });
}

ipcRenderer.on('stage:command', (_e, name, value) => {
  if (name === 'settings') {
    if (settings && settings.quality !== value.quality) overlay.picture?.restart();
    settings = value;
    apply();
    if (overlay.qr) overlay.drawQr(settings.qr);
    if (overlay.time) overlay.clock();
    return;
  }
  if (name === 'caption') { for (const c of overlay.captions) if (c.text === value.text) c.shown = value.shown; return; }
  if (name === 'effect') { if (settings && overlay.layer) overlay.party.play(...[].concat(value)); return; }
  if (name === 'marquee') { if (settings && overlay.layer) overlay.marquee(value); return; }
  if (name === 'say') { if (settings && overlay.layer) overlay.say(value); return; }
  if (name === 'cheer') { if (settings && overlay.layer) overlay.party.play('applause'); return; }
  if (name === 'enlarge') { if (settings && overlay.layer) overlay.enlarge(value); return; }
  const el = media || document.querySelector('#movie_player video, video, audio');
  if (!el) return;
  if (name === 'toggle') {
    if (ending) { if (audio.ctx.state === 'running') audio.ctx.suspend(); else audio.ctx.resume(); }
    else if (el.paused) el.play(); else el.pause();
  } else if (name === 'seek' && !inAd) {
    el.currentTime = value;
    el.play();
  }
});

if (isPlayer) {
  const begin = () => {
    if (!overlay.host) overlay.build();
    if (!isEmbed) setInterval(() => { watchAds(); watchCaptions(); }, 100);
    setInterval(report, 500);
  };
  if (isYouTube && !isEmbed) {
    // Covered from the page's very first element on. Dialogs would lie on top.
    webFrame.insertCSS('dialog, [popover] { display: none !important; } html, body { overflow: hidden !important; }');
    if (document.documentElement) overlay.build();
    else {
      new MutationObserver((_list, observer) => {
        if (!document.documentElement) return;
        observer.disconnect();
        overlay.build();
      }).observe(document, { childList: true });
    }
  }
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', begin); else begin();
}
ipcRenderer.send('stage:ready');
