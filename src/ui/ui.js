'use strict';
const $ = (id) => document.getElementById(id);
const all = (selector) => [...document.querySelectorAll(selector)];
const clock = (s) => `${Math.floor((s || 0) / 60)}:${String(Math.floor((s || 0) % 60)).padStart(2, '0')}`;

let state = null;
let seeking = false;
const seen = {}; // last rendered value per part, since state arrives twice a second

const t = (key, values) => i18n.translate(state?.language || i18n.pickLanguage(navigator.languages), key, values);
const settings = (patch) => ktv.command('settings', patch);
function changed(part, value) {
  const key = JSON.stringify(value);
  if (seen[part] === key) return false;
  seen[part] = key;
  return true;
}
function make(tag, text, props = {}) {
  const el = Object.assign(document.createElement(tag), props);
  if (text) el.textContent = text;
  return el;
}

// --- Rendering ---------------------------------------------------------------

function renderText() {
  document.documentElement.lang = state.language;
  for (const el of all('[data-t]')) el.textContent = t(el.dataset.t);
  for (const el of all('[data-hint]')) { el.placeholder = t(el.dataset.hint); el.setAttribute('aria-label', t(el.dataset.hint)); }
  $('seek').setAttribute('aria-label', t('seek'));
  for (const b of all('[data-step]')) b.setAttribute('aria-label', `${t(b.dataset.step)} ${t(b.dataset.by < 0 ? 'lower' : 'raise')}`);
  $('lyricsEarlier').setAttribute('aria-label', `${t('lyricsTiming')} −0.5`);
  $('lyricsLater').setAttribute('aria-label', `${t('lyricsTiming')} +0.5`);
  $('verdict').textContent = t('waitingVoice');
  document.querySelector('[data-set=language]').replaceChildren(
    make('option', t('followSystem'), { value: 'auto' }),
    ...Object.entries(i18n.LANGUAGES).map(([value, name]) => make('option', name, { value })));
  const [intro, points] = about[state.language];
  $('about').replaceChildren(make('h2', t('appName')), make('p', intro),
    ...points.flatMap(([title, text]) => [make('h3', title), make('p', text)]));
}

function renderQueue(queue) {
  $('count').textContent = queue.length || '';
  $('empty').hidden = queue.length > 0;
  $('queue').replaceChildren(...queue.map((song, i) => {
    const li = make('li');
    const actions = make('div');
    const action = (key, command) => {
      const b = make('button', t(key));
      b.setAttribute('aria-label', `${t(key)} ${song.title}`);
      b.addEventListener('click', () => ktv.command(command, song.uid));
      actions.append(b);
    };
    action('singNow', 'jump');
    if (i > 0) action('playNext', 'bump');
    action('remove', 'remove');
    li.append(make('p', song.title));
    if (song.by) li.append(make('small', song.by));
    li.append(actions);
    return li;
  }));
}

function renderResults(results) {
  $('searchNote').textContent = !results ? '' : results.busy ? '…' : results.error ? t('searchFailed') : results.songs.length ? '' : t('noResults');
  $('results').replaceChildren(...(results?.songs || []).map((song) => {
    const li = make('li'), b = make('button'), info = make('div'), detail = make('small');
    if (song.official) detail.append(make('b', `${t('officialMv')} `));
    detail.append([song.channel, song.duration].filter(Boolean).join(' · '));
    info.append(make('p', song.title), detail);
    b.append(make('img', '', { src: `https://i.ytimg.com/vi/${song.id}/mqdefault.jpg`, alt: '', loading: 'lazy' }), info);
    b.addEventListener('click', () => {
      ktv.command('add', { id: song.id, title: song.title, channel: song.channel });
      detail.replaceChildren(make('b', t('added')));
    });
    li.append(b);
    return li;
  }));
}

function statusText({ current, playback, notice, settings: s }) {
  if (notice) return t(notice);
  if (!current) return '';
  if (playback.paused === undefined || playback.ad) return `${t('preparing')}…`;
  if (playback.effects === 'unavailable') return t('noEffects');
  if (s.vocalRemoval > 0 && s.channel === 'stereo') return t(playback.ai ? 'aiOn' : 'basicOn');
  return '';
}

function render() {
  const { current, queue, playback, settings: s, panel } = state;
  if (changed('theme', [s.accent, s.background])) {
    theme.apply({ accent: s.accent, background: s.background }, document.documentElement);
    $('presets').replaceChildren(...theme.PRESETS.map(([accent, background]) => {
      const b = make('button', '', { ariaPressed: String(accent === s.accent && background === s.background) });
      b.style.background = `linear-gradient(135deg, ${accent} 50%, ${background} 50%)`;
      b.setAttribute('aria-label', `${accent} ${background}`);
      b.addEventListener('click', () => settings({ accent, background }));
      return b;
    }));
  }
  const language = changed('language', state.language);
  if (language) renderText();
  document.body.classList.toggle('theater', state.theater);
  document.body.classList.toggle('bare', !state.controls);
  document.body.classList.toggle('idle', !current && !state.applause);
  document.body.classList.toggle('finding', panel === 'songs');
  for (const id of ['songs', 'sound', 'lyrics', 'settings', 'about']) $(id).hidden = panel !== id;
  for (const b of all('[data-panel]')) b.setAttribute('aria-pressed', b.dataset.panel === panel);
  $('queuePanel').hidden = !state.showQueue;
  $('queueToggle').setAttribute('aria-pressed', state.showQueue);
  if (changed('panel', panel)) {
    if (panel === 'songs') $('query').focus();
    if (panel === 'sound') listDevices();
  }

  $('title').textContent = current ? current.title : state.applause?.title || t('idleTitle');
  $('status').textContent = statusText(state);
  const playing = playback.paused === false;
  $('toggle').firstChild.className = `fa-solid ${playing ? 'fa-pause' : 'fa-play'}`;
  $('toggle').lastChild.textContent = t(playing ? 'pause' : 'play');
  $('toggle').disabled = !current && queue.length === 0;
  $('theater').firstChild.className = `fa-solid ${state.theater ? 'fa-compress' : 'fa-expand'}`;
  $('theater').lastChild.textContent = t(state.theater ? 'exitFullScreen' : 'fullScreen');
  for (const el of all('[data-do=replay], [data-do=captions], [data-do=kkbox], #seek')) el.disabled = !current;
  document.querySelector('[data-do=next]').disabled = !current && !state.applause;
  $('duration').textContent = clock(playback.duration);
  if (!seeking) {
    $('seek').max = playback.duration || 1;
    $('seek').value = playback.time || 0;
    $('time').textContent = clock(playback.time);
  }
  $('key').textContent = s.key > 0 ? `+${s.key}` : s.key;
  $('tempo').textContent = `${Math.round(s.tempo * 100)}%`;
  for (const b of $('vocal').children) {
    const on = Number(b.dataset.value) === s.vocalRemoval;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on);
    b.disabled = s.channel !== 'stereo';
  }
  for (const el of all('[data-set]')) {
    if (el === document.activeElement && el.type !== 'checkbox' && el.tagName !== 'SELECT') continue; // being edited
    const name = el.dataset.set;
    if (el.type === 'checkbox') el.checked = s[name];
    else el.value = name === 'vocals' ? 1 - s.vocalRemoval : s[name];
  }
  $('warmupCount').textContent = t('fileCount', { n: state.folder.warmup.length });
  $('folderPath').textContent = state.folder.path;
  if (document.activeElement !== $('marqueeText')) $('marqueeText').value = state.folder.marquee;

  if (changed('queue', queue) || language) renderQueue(queue);
  if (changed('results', state.results) || language) renderResults(state.results);
  if (changed('qr', state.qr)) for (const el of all('.qr')) { el.hidden = !state.qr; if (state.qr) el.querySelector('img').src = state.qr.image; }
  if (changed('lyrics', state.lyrics)) {
    const l = state.lyrics;
    $('lyricsOffset').textContent = l ? `${l.offset > 0 ? '+' : ''}${l.offset.toFixed(1)}` : '';
    $('lyricsNote').hidden = !l || l.busy || Boolean(l.text);
    if (document.activeElement !== $('lyricsText')) $('lyricsText').value = l?.text || '';
  }
  for (const id of ['lyricsEarlier', 'lyricsLater', 'lyricsSave']) $(id).disabled = !state.lyrics;

  $('clap').hidden = !state.applause;
  $('clapTitle').textContent = state.applause?.title || '';
  if (changed('applause', Boolean(state.applause)) && state.applause) clapNow();
  renderWarmup(!current && !state.applause ? state.folder.warmup : [], s.volume);
  mic.set(s);
  if (mic.live && mic.live.input !== s.input) restartMic();
}

// --- Warm-up pictures and videos ------------------------------------------------

let warmTimer;
function renderWarmup(files, volume) {
  const video = $('warm').querySelector('video');
  if (video) { video.volume = Math.min(1, volume); useOutput(video, state.settings.output); }
  if (!changed('warmup', files)) return;
  clearTimeout(warmTimer);
  $('warm').replaceChildren();
  $('slot').classList.toggle('warm', files.length > 0);
  let i = 0;
  const show = () => {
    const src = files[i++ % files.length];
    const next = (ms) => { clearTimeout(warmTimer); warmTimer = setTimeout(show, ms); };
    if (/\.(mp4|m4v|mov|webm)$/i.test(src)) {
      const el = make('video', '', { src, autoplay: true, volume: Math.min(1, volume) });
      el.addEventListener('ended', () => next(0));
      el.addEventListener('error', () => next(3000));
      $('warm').replaceChildren(el);
    } else {
      $('warm').replaceChildren(make('img', '', { src, alt: '' }));
      next(8000);
    }
  };
  if (files.length) show();
}

// --- Marquee: requests first, then the next song and the user's own text in turn ---

const marquee = {
  announcements: [],
  turn: 0,
  running: false,

  pick() {
    if (this.announcements.length) return this.announcements.shift();
    const next = state?.current && state.queue[0];
    // Full screen has no QR code, so the address runs here instead.
    const address = state?.theater && state.qr?.url.replace('http://', '');
    const lines = [address && t('visit', { address }), next && t('nextSong', { title: next.title }), ...(state?.folder.marquee || '').split('\n').map((line) => line.trim())].filter(Boolean);
    return lines.length ? lines[this.turn++ % lines.length] : '';
  },

  run() {
    if (this.running) return;
    const text = this.pick();
    $('marquee').hidden = !text;
    if (!text) return;
    this.running = true;
    const span = $('marquee').firstElementChild;
    span.textContent = text;
    const from = $('marquee').clientWidth, to = -span.offsetWidth;
    span.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }], { duration: ((from - to) / 130) * 1000 })
      .finished.finally(() => { this.running = false; this.run(); });
  },
};
ktv.onAnnounce((text) => { marquee.announcements.push(text); marquee.run(); });

// --- Input -----------------------------------------------------------------------

const clapNow = () => cheer.play({ output: state.settings.output, volume: Math.max(0.3, state.settings.volume), language: state.language });
ktv.onCheer(clapNow);
ktv.onState((next) => { state = next; render(); marquee.run(); });
ktv.onAhead((notes) => pitchLane.hearAhead(notes));

$('find').addEventListener('submit', (e) => {
  e.preventDefault();
  ktv.command('submit', $('query').value);
  $('query').select();
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.do) ktv.command(b.dataset.do);
  else if (b.dataset.panel) ktv.command('panel', b.dataset.panel);
  else if (b.dataset.step) {
    const { step, by } = b.dataset;
    settings({ [step]: Math.round((state.settings[step] + Number(by)) * 100) / 100 });
  }
});
$('vocal').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) settings({ vocalRemoval: Number(b.dataset.value) });
});
for (const el of all('[data-set]')) {
  el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', () => {
    const name = el.dataset.set;
    if (name === 'vocals') settings({ vocalRemoval: 1 - Number(el.value) });
    else settings({ [name]: el.type === 'checkbox' ? el.checked : el.type === 'range' ? Number(el.value) : el.value });
  });
}
$('seek').addEventListener('input', (e) => { seeking = true; $('time').textContent = clock(Number(e.target.value)); });
$('seek').addEventListener('change', (e) => { seeking = false; ktv.command('seek', Number(e.target.value)); });
$('lyricsEarlier').addEventListener('click', () => ktv.command('lyrics', { shift: -0.5 }));
$('lyricsLater').addEventListener('click', () => ktv.command('lyrics', { shift: 0.5 }));
$('lyricsSave').addEventListener('click', () => ktv.command('lyrics', { text: $('lyricsText').value }));
$('marqueeText').addEventListener('input', (e) => ktv.command('marquee', e.target.value));
$('splash').addEventListener('click', () => $('splash').remove());
$('splash').addEventListener('animationend', (e) => { if (e.animationName === 'leave') $('splash').remove(); });
$('splash').querySelector('b').textContent = t('appName');

async function listDevices() {
  const devices = await navigator.mediaDevices.enumerateDevices();
  for (const [name, kind] of [['input', 'audioinput'], ['output', 'audiooutput']]) {
    const select = document.querySelector(`[data-set=${name}]`);
    const labels = devices.filter((d) => d.kind === kind && d.label && !['default', 'communications'].includes(d.deviceId)).map((d) => d.label);
    const saved = state.settings[name];
    if (saved && !labels.includes(saved)) labels.push(saved); // unplugged for now
    select.replaceChildren(make('option', t('systemDefault'), { value: '' }), ...new Set(labels.map((l) => l)).values().map((l) => make('option', l, { value: l })));
    select.value = saved;
  }
}
navigator.mediaDevices.addEventListener('devicechange', () => { if (state) listDevices(); });

let micBusy = false;
async function setMic(on) {
  if (micBusy) return;
  micBusy = true;
  mic.stop();
  pitchLane.stop();
  if (on) {
    try {
      if (await ktv.askMic()) { await mic.start(state.settings); pitchLane.start(mic.live); listDevices(); } else $('status').textContent = t('micDenied');
    } catch (e) {
      console.error('Microphone:', e);
      $('status').textContent = t('micFailed');
    }
  }
  $('mic').setAttribute('aria-pressed', Boolean(mic.live));
  micBusy = false;
}
const restartMic = () => setMic(true);
$('mic').addEventListener('click', () => setMic(!mic.live));

const report = () => {
  const { x, y, width, height } = $('slot').getBoundingClientRect();
  ktv.slot({ x, y, width, height });
};
new ResizeObserver(report).observe($('slot'));
new ResizeObserver(report).observe(document.querySelector('main'));
window.addEventListener('resize', report);
