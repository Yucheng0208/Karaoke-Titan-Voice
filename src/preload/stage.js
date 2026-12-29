'use strict';
// Runs in the page that plays the song (YouTube, or another site). Sound goes
// through the karaoke processor, which plays DELAY seconds late so the AI can
// work ahead; the picture is held back by the same amount and drawn on an
// overlay that also hides the page's own controls.
const { ipcRenderer } = require('electron');

const DELAY = 4.5;        // must match KtvEngine
const RATE = 44100;       // the separation model's sample rate
const DOT = 0.8;          // seconds per countdown dot
const isYouTube = /(^|\.)youtube\.com$/.test(location.hostname);
const isPlayer = location.protocol === 'https:' && (!isYouTube || location.pathname === '/watch');
const currentId = () => (isYouTube ? new URLSearchParams(location.search).get('v') : null);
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
    this.codec = 'avc1.640028';
    this.key = true;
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

  async configure(video) {
    const scale = Math.min(1, 1080 / video.videoHeight, 1920 / video.videoWidth);
    const even = (n) => Math.max(2, Math.round((n * scale) / 2) * 2);
    const config = {
      codec: this.codec, width: even(video.videoWidth), height: even(video.videoHeight),
      bitrate: 8e6, framerate: 30, latencyMode: 'realtime',
    };
    const { supported } = await VideoEncoder.isConfigSupported(config).catch(() => ({}));
    if (!supported) config.codec = this.codec = 'vp8';
    this.encoder?.configure(config);
    this.key = true;
    this.ready = true;
  }

  capture(video, now) {
    if (!this.encoder || !video.videoWidth || now - this.last < 1 / 32) return;
    const source = `${video.videoWidth}x${video.videoHeight}`;
    if (source !== this.source) {
      this.source = source;
      this.ready = false;
      this.configure(video);
    }
    if (!this.ready || this.encoder.encodeQueueSize > 3) return;
    this.last = now;
    const frame = new VideoFrame(video, { timestamp: Math.round(now * 1e6) });
    this.encoder.encode(frame, { keyFrame: this.key });
    this.key = false;
    frame.close();
  }

  // Draws the frame captured at `when`. False while there is nothing to show.
  draw(when) {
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
    this.shown = true;
    return true;
  }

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

const overlay = {
  build() {
    this.host = make('div', 'all:initial;position:fixed;inset:0;z-index:2147483647;overflow:hidden;background:#000;');
    const root = this.host.attachShadow({ mode: 'closed' });
    const layer = make('div', 'position:absolute;inset:0;container-type:size;color:#fff;cursor:default;', root);
    this.canvas = make('canvas', 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;', layer);
    this.message = make('div', `position:absolute;inset:0;display:grid;place-items:center;font:600 5cqh ${FONT};`, layer);
    this.caption = make('div', `position:absolute;left:8%;right:8%;bottom:7%;text-align:center;white-space:pre-line;font:600 5cqh/1.35 ${FONT};text-shadow:0 0 6px #000,0 2px 4px #000;`, layer);
    this.lyrics = make('div', `position:absolute;left:5%;right:5%;bottom:6%;text-align:center;font:700 6cqh/1.4 ${FONT};paint-order:stroke;-webkit-text-stroke:1.1cqh #000;`, layer);
    this.line = make('div', '', this.lyrics);
    this.nextLine = make('div', 'opacity:.75;font-size:.8em;', this.lyrics);
    this.dots = make('div', 'position:absolute;left:8%;bottom:24%;display:flex;gap:2.4cqh;', layer);
    for (let i = 0; i < 3; i++) make('i', 'width:6cqh;height:6cqh;border-radius:50%;border:.6cqh solid #fff;box-shadow:0 0 12px #000;', this.dots);
    this.banner = make('div', `position:absolute;left:0;right:0;top:12%;padding:3cqh;text-align:center;font:800 8cqh ${FONT};display:none;`, layer);
    this.picture = new DelayedPicture(this.canvas);
    document.documentElement.append(this.host);
    this.dots.style.display = 'none';
    const loop = () => { requestAnimationFrame(loop); this.frame(); };
    loop();
  },

  captions: [],
  entries: [],

  frame() {
    if (!settings) return;
    const on = effects === 'on' && !inAd;
    // Other sites keep their own page visible, so only the video itself is covered.
    if (!isYouTube) {
      const r = media instanceof HTMLVideoElement && on ? media.getBoundingClientRect() : { width: 0 };
      this.host.style.display = r.width ? 'block' : 'none';
      if (r.width) Object.assign(this.host.style, { inset: 'auto', left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, pointerEvents: 'none' });
    } else {
      // Clicks pass through only so that the ad's own skip button can be pressed.
      this.host.style.pointerEvents = inAd ? 'none' : 'auto';
      this.host.style.background = effects === 'unavailable' ? 'transparent' : '#000';
    }
    const when = audio ? audio.ctx.currentTime - DELAY : -1;
    const showing = on && this.picture.draw(when);
    this.canvas.style.display = showing ? 'block' : 'none';
    this.message.textContent = showing || effects === 'unavailable' ? '' : settings.text.preparing;

    while (this.captions.length > 1 && this.captions[1].at <= when) this.captions.shift();
    this.caption.textContent = showing && this.captions[0]?.at <= when ? this.captions[0].text : '';

    const words = showing && settings.lyrics?.lines.length ? settings.lyrics : null;
    this.lyrics.style.display = words ? 'block' : 'none';
    if (words) {
      this.caption.textContent = '';
      const time = media.currentTime - DELAY * settings.tempo - words.offset;
      let i = words.lines.length - 1;
      while (i >= 0 && words.lines[i].time > time) i--;
      this.line.textContent = words.lines[i]?.text ?? '';
      this.line.style.color = settings.accent;
      this.nextLine.textContent = words.lines[i + 1]?.text ?? '';
    }

    while (this.entries.length && this.entries[0] <= (audio?.ctx.currentTime ?? 0)) this.entries.shift();
    const left = this.entries.length ? this.entries[0] - audio.ctx.currentTime : Infinity;
    this.dots.style.display = showing && left <= 3 * DOT ? 'flex' : 'none';
    [...this.dots.children].forEach((d, i) => { d.style.background = i < Math.ceil(left / DOT) ? settings.accent : 'transparent'; });
  },

  cheer() {
    Object.assign(this.banner.style, { display: 'block', background: settings.accent, color: '#101010' });
    this.banner.textContent = settings.text.applause;
    this.banner.animate([{ transform: 'translateY(-60cqh)' }, { transform: 'none' }], { duration: 350, easing: 'ease-out' });
    clearTimeout(this.cheerTimer);
    this.cheerTimer = setTimeout(() => { this.banner.style.display = 'none'; }, 5000);
  },

  flush() {
    this.picture.flush();
    this.captions = [];
    this.entries = [];
  },
};

// --- Sound -------------------------------------------------------------------

const audioReady = !isPlayer ? Promise.resolve() : (async () => {
  const ctx = new AudioContext({ latencyHint: 'playback', sampleRate: RATE });
  await ctx.audioWorklet.addModule('ktv://app/ktv-processor.js');
  const node = new AudioWorkletNode(ctx, 'ktv-processor', {
    outputChannelCount: [2], channelCount: 2, channelCountMode: 'explicit',
  });
  const bass = new BiquadFilterNode(ctx, { type: 'lowshelf', frequency: 160 });
  const mid = new BiquadFilterNode(ctx, { type: 'peaking', frequency: 1200, Q: 0.7 });
  const treble = new BiquadFilterNode(ctx, { type: 'highshelf', frequency: 5000 });
  const gain = new GainNode(ctx);
  const limiter = new DynamicsCompressorNode(ctx, { threshold: -2, knee: 0, ratio: 20, attack: 0.002, release: 0.1 });
  node.connect(bass).connect(mid).connect(treble).connect(gain).connect(limiter).connect(ctx.destination);
  node.port.onmessage = ({ data }) => {
    if (data.type === 'block') aiPort?.postMessage({ at: data.at, l: data.l, r: data.r, reset: data.reset });
    else if (data.type === 'ai') usingAi = data.on;
    else if (data.type === 'ahead') {
      // `time` is the position in the song at which each note is sung.
      const heard = media ? media.currentTime - DELAY * settings.tempo : 0;
      ipcRenderer.send('stage:ahead', { uid: settings.uid, notes: data.notes.map((n) => ({ ...n, time: heard + n.in * settings.tempo })) });
      overlay.entries.push(...data.entries.filter((s) => s > DOT).map((s) => ctx.currentTime + s));
    }
  };
  audio = { ctx, node, gain, bass, mid, treble };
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

function apply() {
  if (!settings) return;
  if (media && media.playbackRate !== settings.tempo) {
    media.preservesPitch = true;
    media.playbackRate = settings.tempo;
  }
  if (!audio) return;
  const { vocalRemoval, channel, key } = settings;
  audio.node.port.postMessage({ type: 'set', vocalRemoval, channel, key });
  const now = audio.ctx.currentTime;
  audio.gain.gain.setTargetAtTime(settings.volume, now, 0.03);
  for (const band of ['bass', 'mid', 'treble']) audio[band].gain.setTargetAtTime(settings[band], now, 0.03);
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
      try { overlay.picture.capture(el, audio.ctx.currentTime); } catch (e) { console.error('KTV picture:', e); }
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
  if (r?.width) ipcRenderer.send('stage:skip-ad', { x: r.left + r.width / 2, y: r.top + r.height / 2 });
}

function watchCaptions() {
  if (!isYouTube || !audio) return;
  const text = [...document.querySelectorAll('.ytp-caption-window-container .caption-visual-line')].map((l) => l.textContent).join('\n');
  if (text !== (overlay.captions.at(-1)?.text ?? '')) overlay.captions.push({ at: audio.ctx.currentTime, text });
}

function report(extra) {
  if (!settings || !isPlayer) return;
  const failed = isYouTube && Boolean(document.querySelector('#movie_player .ytp-error, yt-playability-error-supported-renderers:not([hidden])'));
  if (!media && !failed) return;
  const late = effects === 'on' ? DELAY * settings.tempo : 0;
  const title = isYouTube ? document.title.replace(/^\(\d+\)\s*/, '').replace(/ - YouTube$/, '').replace(/^YouTube$/, '') : document.title;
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
    failed,
    ...extra,
  });
}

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

ipcRenderer.on('stage:command', (_e, name, value) => {
  if (name === 'settings') { settings = value; apply(); return; }
  if (name === 'cheer') { if (settings) overlay.cheer(); return; }
  if (name === 'captions') { document.querySelector('.ytp-subtitles-button')?.click(); return; }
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
  window.addEventListener('DOMContentLoaded', () => {
    overlay.build();
    setInterval(() => { watchAds(); watchCaptions(); }, 100);
    setInterval(report, 500);
  });
}
ipcRenderer.send('stage:ready');
