'use strict';
const {
  app, BrowserWindow, WebContentsView, MessageChannelMain, ipcMain, session, protocol, screen, shell, systemPreferences, Menu, utilityProcess,
} = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const QRCode = require('qrcode');
const { isVideoId, parseVideoId, parseWebUrl, watchUrl, searchUrl, isYouTubeUrl, parseResults } = require('./youtube.js');
const { Playlist } = require('./playlist.js');
const { startRemote } = require('./remote.js');
const { LANGUAGES, pickLanguage, translate } = require('../i18n.js');
const { findLyrics, parseLrc } = require('./lyrics.js');
const { prepareFolder, readFolder, writeMarquee } = require('./folder.js');
const { Aligner } = require('./align.js');
const { PRESETS, isColor } = require('../theme.js');

const SRC = path.join(__dirname, '..');
const APPLAUSE_MS = 6000;
const DEFAULTS = {
  vocalRemoval: 1, channel: 'stereo', key: 0, tempo: 1, volume: 1, bass: 0, mid: 0, treble: 0,
  micVolume: 1, micBass: 0, micTreble: 0, echo: 0.25, echoTime: 0.24, reverb: 0.35,
  input: '', output: '', language: 'auto', autoApplause: true, showLyrics: true,
  accent: PRESETS[0][0], background: PRESETS[0][1],
};
const RANGES = {
  vocalRemoval: [0, 1], key: [-12, 12], tempo: [0.5, 1.5], volume: [0, 1.5], bass: [-12, 12], mid: [-12, 12], treble: [-12, 12],
  micVolume: [0, 2], micBass: [-12, 12], micTreble: [-12, 12], echo: [0, 0.6], echoTime: [0.08, 0.6], reverb: [0, 1],
};

// Serves the audio worklet to web pages, whose CSP would otherwise block it.
protocol.registerSchemesAsPrivileged([{
  scheme: 'ktv',
  privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, bypassCSP: true },
}]);

let win, stage, playlist, settings, ai, remote;
let aiReady = false;
const PANELS = ['songs', 'sound', 'lyrics', 'settings', 'about'];
let panel = null;     // null or one of PANELS
let showQueue = true;
let theater = false;
let controls = true;     // false while full screen hides everything but the video
let pointer = { x: 0, y: 0 };
let touched = 0;         // when the mouse or keyboard was last used
let queueWasOpen = true; // restored on leaving full screen
let slot = { x: 0, y: 0, width: 0, height: 0 };
let playback = {};
let notice = '';
let results = null;   // { query, songs, busy, error }
let applause = null;  // { title } while the room claps between songs
let applauseTimer = null;
let saveTimer = null;
let qr = null;        // { url, image }
let lyrics = null;    // { uid, text, lines, offset } for the current song
let ownLyrics = {};   // song id or url -> { text, offset } entered or adjusted by the user

let folder = { warmup: [], marquee: '' };

const folderPath = () => path.join(app.getPath('videos'), 'KTV');
const storePath = () => path.join(app.getPath('userData'), 'ktv.json');
const language = () => (settings.language === 'auto' ? pickLanguage(app.getPreferredSystemLanguages()) : settings.language);
const t = (key, values) => translate(language(), key, values);

function load() {
  let data = {};
  try { data = JSON.parse(fs.readFileSync(storePath(), 'utf8')); } catch { /* first run */ }
  playlist = new Playlist(data.queue);
  settings = { ...DEFAULTS };
  applySettings(data.settings || {});
  try { prepareFolder(folderPath(), String(data.settings?.marquee || '')); } catch (e) { console.error('Could not create the folder:', e.message); }
  folder = readFolder(folderPath());
  settings.key = 0;
  settings.tempo = 1;
  if (data.lyrics && typeof data.lyrics === 'object') ownLyrics = data.lyrics;
}

function refreshFolder() {
  const now = readFolder(folderPath());
  if (JSON.stringify(now) === JSON.stringify(folder)) return;
  folder = now;
  publish();
}

function save() {
  clearTimeout(saveTimer);
  saveTimer = null;
  try {
    fs.writeFileSync(storePath(), JSON.stringify({ queue: playlist.save(), settings, lyrics: ownLyrics }));
  } catch (e) { console.error('Could not save state:', e.message); }
}

function applySettings(patch) {
  for (const [name, [min, max]] of Object.entries(RANGES)) {
    if (Number.isFinite(patch[name])) settings[name] = Math.min(max, Math.max(min, patch[name]));
  }
  if (['stereo', 'left', 'right'].includes(patch.channel)) settings.channel = patch.channel;
  for (const name of ['autoApplause', 'showLyrics']) if (typeof patch[name] === 'boolean') settings[name] = patch[name];
  if (patch.language === 'auto' || Object.hasOwn(LANGUAGES, patch.language)) settings.language = patch.language;
  for (const name of ['accent', 'background']) if (isColor(patch[name])) settings[name] = patch[name];
  for (const name of ['input', 'output']) if (typeof patch[name] === 'string') settings[name] = patch[name].slice(0, 300);
}

function publish() {
  if (!win || win.isDestroyed()) return;
  win.webContents.send('state', {
    current: playlist.current, queue: playlist.queue, playback, panel, showQueue, theater, controls, notice, results, applause, qr,
    lyrics: lyrics && { text: lyrics.text, offset: lyrics.offset, busy: lyrics.busy },
    language: language(),
    settings, folder: { ...folder, path: folderPath() },
  });
  if (!saveTimer) saveTimer = setTimeout(save, 500);
}

// The interface reserves a slot; the stage view sits exactly on top of it.
function layout() {
  if (!win || win.isDestroyed()) return;
  stage.setBounds(slot);
  stage.setVisible(Boolean(playlist.current) && !applause);
}

function sendStageSettings() {
  stage.webContents.send('stage:command', 'settings', {
    ...settings, uid: playlist.current?.uid, lyrics: settings.showLyrics && lyrics ? { lines: lyrics.lines, offset: lyrics.offset } : null,
    text: { preparing: t('preparing'), applause: t('applauseBanner') }, hideCursor: !controls,
  });
}

const songKey = (song) => song.id || song.url;

function setLyrics(song, text, offset, busy = false) {
  const lines = parseLrc(text);
  // An offset the user chose is final; otherwise it is worked out while listening.
  const auto = !Number.isFinite(ownLyrics[songKey(song)]?.offset);
  lyrics = { uid: song.uid, text, offset, busy, lines, aligner: auto && lines.length ? new Aligner(lines) : null };
  sendStageSettings();
  publish();
}

// Runs once the song's real title and length are known.
async function loadLyrics(song, duration) {
  const own = ownLyrics[songKey(song)];
  if (own?.text) return setLyrics(song, own.text, own.offset || 0);
  setLyrics(song, '', own?.offset || 0, true);
  const text = await findLyrics(song.title, song.channel, duration, (url) => session.defaultSession.fetch(url));
  if (playlist.current === song && lyrics?.busy) setLyrics(song, text, lyrics.offset);
}

// In full screen the video has the screen to itself until someone reaches for the mouse.
function updateControls() {
  const at = screen.getCursorScreenPoint();
  if (Math.abs(at.x - pointer.x) + Math.abs(at.y - pointer.y) > 3) { pointer = at; touched = Date.now(); }
  const show = !theater || !playlist.current || Boolean(panel) || Date.now() - touched < 3000;
  if (show === controls) return;
  controls = show;
  sendStageSettings();
  publish();
}

function setTheater(on) {
  if (on && !theater) { queueWasOpen = showQueue; showQueue = false; panel = null; }
  if (!on && theater) showQueue = queueWasOpen;
  theater = on;
  touched = Date.now();
  win.setTitle(t('appName'));
  win.setFullScreen(on);
  publish();
  win.webContents.focus();
}

function playNext() {
  clearTimeout(applauseTimer);
  applause = null;
  const song = playlist.next();
  playback = {};
  lyrics = null;
  notice = '';
  settings.key = 0;
  settings.tempo = 1;
  stage.webContents.loadURL(song ? song.url || watchUrl(song.id) : 'about:blank').catch(() => { /* did-fail-load reports it */ });
  layout();
  publish();
}

function finishSong() {
  if (!settings.autoApplause) return playNext();
  applause = { title: playlist.current.title };
  stage.webContents.loadURL('about:blank').catch(() => {});
  playlist.current = null;
  applauseTimer = setTimeout(playNext, APPLAUSE_MS);
  layout();
  publish();
}

function addSong(song) {
  const added = playlist.add(song);
  if (added.id && !song.title) lookUpTitle(added);
  if (song.by) win?.webContents.send('announce', t('requested', { name: added.by, title: added.title }));
  if (!playlist.current && !applause) playNext();
  publish();
}

const youtubeSession = () => session.fromPartition('persist:youtube');

async function lookUpTitle(song) {
  try {
    const res = await youtubeSession().fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watchUrl(song.id))}`);
    if (res.ok) { playlist.rename(song.uid, (await res.json()).title); publish(); }
  } catch { /* the id stays as the title until the song plays */ }
}

async function searchSongs(query) {
  try {
    const res = await youtubeSession().fetch(searchUrl(query), { headers: { 'accept-language': `${language()},en;q=0.5` } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return { songs: parseResults(await res.text(), query), error: false };
  } catch (e) {
    console.error('Search failed:', e.message);
    return { songs: [], error: true };
  }
}

const stageCommand = (name, value) => stage.webContents.send('stage:command', name, value);

const commands = {
  async submit(text) {
    text = String(text || '').trim();
    if (!text) return;
    const id = parseVideoId(text);
    if (id) return addSong({ id });
    const url = parseWebUrl(text);
    if (url) return addSong({ url }); // other sites open as a page
    panel = 'songs';
    const mine = results = { query: text, songs: [], busy: true };
    publish();
    const found = await searchSongs(text);
    if (results === mine) { results = { query: text, busy: false, ...found }; publish(); }
  },
  add(song) { if (isVideoId(song?.id)) addSong({ id: song.id, title: song.title, channel: song.channel }); },
  panel(name) { panel = PANELS.includes(name) && name !== panel ? name : null; },
  queue() { showQueue = !showQueue; },
  settings(patch) {
    applySettings(patch || {});
    win.setTitle(t('appName'));
    sendStageSettings();
  },
  remove(uid) { playlist.remove(uid); },
  bump(uid) { playlist.bump(uid); },
  jump(uid) {
    if (!playlist.queue.some((s) => s.uid === uid)) return;
    playlist.bump(uid);
    playNext();
  },
  next() { if (playlist.current || applause) playNext(); },
  toggle() {
    if (playlist.current) stageCommand('toggle');
    else if (playlist.queue.length) playNext();
  },
  replay() { stageCommand('seek', 0); },
  seek(seconds) { if (Number.isFinite(seconds)) stageCommand('seek', seconds); },
  captions() { stageCommand('captions'); },
  cheer() {
    win.webContents.send('cheer');
    stageCommand('cheer');
  },
  theater() { setTheater(!theater); },
  folder() {
    try { prepareFolder(folderPath()); } catch { /* shown as an empty folder */ }
    shell.openPath(folderPath());
  },
  lyrics(patch) {
    const song = playlist.current;
    if (!song || !lyrics) return;
    if (typeof patch?.text === 'string') { lyrics.text = patch.text.slice(0, 20000); lyrics.busy = false; }
    if (Number.isFinite(patch?.shift)) lyrics.offset = Math.round((lyrics.offset + patch.shift) * 10) / 10;
    const own = ownLyrics[songKey(song)] ||= {};
    if (typeof patch?.text === 'string') own.text = lyrics.text;
    if (Number.isFinite(patch?.shift)) own.offset = lyrics.offset;
    setLyrics(song, lyrics.text, lyrics.offset);
  },
  kkbox() {
    if (playlist.current) shell.openExternal(`https://www.kkbox.com/tw/tc/search?q=${encodeURIComponent(playlist.current.title)}`);
  },
  marquee(text) {
    if (typeof text !== 'string') return;
    try { writeMarquee(folderPath(), text.slice(0, 20000)); } catch (e) { console.error('Could not save the messages:', e.message); }
    refreshFolder();
  },
};

const PHONE_COMMANDS = ['next', 'replay', 'toggle', 'cheer', 'jump', 'bump', 'remove'];
const phoneApi = {
  state: () => ({
    current: playlist.current && { title: playlist.current.title },
    queue: playlist.queue.map(({ uid, title, by }) => ({ uid, title, by })),
    paused: playback.paused !== false,
    theme: { accent: settings.accent, background: settings.background },
  }),
  search: searchSongs,
  add({ id, title, channel, by, link }) {
    const name = String(by || '').trim().slice(0, 30);
    const videoId = isVideoId(id) ? id : parseVideoId(link || '');
    const url = !videoId && link && parseWebUrl(link);
    if (!videoId && !url) return false;
    if (playlist.queue.length >= 200) return false;
    addSong({ ...(videoId ? { id: videoId } : { url }), title: title && String(title).slice(0, 200), channel, by: name });
    return true;
  },
  command(name, value) {
    if (!PHONE_COMMANDS.includes(name)) return false;
    commands[name](value);
    publish();
    return true;
  },
};

async function refreshQr() {
  const url = remote?.url() || null;
  if (url === (qr?.url || null)) return;
  qr = url && { url, image: await QRCode.toDataURL(url, { margin: 2, width: 320 }) };
  publish();
}

function startAi() {
  const models = app.isPackaged ? path.join(process.resourcesPath, 'models') : path.join(SRC, '..', 'models');
  if (process.env.KTV_NO_AI || !fs.existsSync(path.join(models, 'vocals.fp16.onnx'))) return;
  ai = utilityProcess.fork(path.join(SRC, 'ai/worker.js'), [models], { serviceName: 'KTV vocal separation' });
  ai.on('message', () => {
    aiReady = true;
    console.log('AI vocal separation ready');
    connectAi(); // a song may already be playing
  });
  ai.on('exit', (code) => { ai = null; aiReady = false; if (code) console.error('AI vocal separation stopped:', code); });
}

function connectAi() {
  if (!aiReady || !playlist.current) return;
  const { port1, port2 } = new MessageChannelMain();
  ai.postMessage(null, [port1]);
  stage.webContents.postMessage('stage:ai', null, [port2]);
}

function createWindow() {
  win = new BrowserWindow({
    width: 1360, height: 860, minWidth: 1080, minHeight: 680,
    title: t('appName'), backgroundColor: settings.background,
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    webPreferences: { preload: path.join(SRC, 'preload/ui.js'), sandbox: true, contextIsolation: true, backgroundThrottling: false },
  });
  stage = new WebContentsView({
    webPreferences: {
      partition: 'persist:youtube', sandbox: true, contextIsolation: true, backgroundThrottling: false,
      preload: path.join(SRC, 'preload/stage.js'), autoplayPolicy: 'no-user-gesture-required',
    },
  });
  stage.setBackgroundColor('#000000');
  win.contentView.addChildView(stage);
  stage.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  stage.webContents.on('will-navigate', (e) => {
    const allowed = playlist.current?.url ? e.url.startsWith('https://') : isYouTubeUrl(e.url);
    if (!allowed) e.preventDefault();
  });
  stage.webContents.on('did-fail-load', (_e, code, _text, _url, isMainFrame) => {
    if (!isMainFrame || code === -3) return; // -3: superseded by another load
    notice = 'loadFailed';
    publish();
  });

  win.on('page-title-updated', (e) => e.preventDefault());
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  for (const wc of [win.webContents, stage.webContents]) {
    wc.on('before-input-event', (e, input) => {
      if (input.type === 'keyDown' && input.key === 'Escape' && theater) { e.preventDefault(); setTheater(false); }
      touched = Date.now();
    });
  }
  win.on('leave-full-screen', () => { if (theater) setTheater(false); });
  const watching = setInterval(updateControls, 150);
  win.on('closed', () => { clearInterval(watching); stage.webContents.close(); win = null; });
  layout();
  win.loadFile(path.join(SRC, 'ui/index.html'));
}

function setUpSessions() {
  const yt = youtubeSession();
  yt.protocol.handle('ktv', (req) => {
    if (new URL(req.url).pathname !== '/ktv-processor.js') return new Response(null, { status: 404 });
    return new Response(fs.readFileSync(path.join(SRC, 'dsp/ktv-processor.js')), {
      headers: { 'content-type': 'text/javascript', 'access-control-allow-origin': '*' },
    });
  });
  yt.setPermissionRequestHandler((_wc, _permission, done) => done(false));
  // Pages never get the microphone (requests are denied above). Device names
  // are only visible to them when a specific output has to be found by name.
  yt.setPermissionCheckHandler((_wc, permission) => ['media', 'speaker-selection'].includes(permission) && settings.output !== '');
  // Only our own local UI may use the microphone.
  const uiUrl = pathToFileURL(path.join(SRC, 'ui/')).href;
  const ours = (wc) => Boolean(wc?.getURL().startsWith(uiUrl));
  session.defaultSession.setPermissionRequestHandler((wc, permission, done) => done(['media', 'speaker-selection'].includes(permission) && ours(wc)));
}

ipcMain.handle('ui:ready', (e) => { if (e.sender === win?.webContents) publish(); });
ipcMain.handle('ui:mic', async (e) => {
  if (e.sender !== win?.webContents) return false;
  if (process.platform !== 'darwin') return true;
  const ok = await systemPreferences.askForMediaAccess('microphone');
  if (!ok) shell.openExternal('x-apple.systempreferences:com.apple.preference.security?Privacy_Microphone');
  return ok;
});
ipcMain.on('ui:slot', (e, r) => {
  if (e.sender !== win?.webContents) return;
  const n = (v) => Math.max(0, Math.round(Number(v) || 0));
  slot = { x: n(r.x), y: n(r.y), width: n(r.width), height: n(r.height) };
  layout();
});
ipcMain.on('ui:command', (e, name, value) => {
  if (e.sender !== win?.webContents || !Object.hasOwn(commands, name)) return;
  commands[name](value);
  publish();
});

const fromStage = (e) => e.sender === stage?.webContents && win && playlist.current;
ipcMain.on('stage:ready', (e) => {
  if (!fromStage(e)) return;
  sendStageSettings();
  connectAi();
});
ipcMain.on('stage:ahead', (e, data) => {
  if (!fromStage(e)) return;
  win.webContents.send('ahead', data?.notes || null);
  if (!data || !lyrics?.aligner || data.uid !== lyrics.uid) return;
  for (const n of data.notes) lyrics.aligner.hear(n.time, (2048 / 44100) * settings.tempo, n.singing);
  const offset = lyrics.aligner.offset(lyrics.offset);
  if (offset !== lyrics.offset) { lyrics.offset = offset; sendStageSettings(); publish(); }
});
ipcMain.on('stage:skip-ad', (e, p) => {
  if (!fromStage(e) || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return;
  const at = { x: Math.round(p.x), y: Math.round(p.y), button: 'left', clickCount: 1 };
  stage.webContents.sendInputEvent({ type: 'mouseMove', ...at });
  stage.webContents.sendInputEvent({ type: 'mouseDown', ...at });
  stage.webContents.sendInputEvent({ type: 'mouseUp', ...at });
});
ipcMain.on('stage:status', (e, s) => {
  // Late messages from the previous song's page must not affect this one.
  if (!fromStage(e) || s.uid !== playlist.current.uid) return;
  const { id } = playlist.current;
  if (id && s.pageId !== id) return;
  if (s.ended || (id && s.id !== id)) return finishSong(); // or YouTube autoplay moved on by itself
  playback = { time: s.time, duration: s.duration, paused: s.paused, ad: s.ad, effects: s.effects, ai: s.ai };
  notice = s.failed ? 'unplayable' : '';
  playlist.rename(s.uid, s.title);
  if (!lyrics && s.duration && !s.ad && s.effects !== 'loading') loadLyrics(playlist.current, s.duration);
  publish();
});

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { win.restore(); win.focus(); } });
  app.whenReady().then(async () => {
    load();
    setUpSessions();
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      ...(process.platform === 'darwin' ? [{ role: 'appMenu' }] : []),
      { role: 'editMenu' }, { role: 'windowMenu' },
    ]));
    createWindow();
    setInterval(refreshFolder, 2000);
    startAi();
    try {
      remote = await startRemote(phoneApi);
      refreshQr();
      setInterval(refreshQr, 10000); // the Wi-Fi may change
    } catch (e) { console.error('Phone requests are off:', e.message); }
  });
  app.on('window-all-closed', () => app.quit());
  app.on('before-quit', () => { if (playlist) save(); });
}

module.exports = {
  views: () => ({ win, stage }),
  state: () => ({ playlist, settings, folder, playback, panel, showQueue, theater, controls, results, applause, aiReady, qr }),
};
