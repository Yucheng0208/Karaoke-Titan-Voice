'use strict';
const $ = (id) => document.getElementById(id);
const all = (selector) => [...document.querySelectorAll(selector)];
const clock = (s) => `${Math.floor((s || 0) / 60)}:${String(Math.floor((s || 0) % 60)).padStart(2, '0')}`;

let state = null;
let seeking = false;
document.body.classList.toggle('mac', navigator.platform.startsWith('Mac')); // room for the window buttons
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

// Panels in parts: a menu on top shows one part at a time, made smaller where the
// screen is too low for it, so that there is nothing to scroll.
function fit(panel) {
  const pages = panel && !panel.hidden ? [...panel.querySelectorAll('[data-page]')].filter((p) => !p.hidden) : [];
  for (const page of pages) {
    page.style.zoom = '';
    for (const zoom of [0.94, 0.88, 0.82, 0.76, 0.7]) { if (panel.scrollHeight <= panel.clientHeight + 1) break; page.style.zoom = zoom; }
  }
}
const fitted = new ResizeObserver((entries) => entries.forEach(({ target }) => fit(target.closest('.panel'))));
for (const panel of all('.panel')) {
  const pages = [...panel.querySelectorAll('[data-page]')];
  if (!pages.length) continue;
  const tabs = document.createElement('div');
  tabs.className = 'tabs';
  const show = (page) => {
    for (const p of pages) p.hidden = p !== page;
    for (const b of tabs.children) b.setAttribute('aria-pressed', b.dataset.tab === page.dataset.page);
    panel.scrollTop = 0;
    fit(panel);
  };
  for (const page of pages) {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.tab = page.dataset.page;
    b.innerHTML = `<i class="${page.dataset.icon === 'metro' ? '' : 'fa-solid '}${page.dataset.icon}"></i><span data-t="${page.dataset.name}"></span>`;
    b.addEventListener('click', () => show(page));
    tabs.append(b);
  }
  if (panel.id === 'settings') tabs.insertAdjacentHTML('beforeend', '<button type="button" data-panel="scan"><i class="fa-solid fa-mobile-screen"></i><span data-t="tabPhones"></span></button>');
  tabs.style.setProperty('--tabs', tabs.children.length);
  panel.classList.add('parted');
  pages[0].before(tabs);
  show(pages[0]);
  fitted.observe(panel);
}
// Every panel can be left at its upper corner.
function leavable(panel) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'leave';
  b.innerHTML = '<i class="fa-solid fa-xmark"></i>';
  b.addEventListener('click', () => ktv.command('panel', null));
  panel.prepend(b);
}
all('.panel').forEach(leavable);
// A part that has nothing to offer now leaves the menu.
function offer(id, on) {
  const page = $(id), tab = page.closest('.panel').querySelector(`[data-tab=${page.dataset.page}]`);
  tab.hidden = !on;
  if (!on && !page.hidden) tab.parentElement.firstElementChild.click();
}

function renderText() {
  document.documentElement.lang = state.language;
  for (const el of all('[data-t]')) el.textContent = t(el.dataset.t);
  for (const el of all('[data-hint]')) { el.placeholder = t(el.dataset.hint); el.setAttribute('aria-label', t(el.dataset.hint)); }
  $('seek').setAttribute('aria-label', t('seek'));
  for (const b of all('[data-step]')) b.setAttribute('aria-label', `${t(b.dataset.step)} ${t(b.dataset.by < 0 ? 'lower' : 'raise')}`);
  $('lyricsEarlier').setAttribute('aria-label', `${t('lyricsTiming')} −0.5`);
  $('lyricsLater').setAttribute('aria-label', `${t('lyricsTiming')} +0.5`);
  $('verdict').textContent = t('waitingVoice');
  $('scan').setAttribute('aria-label', t('scan'));
  showMic();
  document.querySelector('[data-set=language]').replaceChildren(
    make('option', t('followSystem'), { value: 'auto' }),
    ...Object.entries(i18n.LANGUAGES).map(([value, name]) => make('option', name, { value })));
  effectButtons($('fx'), t, (name) => ktv.command('effect', name));
  const [intro, points] = about[state.language];
  for (const el of all('.terms')) {
    el.replaceChildren(make('h2', t('appName')), make('p', intro),
      ...points.flatMap(([title, text], i) => [make('h3', `${i + 1}. ${title}`), make('p', text)]));
  }
  leavable($('about'));
  for (const el of all('.leave')) el.setAttribute('aria-label', t('closeYes'));
  for (const el of [$('vocal'), document.querySelector('.steps')]) el.title = t('soundNotice');
}

function renderQueue(queue) {
  $('count').textContent = queue.length || '';
  $('empty').hidden = queue.length > 0;
  $('queue').replaceChildren(...queue.map((song, i) => {
    const li = make('li'), info = make('div'), actions = make('div');
    const grip = make('button', '', { className: 'grip', title: t('reorder') });
    grip.append(make('i', '', { className: 'fa-solid fa-grip' }));
    grip.setAttribute('aria-label', `${t('reorder')}: ${song.title}`);
    const action = (key, command) => {
      const b = make('button', t(key));
      b.setAttribute('aria-label', `${t(key)} ${song.title}`);
      b.addEventListener('click', () => ktv.command(command, song.uid));
      actions.append(b);
    };
    action('singNow', 'jump');
    if (i > 0) action('playNext', 'bump');
    action('remove', 'remove');
    info.append(make('p', song.title, { lang: i18n.textLanguage(song.title) }));
    if (song.by) info.append(make('small', song.by));
    info.append(actions);
    li.append(grip, info);
    return li;
  }));
}
const queueOrder = reorderable($('queue'), (from, to) => {
  delete seen.queue; // draw what the app says, even if the move is refused
  ktv.command('move', { uid: state.queue[from]?.uid, to });
});

function renderUpdate(u) {
  $('version').hidden = !u;
  $('update').hidden = !['available', 'downloading', 'ready'].includes(u?.phase);
  if (!u) return;
  const percent = `${Math.round(u.progress * 100)}%`;
  $('update').lastElementChild.textContent = u.phase === 'downloading' ? percent : t(u.phase === 'ready' ? 'updateInstall' : 'updateTo', { version: u.version });
  $('update').disabled = u.phase === 'downloading';
  $('checkUpdate').disabled = ['checking', 'downloading'].includes(u.phase);
  const about = { checking: 'updateChecking', latest: 'updateLatest', available: 'updateTo', downloading: 'updateDownloading', ready: 'updateInstall', drag: 'updateDrag', failed: 'updateFailed' }[u.phase];
  $('versionText').textContent = [t('version', { version: u.current }), about && t(about, { version: u.version, percent })].filter(Boolean).join(' · ');
}

function renderResults(results) {
  const { imported } = results || {};
  $('importHint').hidden = Boolean(results);
  $('undoImport').hidden = !imported?.count;
  $('searchNote').textContent = !results ? '' : results.importing ? `${t('importing')}…` : results.busy ? '…' : results.importFailed ? t('importFailed')
    : imported ? t('imported', { title: imported.title, n: imported.count }) : results.error ? t('searchFailed') : results.songs.length ? '' : t('noResults');
  $('results').replaceChildren(...(results?.songs || []).map((song) => {
    const li = make('li'), info = make('div'), detail = make('small'), actions = make('div');
    if (song.file) detail.append(make('b', `${t('mySongs')} `));
    if (song.official) detail.append(make('b', `${t('officialMv')} `));
    detail.append([song.channel, song.duration].filter(Boolean).join(' · '));
    for (const [key, first] of [['addSong', false], ['playNext', true]]) {
      const b = make('button', t(key), { className: first ? '' : 'primary' });
      b.setAttribute('aria-label', `${t(key)} ${song.title}`);
      b.addEventListener('click', () => {
        ktv.command('add', { id: song.id, file: song.file, title: song.title, channel: song.channel, first });
        detail.replaceChildren(make('b', t('added')));
      });
      actions.append(b);
    }
    info.append(make('p', song.title, { lang: i18n.textLanguage(song.title) }), detail, actions);
    li.append(song.file ? make('i', '', { className: 'fa-solid fa-music cover' }) : make('img', '', { src: `https://i.ytimg.com/vi/${song.id}/mqdefault.jpg`, alt: '', loading: 'lazy' }), info);
    return li;
  }));
}

// The languages and the versions that this song's lyrics come in.
function listVersions(l, wanted) {
  const fill = (el, options, value) => {
    el.replaceChildren(...options.map(([v, text]) => make('option', text, { value: v })));
    el.value = value;
  };
  const name = (code) => (code === 'latin' ? t('latinLetters') : i18n.LANGUAGES[code]?.replace(/（.*/, '') || code);
  const languages = [...new Set([...(l?.languages || []), ...(wanted === 'auto' ? [] : [wanted])])];
  fill($('lyricsLanguage'), [['auto', t('automatic')], ...languages.map((code) => [code, name(code)])], wanted);
  const versions = (l?.versions || []).map((v, i) => [`v${i}`, `${v.source ? `${v.source}: ` : ''}${v.name} - ${v.artist}${v.duration ? ` (${clock(v.duration)})` : ''}`]);
  const tracks = (l?.tracks || []).map((c) => [`t${c.id}`, `YouTube CC: ${c.name}`]);
  const pasted = l && l.text && l.version === null;
  const none = l && !l.text && !l.track;
  fill($('lyricsVersion'), [...(pasted ? [['own', t('lyricsOwn')]] : none ? [['none', '-']] : []), ['auto', t('automatic')], ...versions, ...tracks],
    pasted ? 'own' : none || !l ? (none ? 'none' : 'auto') : l.track ? `t${l.track}` : `v${l.version}`);
  $('lyricsVersion').disabled = !l || !(versions.length + tracks.length);
}

// Lyric lines with who sings them; a click moves on to the next singer.
const PARTS = { m: ['male', '#4aa8ff'], f: ['female', '#ff7ab8'], b: ['both', '#ffd23f'] };
function renderParts(lines) {
  offer('duet', lines.length > 0);
  $('parts').replaceChildren(...lines.filter((l) => l.text).map(({ text, row, part }) => {
    const li = make('li'), b = make('button', ''), who = make('b', part ? t(PARTS[part][0]) : '–');
    if (part) who.style.color = PARTS[part][1];
    b.append(who, make('span', text, { lang: i18n.textLanguage(state.lyrics.text) }));
    b.addEventListener('click', () => ktv.command('lyrics', { mark: { row, part: { m: 'f', f: 'b' }[part] ?? (part ? null : 'm') } }));
    li.append(b);
    return li;
  }));
}

// Correcting the lyrics: tap along, and each line starts when it is sung.
const fixer = {
  aim: -1, pinned: false, uid: null,
  render(l, language) {
    const lines = l?.lines || [];
    $('fix').hidden = !lines.length;
    if (!lines.length) return;
    if (this.uid !== state.current?.uid) Object.assign(this, { uid: state.current?.uid, aim: -1, pinned: false });
    $('fixUndo').disabled = !l.fixes;
    const key = JSON.stringify([l.text, l.offset, language]);
    if (key === this.key || $('fixLines').querySelector('input')) return;
    this.key = key;
    $('fixLines').replaceChildren(...lines.flatMap(({ text, time }, i) => {
      if (!text) return [];
      const li = make('li'), at = Math.max(0, time + l.offset);
      const play = make('button', clock(at), { title: t('playFrom') }), words = make('button', text, { lang: i18n.textLanguage(l.text) }), edit = make('button', '', { title: t('editLine') });
      li.dataset.line = i;
      edit.setAttribute('aria-label', t('editLine'));
      edit.append(make('i', '', { className: 'fa-solid fa-pen' }));
      play.addEventListener('click', () => { this.pin(i); ktv.command('seek', Math.max(0, at - 3)); });
      words.addEventListener('click', () => this.pin(i));
      edit.addEventListener('click', () => this.edit(li, i, text));
      li.append(play, words, edit);
      return li;
    }));
    this.shown = null;
  },
  pin(i) { Object.assign(this, { aim: i, pinned: true }); this.follow(); },
  edit(li, i, text) {
    const input = make('input', '', { type: 'text', value: text, maxLength: 300 });
    const done = (save) => {
      if (!input.isConnected) return;
      li.replaceChildren(); // the next render writes the list anew
      this.key = null;
      if (save && input.value !== text) ktv.command('lyrics', { edit: { line: i, text: input.value } });
      else { this.render(state.lyrics, state.language); this.follow(); }
    };
    input.addEventListener('keydown', (e) => { if (e.isComposing) return; if (e.key === 'Enter') done(true); if (e.key === 'Escape') { e.stopPropagation(); done(false); } });
    input.addEventListener('blur', () => done(true));
    li.replaceChildren(input);
    input.focus();
  },
  // Marks the line being sung and the one that a tap would start.
  follow() {
    if ($('fixer').hidden || !state.lyrics?.lines.length) return;
    const { lines, offset } = state.lyrics, sung = lines.findLastIndex((l) => l.text && l.time + offset <= state.playback.time);
    if (!this.pinned) this.aim = Math.max(this.aim, sung, lines.findIndex((l) => l.text));
    if (this.shown === `${sung}|${this.aim}`) return;
    this.shown = `${sung}|${this.aim}`;
    const list = $('fixLines');
    for (const li of list.children) { li.classList.toggle('sung', Number(li.dataset.line) === sung); li.classList.toggle('aim', Number(li.dataset.line) === this.aim); }
    const el = list.querySelector('.aim');
    if (el && !list.matches(':hover') && !list.querySelector('input')) list.scrollTop = el.offsetTop - list.clientHeight / 3;
  },
  tap() {
    const { lines } = state.lyrics || { lines: [] };
    if (!lines[this.aim]) return;
    ktv.command('lyrics', { now: this.aim });
    const next = lines.findIndex((l, i) => i > this.aim && l.text);
    Object.assign(this, { aim: next < 0 ? this.aim : next, pinned: false });
  },
};
$('fixOpen').addEventListener('click', () => {
  const open = $('fixer').hidden;
  $('fixer').hidden = !open;
  $('fixOpen').setAttribute('aria-expanded', open);
  Object.assign(fixer, { aim: -1, pinned: false, shown: null });
  fixer.follow();
});
$('fixNow').addEventListener('click', () => fixer.tap());
$('fixUndo').addEventListener('click', () => { Object.assign(fixer, { aim: -1, pinned: false }); ktv.command('lyrics', { undo: true }); });

function statusText({ current, playback, notice, settings: s }) {
  if (notice) return t(notice);
  if (state.arriving) return t('loadingSong', { title: state.arriving });
  if (!current) return '';
  if (playback.paused === undefined || playback.ad) return `${t('preparing')}…`;
  if (playback.effects === 'unavailable') return t('noEffects');
  const removing = s.vocalRemoval > 0 && s.channel === 'stereo';
  if (removing || s.channel !== 'stereo' || s.key || s.tempo !== 1) return [removing && t(playback.ai ? 'aiOn' : state.aiExpected ? 'basicOn' : 'basicOnly'), t('rightsOnly')].filter(Boolean).join(' · ');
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
  if (changed('marquee', [marqueeLook(), s.textSize, Boolean(state.game || state.wheel)])) marquee.dress();
  const language = changed('language', state.language);
  if (language) renderText();
  if (changed('closing', [state.closing, state.language])) {
    const c = state.closing, bye = c?.bye !== undefined;
    $('closing').hidden = !c;
    $('closingAsk').hidden = bye;
    $('closing').classList.toggle('bye', bye);
    if (c) $('closingText').textContent = bye ? t(`bye${c.bye}`) : t('closeAsk');
    for (const el of all('header, main, footer, #terms')) el.inert = Boolean(c) || (el.id !== 'terms' && Boolean(state.terms));
    if (bye) { welcome.stop(1); goodbye(); } else if (c) $('closeNo').focus();
  }
  if (changed('terms', state.terms)) {
    const open = Boolean(state.terms), ask = state.terms === 'ask';
    $('terms').hidden = !open;
    for (const el of all('header, main, footer')) el.inert = open || Boolean(state.closing);
    for (const el of all('#agree, #terms [data-do=decline], #termsScroll')) el.hidden = !ask;
    $('termsClose').hidden = ask;
    if (open) document.querySelector('#terms .terms').scrollTop = 0;
    if (open) { document.querySelector('#terms .terms').focus(); readAll(); }
  }
  document.body.classList.toggle('theater', state.theater);
  document.body.style.setProperty('--size', s.textSize);
  $('playing').textContent = playback.height ? t('playingNow', { height: playback.height }) : '';
  document.body.classList.toggle('bare', !state.controls);
  document.body.classList.toggle('clapping', Boolean(state.applause));
  document.body.classList.toggle('finding', panel === 'songs');
  for (const id of ['songs', 'sound', 'lyrics', 'settings', 'about', 'effects']) $(id).hidden = panel !== id;
  $('scanPanel').hidden = panel !== 'scan';
  for (const b of all('[data-panel]')) b.setAttribute('aria-pressed', b.dataset.panel === panel);
  $('queuePanel').hidden = !state.showQueue || Boolean(state.game || state.wheel);
  $('queueToggle').setAttribute('aria-pressed', state.showQueue);
  if (changed('panel', panel)) {
    // Not where that brings up a keyboard over the songs just found.
    if (panel === 'songs' && !window.ktvAndroid && !matchMedia('(pointer: coarse)').matches) $('query').focus();
    if (panel === 'sound') listDevices();
  }

  ktvRoll($('title'), current ? current.title : state.applause?.title || t('idleTitle'));
  $('title').lang = $('clapTitle').lang = i18n.textLanguage($('title').textContent);
  ktvRoll($('status'), statusText(state));
  const playing = playback.paused === false;
  $('toggle').firstChild.className = `fa-solid ${playing ? 'fa-pause' : 'fa-play'}`;
  $('toggle').lastChild.textContent = t(playing ? 'pause' : 'play');
  $('toggle').disabled = !current && queue.length === 0;
  $('theater').firstChild.className = `fa-solid ${state.theater ? 'fa-compress' : 'fa-expand'}`;
  $('theater').lastChild.textContent = t(state.theater ? 'exitFullScreen' : 'fullScreen');
  for (const el of all('[data-do=replay], #seek')) el.disabled = !current;
  document.querySelector('[data-do=captions]').setAttribute('aria-pressed', s.showLyrics);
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
    else if (name === 'marqueeColor' || name === 'marqueeInk') el.value = marqueeLook()[name];
    else el.value = name === 'vocals' ? 1 - s.vocalRemoval : s[name];
  }
  $('warmupCount').textContent = t('fileCount', { n: state.folder.warmup.length });
  $('folderPath').textContent = state.folder.path;
  if (document.activeElement !== $('marqueeText')) $('marqueeText').value = state.folder.marquee;

  if (!queueOrder.dragging && (changed('queue', queue) || language)) renderQueue(queue);
  if (changed('results', state.results) || language) renderResults(state.results);
  const locked = state.lockedPhones.map(({ address, device, until }) => [address, device, Math.max(1, Math.ceil((until - Date.now()) / 60000))]);
  if (changed('locked', locked) || language) {
    $('locked').hidden = !locked.length;
    $('locked').lastElementChild.replaceChildren(...locked.map(([address, device, minutes]) => {
      const li = make('li'), b = make('button', t('unlock'), { className: 'primary' });
      b.setAttribute('aria-label', `${t('unlock')} ${device} ${address}`);
      b.addEventListener('click', () => ktv.command('unlock', address));
      const letIn = make('button', t('letIn'));
      letIn.setAttribute('aria-label', `${t('letIn')} ${device} ${address}`);
      letIn.addEventListener('click', () => ktv.command('letIn', address));
      li.append(make('span', `${device} ${address} (${minutes} min)`), b, letIn);
      return li;
    }));
    $('scan').classList.toggle('alert', locked.length > 0);
  }
  if (changed('qr', state.qr)) {
    for (const el of all('.qr')) { el.hidden = !state.qr; if (state.qr) el.querySelector('img').src = state.qr.image; }
    $('address').textContent = state.qr?.url.replace('http://', '') || '';
    for (const el of all('.pin')) el.textContent = state.qr ? `PIN ${state.qr.pin}` : '';
    const other = state.qr?.other;
    $('otherQr').hidden = !other;
    if (other) { $('otherQr').firstElementChild.src = other.image; $('otherQr').lastElementChild.textContent = other.url.replace('http://', ''); }
  }
  if (changed('lyrics', state.lyrics) || language) {
    const l = state.lyrics;
    $('lyricsOffset').textContent = l ? `${l.offset > 0 ? '+' : ''}${l.offset.toFixed(1)}` : '';
    const untimed = Boolean(l?.text) && !l.lines.length;
    $('lyricsNote').hidden = !l || l.busy || Boolean(l.lines.length || l.track);
    $('lyricsNote').textContent = t(untimed ? 'lyricsUntimed' : 'lyricsNone');
    listVersions(l, s.lyricsLanguage);
    renderParts(l?.lines || []);
    fixer.render(l, state.language);
    if (document.activeElement !== $('lyricsText')) $('lyricsText').value = l?.text || '';
  }
  fixer.follow();
  for (const id of ['lyricsEarlier', 'lyricsLater', 'lyricsSave']) $(id).disabled = !state.lyrics;

  $('gameToggle').firstChild.className = `fa-solid ${state.game ? 'fa-right-from-bracket' : 'fa-gamepad'}`;
  $('gameToggle').lastChild.textContent = t(state.game ? 'gameLeave' : 'game');
  showGame();
  wheel.show();
  $('clap').hidden = !state.applause;
  $('clapTitle').textContent = state.applause?.title || '';
  metronome.set({ on: s.metronome && !state.game, bpm: s.metronomeBpm, beats: s.metronomeBeats, volume: s.metronomeVolume, tempo: s.tempo, output: s.output });
  $('metronome').setAttribute('aria-pressed', s.metronome);
  $('bpm').textContent = s.metronomeBpm;
  if ($('beatDots').childElementCount !== s.metronomeBeats) $('beatDots').replaceChildren(...Array.from({ length: s.metronomeBeats }, () => make('i')));
  renderUpdate(state.update);
  pitchLane.want(s.showPitch);
  $('pitchToggle').setAttribute('aria-pressed', s.showPitch);
  if (changed('song', current?.uid)) {
    const score = pitchLane.finish();
    $('clapScore').textContent = score === null ? '' : t('yourScore', { n: score });
    if (score !== null && !state.applause) { marquee.announcements.push(t('yourScore', { n: score })); marquee.run(); }
  }
  if (changed('applause', Boolean(state.applause)) && state.applause) clapNow();
  renderWarmup(!current && !state.applause && !state.game ? state.folder.warmup : [], s.volume);
  mic.set(s);
  if (mic.own && mic.own.input !== s.input) setMic(true);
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

// Its own colours, or those of the theme; white where hardly anything is behind the words.
const marqueeLook = () => {
  const { accent, background, marqueeColor, marqueeInk, marqueeClear } = state.settings, color = marqueeColor || accent;
  return { marqueeColor: color, marqueeInk: marqueeInk || (marqueeClear > 0.5 ? '#ffffff' : theme.palette({ accent: color, background }).ink), clear: marqueeClear };
};
const marquee = {
  // See-through, it runs over the picture instead of above it.
  dress() {
    const { marqueeColor, marqueeInk, clear } = marqueeLook(), el = $('marquee'), float = clear > 0 && !state.game && !state.wheel;
    this.color = `${marqueeColor}${Math.round((1 - clear) * 255).toString(16).padStart(2, '0')}`;
    Object.assign(el.style, { background: float ? this.color : marqueeColor, color: marqueeInk });
    if (float !== el.classList.contains('float')) {
      el.classList.toggle('float', float);
      if (float) $('slot').append(el); else document.querySelector('main').before(el);
    }
    if (this.running) this.start(this.text); // it may be wider or narrower now
  },
  announcements: [],
  turn: 0,
  running: false,

  pick() {
    this.live = false;
    if (this.announcements.length) return this.announcements.shift();
    const { settings } = state || {}, time = settings?.clock && settings.clockPlace === 'marquee' && clockFace.line(new Date(), settings, state.language);
    const next = state?.current && state.queue[0];
    // Full screen hides the bar with the QR code, so the address runs here instead.
    const address = state?.theater && state.qr && `${state.qr.url.replace('http://', '')} PIN ${state.qr.pin}`;
    const lines = [time, address && t('visit', { address }), next && t('nextSong', { title: next.title }), ...(state?.folder.marquee || '').split('\n').map((line) => line.trim())].filter(Boolean);
    const line = lines.length ? lines[this.turn++ % lines.length] : '';
    this.live = Boolean(time) && line === time; // it goes on ticking while it runs
    return line;
  },

  run() {
    if (this.running) return;
    const text = this.pick();
    $('marquee').hidden = !text;
    if (!text) { if (this.sent) ktv.command('marqueeLine', null); this.sent = false; return; }
    this.start(text);
  },

  skip() { clearTimeout(this.timer); this.running = false; this.run(); },

  start(text) {
    clearTimeout(this.timer);
    this.running = true;
    this.text = text;
    const span = $('marquee').firstElementChild;
    span.textContent = text;
    const from = $('marquee').clientWidth, to = -span.offsetWidth;
    const duration = ((from - to) / 130) * 1000;
    span.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }], { duration, fill: 'forwards' });
    // Not the animation's own promise: it was seen to go missing now and then.
    this.timer = setTimeout(() => { this.running = false; this.run(); }, duration);
    const float = $('marquee').classList.contains('float');
    if (float || this.sent) ktv.command('marqueeLine', float ? { text, live: this.live, duration, color: this.color, ink: $('marquee').style.color, height: $('marquee').offsetHeight } : null);
    this.sent = float;
  },
};
ktv.onAnnounce((text) => { marquee.announcements.push(text); marquee.run(); });

// The back button of the Android app closes what is open.
window.ktvBack = () => {
  const open = state?.closing ? 'closeNo' : state?.terms === 'read' ? 'terms' : state?.wheel ? 'wheel' : state?.panel ? 'panel' : state?.showQueue ? 'queue' : '';
  if (open) ktv.command(open, open === 'panel' ? null : undefined);
  return Boolean(open);
};

// A festival of the place: wishes on the empty stage and in the marquee, and its animation
// when the app opens and every ten minutes, but never over somebody's song.
const FESTIVAL_SOUND = { newYear: 'fireworks', lunarNewYear: 'fireworks', lunarEve: 'fireworks', christmas: 'snow', midAutumn: 'flowers' };
function celebrate(now, name = state.settings.festivals && clockFace.festival(now, state.language)) {
  const wish = name ? t(`wish${name[0].toUpperCase()}${name.slice(1)}`, { year: now.getFullYear() }) : '';
  $('wish').hidden = !wish;
  if ($('wish').textContent !== wish) $('wish').textContent = wish;
  if (!wish || welcome.state !== 'over' || state.terms || state.closing || state.game || state.wheel) return;
  if (now - (celebrate.at || 0) < 600000 || (state.current && !state.current.casual && !state.applause)) return;
  celebrate.at = now;
  if (!state.current) { party.play(name); cheer.sound(FESTIVAL_SOUND[name], loudness()); } else ktv.command('festival', name);
  marquee.announcements.push(wish);
  marquee.run();
}

// The time of day on the empty stage; a song shows its own.
function tick() {
  if (!state) return;
  welcome.run(state.terms === 'ask');
  celebrate(new Date());
  const now = new Date(), text = clockFace.line(now, state.settings, state.language);
  const { clockPlace } = state.settings, runs = state.settings.clock && clockPlace === 'marquee';
  $('clock').hidden = !state.settings.clock || runs || Boolean(state.current && !state.applause); // the song's picture has its own
  $('clock').classList.toggle('left', clockPlace === 'left');
  if (marquee.running && marquee.live) { if (runs) $('marquee').firstElementChild.textContent = text; else marquee.skip(); }
  if (state.settings.clock) {
    if ($('clock').textContent !== text) $('clock').textContent = text;
    if (state.clockText !== text && state.terms !== 'ask') ktv.command('clockLine', text);
  }
  document.querySelector('[data-set=clockLunar]').closest('label').hidden = !clockFace.MOON[state.language];
  // The choices show today's date as it would look.
  for (const option of all('[data-set=clockDate] option')) {
    const label = clockFace.date(now, option.value, state.language, state.settings.clockWeekday);
    if (option.value === 'roc') option.hidden = !label;
    if (label && option.textContent !== label) option.textContent = label;
  }
}
// Just after each second begins, so that none is skipped.
(function next() { tick(); setTimeout(next, 1005 - (Date.now() % 1000)); })();

// Fireworks until the app closes.
function goodbye() {
  const sky = new Party($('closingParty'));
  [0, 1300, 2500].forEach((ms) => setTimeout(() => sky.play('fireworks'), ms));
  cheer.sound('fireworks', loudness());
  cheer.sound('cheer', loudness());
}

// The terms can be accepted once they were scrolled to the end.
function readAll() {
  const box = document.querySelector('#terms .terms');
  if (!$('agree').disabled || !box.clientHeight || box.scrollTop + box.clientHeight < box.scrollHeight - 8) return;
  $('agree').disabled = false;
  $('termsScroll').style.visibility = 'hidden';
}
document.querySelector('#terms .terms').addEventListener('scroll', readAll);
document.addEventListener('keydown', (e) => {
  if (state?.closing) { if (e.key === 'Escape') ktv.command('closeNo'); return; }
  if (!state?.terms) return;
  if (e.ctrlKey && (e.key === 'Escape' || (e.shiftKey && e.code === 'KeyD'))) { e.preventDefault(); ktv.command('termsQuiet'); } else if (e.key === 'Escape' && state.terms === 'read') ktv.command('terms');
});

// --- Small screens and remote controls ----------------------------------------------

$('more').addEventListener('click', () => {
  const open = Boolean(state?.panel) || !document.body.classList.contains('more');
  if (state?.panel) ktv.command('panel', null); // it stands in place of the other buttons
  document.body.classList.toggle('more', open);
  $('more').setAttribute('aria-expanded', open);
});
// The arrows of a television's remote control (or a keyboard) go to the nearest thing that way.
document.addEventListener('keydown', (e) => {
  const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!way || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey) return;
  const at = document.activeElement || document.body, [dx, dy] = way;
  if (at.matches('textarea, .grip') || (dx && at.matches('input:not([type=checkbox], [type=radio])') && !(at.type === 'search' || at.type === 'text' ? !at.value : false))) return;
  // Nothing chosen yet: into the open panel, or to finding songs.
  const first = at === document.body && !state?.terms && !state?.closing && (document.querySelector('.panel:not([hidden]) :is(button, input, select):not(.leave, [hidden])') || document.querySelector('.buttons [data-panel=songs]'));
  if (first?.offsetParent) { e.preventDefault(); first.focus(); return; }
  const middle = (r) => [(r.left + r.right) / 2, (r.top + r.bottom) / 2];
  const from = at === document.body ? null : at.getBoundingClientRect(), [fx, fy] = from ? middle(from) : [innerWidth / 2, 0];
  let best = null, least = Infinity;
  for (const el of all('button, input, select, textarea, a[href], [tabindex="0"]')) {
    const r = el.getBoundingClientRect();
    if (el === at || el.disabled || !r.width || !r.height) continue;
    const [x, y] = middle(r), along = (x - fx) * dx + (y - fy) * dy;
    // How far off the line: nothing while the two stand side by side.
    const off = !from ? Math.abs(x - fx) : dx ? Math.max(0, r.top - from.bottom + 8, from.top - r.bottom + 8) : Math.max(0, r.left - from.right, from.left - r.right) + Math.abs(x - fx) / 20;
    const score = along + off * 4;
    if (along < 6 || score >= least) continue;
    if (x >= 0 && y >= 0 && x < innerWidth && y < innerHeight) { const top = document.elementFromPoint(x, y); if (top && !el.contains(top) && !top.closest('label')?.contains(el) && !(top.contains(el))) continue; } else if (!el.closest('.panel, aside')) continue;
    best = el; least = score;
  }
  const scroller = document.querySelector('#terms:not([hidden]) .terms');
  if (scroller && dy && (dy < 0 ? scroller.scrollTop > 0 : scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 2)) { scroller.scrollBy(0, dy * scroller.clientHeight * 0.8); e.preventDefault(); return; }
  if (!best) return;
  e.preventDefault();
  best.focus();
  best.scrollIntoView({ block: 'nearest', inline: 'nearest' });
});

// --- Input -----------------------------------------------------------------------

const loudness = () => ({ output: state.settings.output, volume: Math.max(0.3, state.settings.volume) });
// The song's page draws the effects itself; it covers this canvas.
const party = new Party($('party'));
const clapNow = () => { party.play('applause'); cheer.sound('cheer', loudness()); };
ktv.onCheer(clapNow); // the host's line is only for the end of a song
let bigTimer = null;
ktv.onEnlarge((ms) => {
  clearTimeout(bigTimer);
  $('bigQr').hidden = !ms || !state.qr;
  bigTimer = setTimeout(() => { $('bigQr').hidden = true; }, ms);
});
$('bigQr').addEventListener('click', () => ktv.command('enlarge'));
$('scan').addEventListener('click', () => (state.lockedPhones.length ? ktv.command('panel', 'scan') : ktv.command('enlarge')));
let lane = 0;
ktv.onSay(drift);
function drift(text) {
  const el = make('p', text, { className: 'said' });
  el.style.top = `${6 + (lane++ % 5) * 9}%`;
  $('slot').append(el);
  el.animate([{ transform: 'none' }, { transform: `translateX(-${$('slot').clientWidth + el.offsetWidth}px)` }], { duration: 9000 });
  setTimeout(() => el.remove(), 9000);
}
ktv.onEffect((name, note) => {
  const { sound, shout } = EFFECTS[name];
  if (!state.current) party.play(name, note);
  if (sound) cheer.sound(note === undefined ? sound : `${sound}-${note}`, loudness());
  if (shout && !state.current) drift(t(shout));
});
// Once every script of the page is there.
document.addEventListener('DOMContentLoaded', () => ktv.onState((next) => { state = next; render(); tick(); marquee.run(); }));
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
$('metronome').addEventListener('click', () => settings({ metronome: !state.settings.metronome }));
$('tap').addEventListener('pointerdown', () => {
  const bpm = metronome.tap(state.settings.tempo);
  if (bpm) settings({ metronomeBpm: bpm });
});
$('pitchToggle').addEventListener('click', () => settings({ showPitch: !state.settings.showPitch }));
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
$('colorsReset').addEventListener('click', () => { const [accent, background] = theme.PRESETS[0]; settings({ accent, background, marqueeColor: '', marqueeInk: '', marqueeClear: 0 }); });
$('seek').addEventListener('input', (e) => { seeking = true; $('time').textContent = clock(Number(e.target.value)); });
$('seek').addEventListener('change', (e) => { seeking = false; ktv.command('seek', Number(e.target.value)); });
$('lyricsEarlier').addEventListener('click', () => ktv.command('lyrics', { shift: -0.5 }));
$('lyricsLater').addEventListener('click', () => ktv.command('lyrics', { shift: 0.5 }));
$('lyricsLanguage').addEventListener('change', (e) => settings({ lyricsLanguage: e.target.value }));
$('lyricsVersion').addEventListener('change', ({ target: { value } }) => {
  if (value === 'auto') ktv.command('lyrics', { version: 'auto' });
  else if (value[0] === 'v') ktv.command('lyrics', { version: Number(value.slice(1)) });
  else if (value[0] === 't') ktv.command('lyrics', { track: value.slice(1) });
});
$('lyricsSave').addEventListener('click', () => ktv.command('lyrics', { text: $('lyricsText').value }));
$('marqueeText').addEventListener('input', (e) => ktv.command('marquee', e.target.value));
$('splash').addEventListener('click', () => $('splash').remove());
$('splash').addEventListener('animationend', (e) => { if (e.animationName === 'leave') $('splash').remove(); });
setTimeout(() => $('splash')?.remove(), 6000); // also where no frames are drawn, as on a busy machine
for (const el of $('splash').querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);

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
  if (on) {
    try {
      if (await ktv.askMic()) { await mic.start(); listDevices(); } else ktvRoll($('status'), t('micDenied'));
    } catch (e) {
      console.error('Microphone:', e);
      ktvRoll($('status'), t('micFailed'));
    }
  }
  micBusy = false;
  showMic();
}
function showMic() {
  $('mic').setAttribute('aria-pressed', Boolean(mic.own));
  $('mic').lastChild.textContent = t('mic') + (phones.count ? ` +${phones.count}` : '');
  $('pitchToggle').hidden = !mic.live;
}
ktv.onPhoneMic((offer) => phones.answer(offer));
$('mic').addEventListener('click', () => setMic(!mic.own));

const report = () => {
  const { x, y, width, height } = $('slot').getBoundingClientRect();
  ktv.slot({ x, y, width, height });
};
new ResizeObserver(report).observe($('slot'));
new ResizeObserver(report).observe(document.querySelector('main'));
window.addEventListener('resize', report);
