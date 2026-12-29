'use strict';
const { app, BrowserWindow, WebContentsView, ipcMain, session, protocol, net, shell, systemPreferences, Menu } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { parseVideoId, watchUrl, searchUrl, isAllowedUrl } = require('./youtube.js');
const { Playlist } = require('./playlist.js');

const SRC = path.join(__dirname, '..');
const DEFAULTS = { vocalRemoval: 0, channel: 'stereo', key: 0, tempo: 1, volume: 1, preferKaraoke: true };

// Serves the audio worklet to the YouTube page, whose CSP would otherwise block it.
protocol.registerSchemesAsPrivileged([{
  scheme: 'ktv',
  privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, bypassCSP: true },
}]);

let win, stage, search, playlist, settings;
let mode = 'stage'; // 'stage' | 'search'
let theater = false;
let slot = { x: 0, y: 0, width: 0, height: 0 };
let playback = {};
let notice = '';
let saveTimer = null;

const storePath = () => path.join(app.getPath('userData'), 'ktv.json');

function load() {
  let data = {};
  try { data = JSON.parse(fs.readFileSync(storePath(), 'utf8')); } catch { /* first run */ }
  playlist = new Playlist(data.queue);
  settings = { ...DEFAULTS };
  applySettings(data.settings || {});
  settings.key = 0;
  settings.tempo = 1;
}

function save() {
  clearTimeout(saveTimer);
  saveTimer = null;
  const data = JSON.stringify({ queue: playlist.queue.map(({ id, title }) => ({ id, title })), settings });
  try { fs.writeFileSync(storePath(), data); } catch (e) { console.error('Could not save state:', e.message); }
}

function applySettings(patch) {
  const range = { vocalRemoval: [0, 1], key: [-12, 12], tempo: [0.5, 1.5], volume: [0, 1.5] };
  for (const [name, [min, max]] of Object.entries(range)) {
    if (Number.isFinite(patch[name])) settings[name] = Math.min(max, Math.max(min, patch[name]));
  }
  if (['stereo', 'left', 'right'].includes(patch.channel)) settings.channel = patch.channel;
  if (typeof patch.preferKaraoke === 'boolean') settings.preferKaraoke = patch.preferKaraoke;
}

function publish() {
  if (!win || win.isDestroyed()) return;
  win.webContents.send('state', {
    current: playlist.current, queue: playlist.queue, settings, playback, mode, theater, notice,
  });
  if (!saveTimer) saveTimer = setTimeout(save, 500);
}

function layout() {
  if (!win || win.isDestroyed()) return;
  stage.setBounds(slot); // in full screen the UI collapses, so the slot grows with it
  search.setBounds(slot);
  stage.setVisible(Boolean(playlist.current));
  search.setVisible(mode === 'search' && !theater);
}

function setTheater(on) {
  theater = on && Boolean(playlist.current);
  win.setFullScreen(theater);
  layout();
  publish();
  (theater ? stage : win).webContents.focus();
}

function playNext() {
  const song = playlist.next();
  playback = {};
  notice = '';
  settings.key = 0;
  settings.tempo = 1;
  if (song) stage.webContents.loadURL(watchUrl(song.id)).catch(() => { /* did-fail-load reports it */ });
  else {
    stage.webContents.loadURL('about:blank');
    if (theater) return setTheater(false);
  }
  layout();
  publish();
}

function addSong(id, title) {
  const song = playlist.add(id, title);
  if (!title) lookUpTitle(song);
  if (!playlist.current) playNext();
  publish();
}

async function lookUpTitle({ id }) {
  try {
    const res = await net.fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watchUrl(id))}`);
    if (res.ok) { playlist.rename(id, (await res.json()).title); publish(); }
  } catch { /* the id stays as the title until the song plays */ }
}

const stageCommand = (name, value) => stage.webContents.send('stage:command', name, value);

const commands = {
  submit(text) {
    text = String(text || '').trim();
    if (!text) return;
    const id = parseVideoId(text);
    if (id) return addSong(id);
    mode = 'search';
    search.webContents.loadURL(searchUrl(text, settings.preferKaraoke)).catch(() => {
      notice = '無法連上 YouTube，請檢查網路。';
      publish();
    });
    layout();
  },
  mode(value) {
    mode = value === 'search' ? 'search' : 'stage';
    if (mode === 'search' && !search.webContents.getURL()) {
      search.webContents.loadURL('https://www.youtube.com/').catch(() => {});
    }
    layout();
  },
  settings(patch) {
    applySettings(patch || {});
    stageCommand('settings', settings);
  },
  remove(uid) { playlist.remove(uid); },
  bump(uid) { playlist.bump(uid); },
  next() { playNext(); },
  toggle() {
    if (playlist.current) stageCommand('toggle');
    else if (playlist.queue.length) playNext();
  },
  replay() { stageCommand('seek', 0); },
  seek(seconds) { if (Number.isFinite(seconds)) stageCommand('seek', seconds); },
  captions() { stageCommand('captions'); },
  theater() { setTheater(!theater); },
};

function secureView(view, onVideoLink) {
  const wc = view.webContents;
  wc.setWindowOpenHandler(({ url }) => {
    const id = parseVideoId(url);
    if (id && onVideoLink) onVideoLink(id);
    return { action: 'deny' };
  });
  wc.on('will-navigate', (e) => {
    const id = parseVideoId(e.url);
    if (id && onVideoLink) { e.preventDefault(); onVideoLink(id); } else if (!isAllowedUrl(e.url)) e.preventDefault();
  });
  wc.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'Escape' && theater) { e.preventDefault(); setTheater(false); }
  });
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 980, minHeight: 640,
    title: 'KTV', backgroundColor: '#120d1c',
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    webPreferences: { preload: path.join(SRC, 'preload/ui.js'), sandbox: true, contextIsolation: true, backgroundThrottling: false },
  });
  const youtube = { partition: 'persist:youtube', sandbox: true, contextIsolation: true, backgroundThrottling: false };
  stage = new WebContentsView({
    webPreferences: { ...youtube, preload: path.join(SRC, 'preload/stage.js'), autoplayPolicy: 'no-user-gesture-required' },
  });
  search = new WebContentsView({
    webPreferences: { ...youtube, preload: path.join(SRC, 'preload/search.js'), autoplayPolicy: 'document-user-activation-required' },
  });
  search.webContents.setAudioMuted(true);
  stage.setBackgroundColor('#000000');
  win.contentView.addChildView(stage);
  win.contentView.addChildView(search);
  secureView(stage);
  secureView(search, (id) => addSong(id));

  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'Escape' && theater) { e.preventDefault(); setTheater(false); }
  });
  stage.webContents.on('did-fail-load', (_e, code, _text, _url, isMainFrame) => {
    if (!isMainFrame || code === -3) return; // -3: superseded by another load
    notice = '這首歌載入失敗，請檢查網路或切歌。';
    publish();
  });
  win.on('leave-full-screen', () => { if (theater) setTheater(false); });
  win.on('closed', () => { stage.webContents.close(); search.webContents.close(); win = null; });
  layout();
  win.loadFile(path.join(SRC, 'ui/index.html'));
}

function setUpSessions() {
  const yt = session.fromPartition('persist:youtube');
  yt.protocol.handle('ktv', (req) => {
    if (new URL(req.url).pathname !== '/ktv-processor.js') return new Response(null, { status: 404 });
    return new Response(fs.readFileSync(path.join(SRC, 'dsp/ktv-processor.js')), {
      headers: { 'content-type': 'text/javascript', 'access-control-allow-origin': '*' },
    });
  });
  yt.setPermissionRequestHandler((_wc, _permission, done) => done(false));
  yt.setPermissionCheckHandler(() => false);
  // Only our own local UI may use the microphone.
  const uiUrl = pathToFileURL(path.join(SRC, 'ui/')).href;
  session.defaultSession.setPermissionRequestHandler((wc, permission, done) => {
    done(permission === 'media' && wc.getURL().startsWith(uiUrl));
  });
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
ipcMain.on('search:pick', (e, id, title) => {
  if (e.sender === search?.webContents && parseVideoId(`https://youtu.be/${id}`)) addSong(id, String(title || '').slice(0, 200));
});
ipcMain.on('stage:ready', (e) => { if (e.sender === stage?.webContents) stageCommand('settings', settings); });
ipcMain.on('stage:pitch', (e, note) => {
  if (e.sender === stage?.webContents && win) win.webContents.send('pitch', Number.isFinite(note) ? note : null);
});
ipcMain.on('stage:status', (e, s) => {
  // Late messages from the previous song's page must not affect this one.
  if (e.sender !== stage?.webContents || !playlist.current || s.pageId !== playlist.current.id) return;
  if (s.id !== s.pageId) return playNext(); // YouTube autoplay moved on by itself
  if (s.ended) return playNext();
  playback = { time: s.time, duration: s.duration, paused: s.paused, ad: s.ad, effects: s.effects };
  if (s.title) playlist.rename(s.id, String(s.title).slice(0, 200));
  publish();
});

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    load();
    setUpSessions();
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      ...(process.platform === 'darwin' ? [{ role: 'appMenu' }] : []),
      { role: 'editMenu' }, { role: 'windowMenu' },
    ]));
    createWindow();
  });
  app.on('window-all-closed', () => app.quit());
  app.on('before-quit', () => { if (playlist) save(); });
}

module.exports = { views: () => ({ win, stage, search }), state: () => ({ playlist, settings, playback, mode, theater }) };
