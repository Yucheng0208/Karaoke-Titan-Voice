'use strict';
const {
  app, BrowserWindow, WebContentsView, MessageChannelMain, ipcMain, session, protocol, screen, shell, systemPreferences, Menu, utilityProcess,
} = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { isVideoId, parseVideoId, parseWebUrl, watchUrl, searchUrl, isYouTubeUrl, parseResults } = require('./youtube.js');
const { Playlist } = require('./playlist.js');
const updates = require('./update.js');
const { parsePlaylist, readPlaylist, pickVideo } = require('./playlists.js');
const { startRemote } = require('./remote.js');
const { LANGUAGES, pickLanguage, translate, textLanguage } = require('../i18n.js');
const { findLyrics, parseLrc, setPart, shareParts, writeLrc, anchorLine, languagesOf, versionsFor, inScript, timeText } = require('./lyrics.js');
const { STYLES } = require('../styles.js');
const { findSongs, isSong, songLyrics, songsFolder, pageUrl, songPage } = require('./library.js');
const { Game, songQuestions, noteQuestions, plain } = require('./game.js');
const { gameSongs, prepareSong } = require('./gamesongs.js');
const { catalog, choices } = require('./catalog.js');
const clockFormats = require('../clockface.js');
const { serveAd, serveFile, prepareFolder, readFolder, writeMarquee } = require('./folder.js');
const { EFFECTS } = require('../effects.js');
const { Aligner } = require('./align.js');
const { qrImage } = require('./qr.js');
const { PRESETS, isColor } = require('../theme.js');
require('../about.js');

const SRC = path.join(__dirname, '..');
const APPLAUSE_MS = 6000;
const ENLARGED_MS = 10000;
const DEFAULTS = {
  vocalRemoval: 1, channel: 'stereo', key: 0, tempo: 1, volume: 1, soundStyle: 'flat', ownBands: [0, 0, 0], bass: 0, mid: 0, treble: 0,
  micVolume: 1, micBass: 0, micTreble: 0, echo: 0.25, echoTime: 0.24, reverb: 0.35,
  input: '', output: '', language: 'auto', autoApplause: true, showLyrics: true, lyricsLanguage: 'auto',
  nextLine: true, lyricsLayout: 'sides', textSize: 1, quality: 'auto', enhance: true, showPitch: false,
  metronome: false, metronomeBpm: 100, metronomeBeats: 4, metronomeVolume: 0.6, autoUpdate: true, terms: 0, termsQuiet: 0, bye: 0, farewell: true, opening: true, evenSound: true, casual: true, clock: false, clockHours: '24', clockSeconds: false, clockWeekday: true, clockLunar: false, festivals: true, clockDate: 'short', clockPlace: 'right',
  accent: PRESETS[0][0], background: PRESETS[0][1],
  marqueeColor: '', marqueeInk: '', marqueeClear: 0, // colours of its own, or those of the theme
};
const RANGES = {
  vocalRemoval: [0, 1], key: [-12, 12], tempo: [0.5, 1.5], volume: [0, 1.5], bass: [-12, 12], mid: [-12, 12], treble: [-12, 12],
  micVolume: [0, 2], micBass: [-12, 12], micTreble: [-12, 12], echo: [0, 0.6], echoTime: [0.08, 0.6], reverb: [0, 1],
  textSize: [0.6, 1.6], marqueeClear: [0, 1], metronomeBpm: [40, 240], metronomeVolume: [0, 1],
};
const QUALITIES = { auto: 'auto', 4320: 'highres', 2160: 'hd2160', 1440: 'hd1440', 1080: 'hd1080', 720: 'hd720', 480: 'large', 360: 'medium' };

// Serves the audio worklet to web pages, whose CSP would otherwise block it.
protocol.registerSchemesAsPrivileged([{
  scheme: 'ktv',
  privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, bypassCSP: true, stream: true },
}]);

let win, stage, spare, playlist, settings, ai, remote;
let aiReady = false;
const PANELS = ['songs', 'sound', 'lyrics', 'settings', 'about', 'scan', 'effects'];
let panel = null;     // null or one of PANELS
let showQueue = false;
let theater = false;
let controls = true;     // false while full screen hides everything but the video
let pointer = { x: 0, y: 0 };
let pressing = null;     // the app itself is pressing here: an ad's skip button
let touched = 0;         // when the mouse or keyboard was last used
let queueWasOpen = false; // restored on leaving full screen
let slot = { x: 0, y: 0, width: 0, height: 0 };
let playback = {};
let notice = '';
let skipping = null; // about to leave a song that cannot be played
let enlargedUntil = 0; // when the large QR code goes away
let results = null;   // { query, songs, busy, error }
let applause = null;  // { title } while the room claps between songs
let applauseTimer = null;
let saveTimer = null;
let qr = null;        // { url, image }
let lyrics = null;    // { uid, text, lines, offset } for the current song
let heardAt = 0;      // when the time in `playback` was right
let ownLyrics = {};   // song id or url -> { text, offset } entered or adjusted by the user

let game = null;          // the guessing game, a mode of its own
let gameSong = null;      // what it plays: { uid, id or file, start }
let gameBusy = false;
let clockText = '';        // the time of day as the interface writes it, for the song's page
let leaving = false;      // closing was confirmed, or needs no question
let closing = null;       // on the screen: { asked } whether to close, then { bye }, which goodbye
const BYES = 6;
let terms = 'ask';        // the notice is on the screen: to be accepted, at every start, or only to be 'read'
let wheel = null;         // the wheel of fortune is on the screen: { paused, next }, what to go on with
let lastNote = 0;         // of the party's piano
const onStage = () => gameSong || playlist.current;
let arriving = null;      // a request that loads behind the casual music: { song, since }

let folder = { warmup: [], ads: [], marquee: '' };
let adTurn = 0;           // so that each song starts with the next ad

const folderPath = () => path.join(app.getPath('videos'), 'KTV');
const storePath = () => path.join(app.getPath('userData'), 'ktv.json');
const language = () => (settings.language === 'auto' ? pickLanguage(app.getPreferredSystemLanguages()) : settings.language);
const t = (key, values) => translate(language(), key, values);

function load() {
  let data = {};
  try { data = JSON.parse(fs.readFileSync(storePath(), 'utf8')); } catch { /* first run */ }
  playlist = new Playlist(data.queue);
  settings = { ...DEFAULTS };
  // Before 0.7.1 the centre was the default, and was saved without being chosen.
  if (!data.version && data.settings) delete data.settings.lyricsLayout;
  applySettings(data.settings || {});
  if (settings.terms === about.version && settings.termsQuiet === about.version) terms = null;
  try { prepareFolder(folderPath(), String(data.settings?.marquee || '')); } catch (e) { console.error('Could not create the folder:', e.message); }
  folder = readFolder(folderPath());
  settings.key = 0;
  settings.tempo = 1;
  settings.metronome = false; // nobody expects clicks at the next start
  if (data.lyrics && typeof data.lyrics === 'object') ownLyrics = data.lyrics;
}

function refreshFolder() {
  const now = readFolder(folderPath());
  if (JSON.stringify(now) === JSON.stringify(folder)) return;
  folder = now;
  sendStageSettings();
  publish();
}

function save() {
  clearTimeout(saveTimer);
  saveTimer = null;
  try {
    fs.writeFileSync(storePath(), JSON.stringify({ version: 1, queue: playlist.save(), settings, lyrics: ownLyrics }));
  } catch (e) { console.error('Could not save state:', e.message); }
}

function applySettings(patch) {
  // A style sets the bands. Turning one of them by hand makes it the user's own, which is
  // kept to come back to, or trims the automatic one.
  const bands = ['bass', 'mid', 'treble'], style = (patch.soundStyle === 'own' || Object.hasOwn(STYLES, patch.soundStyle)) && patch.soundStyle;
  if (Array.isArray(patch.ownBands) && patch.ownBands.length === 3 && patch.ownBands.every((x) => Math.abs(x) <= 12)) settings.ownBands = patch.ownBands;
  if (style) { settings.soundStyle = style; bands.forEach((band, i) => { settings[band] = (STYLES[style] || settings.ownBands)[i]; }); }
  const byHand = !style && settings.soundStyle !== 'auto' && bands.some((band) => Number.isFinite(patch[band]));
  for (const [name, [min, max]] of Object.entries(RANGES)) {
    if (Number.isFinite(patch[name])) settings[name] = Math.min(max, Math.max(min, patch[name]));
  }
  if (byHand) { settings.soundStyle = 'own'; settings.ownBands = bands.map((band) => settings[band]); }
  if (patch.bye >= 0 && patch.bye < BYES) settings.bye = Math.floor(patch.bye);
  for (const name of ['terms', 'termsQuiet']) if (Number.isInteger(patch[name])) settings[name] = patch[name];
  if (['stereo', 'left', 'right'].includes(patch.channel)) settings.channel = patch.channel;
  for (const name of ['autoApplause', 'farewell', 'opening', 'evenSound', 'casual', 'clock', 'clockSeconds', 'clockWeekday', 'clockLunar', 'festivals', 'showLyrics', 'nextLine', 'enhance', 'showPitch', 'metronome', 'autoUpdate']) if (typeof patch[name] === 'boolean') settings[name] = patch[name];
  if (['1', '2', '3', '4', '6'].includes(String(patch.metronomeBeats))) settings.metronomeBeats = Number(patch.metronomeBeats);
  if (clockFormats.HOURS.includes(patch.clockHours)) settings.clockHours = patch.clockHours;
  if (clockFormats.PLACES.includes(patch.clockPlace)) settings.clockPlace = patch.clockPlace;
  if (clockFormats.DATES.includes(patch.clockDate)) settings.clockDate = patch.clockDate;
  if (['center', 'sides'].includes(patch.lyricsLayout)) settings.lyricsLayout = patch.lyricsLayout;
  if (patch.lyricsLanguage === 'auto' || patch.lyricsLanguage === 'latin' || Object.hasOwn(LANGUAGES, patch.lyricsLanguage)) settings.lyricsLanguage = patch.lyricsLanguage;
  if (Object.hasOwn(QUALITIES, patch.quality)) settings.quality = String(patch.quality);
  if (patch.language === 'auto' || Object.hasOwn(LANGUAGES, patch.language)) settings.language = patch.language;
  for (const name of ['accent', 'background', 'marqueeColor', 'marqueeInk']) if (isColor(patch[name]) || (patch[name] === '' && name.startsWith('marquee'))) settings[name] = patch[name];
  for (const name of ['input', 'output']) if (typeof patch[name] === 'string') settings[name] = patch[name].slice(0, 300);
}

function publish() {
  if (!win || win.isDestroyed()) return;
  win.webContents.send('state', {
    current: playlist.current, arriving: arriving?.song.title, queue: playlist.queue, playback, panel, showQueue, theater, controls, notice, results, applause, qr,
    lyrics: lyrics && { lines: lyrics.lines.map(({ text, row, part, time }) => ({ text, row, part, time })), text: lyrics.text, offset: lyrics.offset, fixes: lyrics.fixes?.length || 0, busy: lyrics.busy,
      languages: languagesOf(lyrics.versions), versions: lyrics.versions.map(({ name, artist, duration, source }) => ({ name, artist, duration, source })), version: lyrics.version, tracks: lyrics.tracks, track: lyrics.track },
    language: language(),
    lockedPhones: remote?.locked() || [],
    game: game && { ...game.view('host'), choices, busy: gameBusy, names: game.ranking().filter((p) => !p.host).map((p) => p.name) },
    wheel: Boolean(wheel), terms, closing, clockText, update, settings, folder: { ...folder, path: folderPath() },
  });
  if (!saveTimer) saveTimer = setTimeout(save, 500);
}

// The interface reserves a slot; the stage view sits exactly on top of it.
function layout() {
  if (!win || win.isDestroyed()) return;
  stage.setBounds(slot);
  spare?.setBounds(slot);
  stage.setVisible(Boolean(playlist.current) && !applause && !wheel && !terms && !closing);
}

// The next song, while it loads behind the casual music: silent, and as it will be sung.
function sendSpareSettings() {
  if (!arriving || !spare) return;
  const { song } = arriving;
  spare.webContents.send('stage:command', 'settings', { ...settings, key: 0, tempo: 1, silent: true, uid: song.uid, captions: false, lyrics: null, titleLanguage: textLanguage(song.title || ''), clockText: '',
    text: { preparing: '', comingUp: '', title: '', scan: '', scanHere: '', scanInvite: '' }, ads: [], adTurn, qr: null, pin: null, hideCursor: true });
}

function sendStageSettings() {
  stage.webContents.send('stage:command', 'settings', {
    ...settings, ...(playlist.current?.casual && !playlist.current.touched && { vocalRemoval: 0, channel: 'stereo' }), ...(gameSong && { vocalRemoval: 0, key: 0, tempo: 1, channel: 'stereo' }), uid: onStage()?.uid, captions: !gameSong && settings.showLyrics && Boolean(lyrics?.track), lyrics: !gameSong && settings.showLyrics && lyrics ? { lines: lyrics.lines, offset: lyrics.offset, language: textLanguage(lyrics.text) || language() } : null,
    titleLanguage: textLanguage(playlist.current?.title || ''), clockText,
    text: { preparing: t('preparing'), comingUp: !gameSong && playlist.current?.title ? t('comingUp') : '', title: playlist.current?.title || '', scan: t('scan'), scanHere: t('scanHere'), scanInvite: t('scanInvite') }, ads: folder.ads.map((f) => `ktv://app/ads/${encodeURIComponent(f)}`), adTurn, qr: qr?.image, pin: qr?.pin, hideCursor: !controls,
  });
}

const songKey = (song) => song.id || song.file || song.url || song.title;

// What the singer wants to read, for lyrics that come in several languages.
const lyricsLanguage = () => settings.lyricsLanguage;
// Chinese in the script that was asked for, or else the one the app speaks.
const scriptOf = (code) => (code === 'zh-HK' ? 'zh-TW' : code);
const readable = (text) => inScript(text, scriptOf(lyricsLanguage() === 'auto' ? language() : lyricsLanguage()));

function setLyrics(song, text, { offset = 0, slack = 0, ...rest } = {}) {
  const lines = parseLrc(text);
  // An offset the user chose is final; otherwise it is worked out while listening.
  const auto = !Number.isFinite(ownLyrics[songKey(song)]?.offset);
  const aligner = auto && lines.length ? new Aligner(lines, slack, !/伴奏|karaoke|instrumental|カラオケ|노래방/i.test(song.title)) : null;
  const heard = lyrics?.heard || [];
  if (aligner) {
    for (const h of heard) aligner.hear(...h);
    offset = aligner.offset(offset);
  }
  lyrics = { versions: [], tracks: [], ...lyrics, busy: false, version: null, track: null, ...rest, uid: song.uid, text, offset, lines, aligner, heard };
  setCaptions();
  sendStageSettings();
  publish();
}

// Shows what the user chose for this song, or else the best that was found.
function chooseLyrics(song) {
  const own = ownLyrics[songKey(song)], { versions, tracks, beside } = lyrics;
  const offset = own?.offset || 0;
  const use = (v) => setLyrics(song, readable(shareParts(v.text, versions)), { offset, slack: v.duration ? playback.duration - v.duration : 0, version: versions.indexOf(v) });
  if (own?.text) {
    const chosen = versions.find((v) => v.text === own.text);
    if (chosen) return use(chosen);
    if (!parseLrc(own.text).length) own.text = timeText(own.text, versions) || own.text;
    return setLyrics(song, readable(own.text), { offset });
  }
  const track = own?.track && tracks.find((c) => c.id === own.track);
  if (track) return setLyrics(song, '', { track: track.id });
  if (beside) return setLyrics(song, readable(beside), { offset });
  const wanted = versionsFor(versions, lyricsLanguage(), song.title)[0] || versionsFor(versions, 'auto', song.title)[0];
  if (wanted) return use(wanted);
  // Captions that a person wrote; those that YouTube guesses are only used when chosen.
  const written = tracks.filter((c) => !c.guessed);
  const like = (code) => written.find((c) => c.code.split('-')[0] === String(code).split('-')[0]);
  return setLyrics(song, '', { track: (like(lyricsLanguage()) || like(textLanguage(song.title)) || like(language()) || written[0])?.id || null });
}

// Runs once the song's real title and length are known.
async function loadLyrics(song, duration) {
  const beside = song.file && songLyrics(folderPath(), song.file);
  setLyrics(song, '', { busy: true, beside });
  const mine = lyrics;
  if (ownLyrics[songKey(song)]?.text || beside) chooseLyrics(song); // no need to wait for these
  const [versions, tracks] = await Promise.all([
    findLyrics(song.title, song.channel, duration, (...a) => session.defaultSession.fetch(...a), song.id),
    captionTracks(song),
  ]);
  if (playlist.current !== song || lyrics?.uid !== mine.uid) return;
  Object.assign(lyrics, { versions, tracks });
  chooseLyrics(song);
}

// The captions that a YouTube video comes with.
async function captionTracks(song) {
  if (!song.id) return [];
  try {
    const list = await stage.webContents.executeJavaScript(`(document.getElementById('movie_player')?.getPlayerResponse?.()?.captions?.playerCaptionsTracklistRenderer?.captionTracks || [])
      .map((c) => ({ code: String(c.languageCode), name: String(c.name?.simpleText || c.name?.runs?.[0]?.text || c.languageCode), guessed: c.kind === 'asr' }))`);
    return (Array.isArray(list) ? list : []).slice(0, 60).map((c) => ({ ...c, id: `${c.code}${c.guessed ? '.guessed' : ''}` }));
  } catch { return []; }
}

// Turns YouTube's own captions on, in the chosen language, or off.
function setCaptions() {
  if (!playlist.current?.id) return;
  const track = settings.showLyrics && !gameSong && lyrics?.tracks.find((c) => c.id === lyrics.track);
  const wanted = track ? JSON.stringify({ languageCode: track.code, ...(track.guessed && { kind: 'asr' }) }) : '';
  stage.webContents.executeJavaScript(`{
    const p = document.getElementById('movie_player');
    if (${Boolean(track)}) { p?.loadModule?.('captions'); p?.setOption?.('captions', 'track', ${wanted || null}); }
    else { p?.setOption?.('captions', 'track', {}); p?.unloadModule?.('captions'); }
  } 0`).catch(() => {});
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

function showOnStage(song, view = stage) {
  const url = !song || Number.isFinite(song.find) ? 'about:blank' : song.url || (song.file ? pageUrl(song.file) : watchUrl(song.id));
  view.webContents.loadURL(url).catch(() => { /* did-fail-load reports it */ });
}

// Music picked by the app itself when nobody asks for any: it gives way at once.
const waiting = () => (!playlist.current || playlist.current.casual) && !applause && !game;

// A request loads behind the casual music, which plays on until the song can be heard.
function bringIn() {
  const song = playlist.queue[0];
  if (!song || !playlist.current?.casual || applause || game || wheel || closing || terms) return leaveOut();
  if (arriving?.song === song) { if (Date.now() - arriving.since > 30000) playNext(); return; }
  if (!arriving && !(playback.time > 0 && !playback.paused)) { playNext(); return; } // nothing to listen to meanwhile
  arriving = { song, since: Date.now() };
  if (!spare) { spare = makeStage(); win.contentView.addChildView(spare, 0); } // beneath the other one
  spare.webContents.setAudioMuted(true);
  layout();
  showOnStage(song, spare);
  win.webContents.send('announce', t('loadingSong', { title: song.title }));
  if (Number.isFinite(song.find)) {
    findVideo(song).then((found) => {
      if (arriving?.song !== song) return;
      if (found) showOnStage(song, spare); else playNext(); // which says so
    });
  }
  publish();
}

function leaveOut() {
  if (!arriving) return;
  arriving = null;
  showOnStage(null, spare);
  publish();
}

// The view with the loaded song comes to the front; the other one waits for the next time.
function takeOver() {
  arriving = null;
  [stage, spare] = [spare, stage];
  win.contentView.addChildView(spare, 0);
  win.contentView.addChildView(stage);
  showOnStage(null, spare);
  stage.webContents.setAudioMuted(false);
  sendStageSettings();
  connectAi();
}

const CASUAL_AFTER = 3 * 60000; // without a request
let quietSince = Date.now();
let casualTitles = []; // played lately

// With a picture, like any other song: the user's own videos, and music videos. Files with
// sound alone only when nothing can be found online.
function playCasual(offline = false) {
  const own = findSongs(folderPath(), '').filter(({ file }) => offline || /\.(mp4|m4v|mov|webm)$/i.test(file)).map(({ file, title }) => ({ file, title }));
  const spoken = language(), known = { 'zh-TW': ['zh', 'nan'], 'zh-HK': ['yue', 'zh'], 'zh-CN': ['zh'], ja: ['ja'], ko: ['ko'] }[spoken] || ['en'];
  const famous = known.flatMap((l) => catalog(l)).map(({ title, singer }) => ({ find: 0, title, channel: singer }));
  const pool = (own.length && (offline || Math.random() < 0.5) ? own : famous);
  const fresh = pool.filter((s) => !casualTitles.includes(s.title)), from = fresh.length ? fresh : pool;
  const song = from[Math.floor(Math.random() * from.length)];
  casualTitles = [...casualTitles, song.title].slice(-40);
  playlist.add({ ...song, list: true }).casual = true;
  playNext();
}

// Every few seconds: has nobody asked for a song for a while?
function lookForQuiet() {
  const busy = !settings.casual || terms || closing || game || wheel || applause || playlist.current || playlist.queue.length;
  if (busy) quietSince = Date.now();
  else if (Date.now() - quietSince >= (Number(process.env.KTV_TEST_QUIET) || CASUAL_AFTER)) playCasual();
}

function playNext() {
  clearTimeout(applauseTimer);
  // One after another, until somebody asks for a song.
  if (playlist.current?.casual && !playlist.queue.length && settings.casual && !wheel && !game && !closing) {
    playlist.current = null;
    return playCasual();
  }
  applause = null;
  if (wheel) { wheel.next = true; playlist.current = null; layout(); return publish(); } // once it is closed
  const song = playlist.next();
  playback = {};
  adTurn++;
  lyrics = null;
  notice = '';
  settings.key = 0;
  settings.tempo = 1;
  if (song && arriving?.song === song && !Number.isFinite(song.find)) takeOver();
  else { leaveOut(); showOnStage(song); }
  layout();
  publish();
  if (Number.isFinite(song?.find)) playWhenFound(song);
}

async function playWhenFound(song) {
  notice = 'finding';
  publish();
  const found = await findVideo(song);
  if (playlist.current !== song) return;
  if (found) { notice = ''; showOnStage(song); publish(); return; }
  if (found === false && song.casual && findSongs(folderPath(), '').length) { playlist.current = null; return playCasual(true); }
  notice = 'notFound';
  publish();
  if (found === null) setTimeout(() => { if (playlist.current === song) playNext(); }, 3000); // but wait when offline
}

function finishSong() {
  if (!settings.autoApplause || playlist.current.casual) return playNext();
  applause = { title: playlist.current.title };
  stage.webContents.loadURL('about:blank').catch(() => {});
  playlist.current = null;
  applauseTimer = setTimeout(playNext, APPLAUSE_MS);
  layout();
  publish();
}

function addSong(song, first = false) {
  const added = playlist.add(song);
  if (first) playlist.bump(added.uid);
  if (added.id && !song.title) lookUpTitle(added);
  if (song.by) win?.webContents.send('announce', t('requested', { name: added.by, title: added.title }));
  if (waiting()) begin();
  publish();
}

const begin = () => { if (playlist.current?.casual) bringIn(); else playNext(); };

const youtubeSession = () => session.fromPartition('persist:youtube');

async function lookUpTitle(song) {
  try {
    const res = await youtubeSession().fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watchUrl(song.id))}`);
    if (res.ok) { playlist.rename(song.uid, (await res.json()).title); publish(); }
  } catch { /* the id stays as the title until the song plays */ }
}

// The user's own songs first, then official videos, then the rest.
async function searchSongs(query) {
  const own = findSongs(folderPath(), query);
  if (!query.trim()) return { songs: own, error: false };
  try {
    const res = await youtubeSession().fetch(searchUrl(query), { headers: { 'accept-language': `${language()},en;q=0.5` } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return { songs: [...own, ...parseResults(await res.text(), query)], error: false };
  } catch (e) {
    console.error('Search failed:', e.message);
    return { songs: own, error: !own.length };
  }
}

// --- New versions ---

const computer = { platform: process.platform, arch: process.arch, appImage: process.env.APPIMAGE };
// { phase, current, version, progress }; null where the app cannot replace itself.
let update = app.isPackaged || process.env.KTV_TEST_UPDATE ? { phase: 'idle', current: require('../../package.json').version, progress: 0 } : null;
let installer = null; // what to download, then { file } to start
const setUpdate = (patch) => { update = { ...update, ...patch }; publish(); };

// `quiet`: nobody asked, so nothing is said when it does not work.
async function checkUpdate(quiet = false) {
  if (!update || !['idle', 'latest', 'failed', 'drag'].includes(update.phase)) return;
  const before = update.phase;
  if (!quiet) setUpdate({ phase: 'checking' });
  try {
    const found = await updates.findUpdate((...a) => session.defaultSession.fetch(...a), update.current, computer);
    installer = found;
    setUpdate(found ? { phase: 'available', version: found.version } : { phase: 'latest' });
    if (found && quiet) await fetchUpdate(true); // ready when wanted; installing closes the app, so that is never done unasked
  } catch (e) {
    console.error('Could not look for a new version:', e.message);
    setUpdate({ phase: quiet ? before : 'failed' });
  }
}

async function fetchUpdate(quiet = false) {
  if (update?.phase !== 'available') return;
  setUpdate({ phase: 'downloading', progress: 0 });
  try {
    let shown = 0;
    installer.file = await updates.download((...a) => session.defaultSession.fetch(...a), installer, path.join(app.getPath('temp'), 'ktv-update'), (progress) => {
      if (progress - shown >= 0.01) setUpdate({ progress: shown = progress });
    });
    setUpdate({ phase: 'ready', progress: 1 });
    if (!quiet && !playlist.current && !applause && !game && !wheel) await installUpdate(); // never in the middle of a song
  } catch (e) {
    console.error('Could not download the new version:', e.message);
    setUpdate({ phase: quiet ? 'available' : 'failed' });
  }
}

async function installUpdate() {
  try {
    save();
    await updates.install(installer.file, computer, { app, shell });
    if (process.platform === 'darwin') setUpdate({ phase: 'drag' }); // the open window shows where to
    setTimeout(() => { leaving = true; app.quit(); }, process.platform === 'darwin' ? 6000 : 500);
  } catch (e) {
    console.error('Could not start the installer:', e.message);
    setUpdate({ phase: 'failed' });
  }
}

// --- Playlists from other places ---

const MAX_QUEUE = 500;

// Puts a whole playlist at the end of the queue.
async function importPlaylist(from, by = '') {
  const { title, songs } = await readPlaylist(from, (url, options) => (from.site === 'youtube' ? youtubeSession() : session.defaultSession).fetch(url, options));
  const room = Math.max(0, MAX_QUEUE - playlist.queue.length);
  const uids = songs.slice(0, room).map((s) => playlist.add({ ...(s.id ? { id: s.id } : { find: Math.round(s.seconds) || 0 }), title: s.title, channel: s.channel, by, list: true }).uid);
  if (uids.length && by) win?.webContents.send('announce', t('requested', { name: by, title: `${title} (${uids.length})` }));
  if (waiting()) begin();
  prepareNext();
  publish();
  return { title, count: uids.length, uids };
}

// Finds the video of a song that is only known by name. True when it was found,
// null when there is none, false when the search did not work.
const searching = new Map();
function findVideo(song) {
  if (!searching.has(song)) {
    searching.set(song, (async () => {
      const { songs, error } = await searchSongs(`${song.channel || ''} ${song.title}`.trim());
      const best = pickVideo({ ...song, seconds: song.find }, songs);
      if (!best) return error ? false : null;
      Object.assign(song, best.file ? { file: best.file } : { id: best.id });
      delete song.find;
      publish();
      return true;
    })().finally(() => setTimeout(() => searching.delete(song), 20000)));
  }
  return searching.get(song);
}

// The next songs are looked up early, so that nobody waits for them.
function prepareNext() {
  if (!game) for (const song of playlist.queue.slice(0, 3)) if (Number.isFinite(song.find)) findVideo(song);
}

// --- The guessing games: a mode apart from singing. The queue waits meanwhile. ---

const gameTools = () => ({ dir: folderPath(), search: searchSongs, fetch: (...a) => session.defaultSession.fetch(...a) });
let recentSongs = []; // titles that were asked, so that the next games bring others
const gameHost = {
  prepare: (question) => (question.notes ? Promise.resolve({}) : prepareSong(question.song, gameTools(), question.both)),
  play(question) {
    if (question.notes) {
      setTimeout(() => {
        if (game?.question !== question) return;
        win?.webContents.send('game-notes', question.notes);
        game.heard();
      }, 1500);
      return;
    }
    recentSongs = [...recentSongs, plain(question.song.title)].slice(-100);
    gameSong = { uid: `game-${game.turn}-${game.round}`, ...question.play, start: question.start };
    playback = {};
    showOnStage(gameSong);
  },
  stop() {
    if (gameSong) showOnStage(null);
    gameSong = null;
  },
  changed() {
    if (game?.phase === 'end' && playback.gameOver !== game.turn) { playback = { gameOver: game.turn }; commands.effect('cheer'); }
    publish();
  },
};

function enterGame() {
  clearTimeout(applauseTimer);
  applause = null;
  if (playlist.current) playlist.queue.unshift(playlist.current); // it comes first again afterwards
  playlist.current = null;
  lyrics = null;
  playback = {};
  panel = null;
  showOnStage(null);
  game = new Game(gameHost);
  layout();
}

function enterWheel() {
  wheel = { paused: playback.paused === false, next: Boolean(applause) };
  clearTimeout(applauseTimer);
  applause = null;
  panel = null;
  if (wheel.paused) stageCommand('toggle');
  layout();
}

function leaveWheel() {
  const { paused, next } = wheel;
  wheel = null;
  layout();
  if (playlist.current) { if (paused && playback.paused !== false) stageCommand('toggle'); } else if (next) playNext();
}

function leaveGame() {
  game?.stop();
  game = null;
  playback = {};
}

const MAX_ROUNDS = 50;
let gameChoice = null;
async function startGame(pick) {
  if (!game || gameBusy) return;
  const rounds = Number.isInteger(pick?.rounds) ? Math.min(MAX_ROUNDS, Math.max(1, pick.rounds)) : 5, mine = game;
  gameChoice = pick;
  if (pick?.kind === 'note') return mine.start('note', noteQuestions(pick.tune === true, rounds), rounds);
  gameBusy = true;
  mine.error = '';
  publish();
  const songs = await gameSongs(pick || {}, gameTools()).catch(() => []);
  gameBusy = false;
  if (game !== mine) return undefined;
  const extra = pick?.singer || pick?.language === 'own' ? [] : catalog(pick?.language);
  const both = pick?.kind === 'lyrics';
  const questions = songQuestions(songs, { rounds, extra, recent: recentSongs }).map((q) => ({ ...q, both }));
  if (questions.length) return mine.start(both ? 'lyrics' : 'song', questions, rounds);
  mine.stop();
  mine.error = 'gameFew';
  return publish();
}

// The song's page reports where it is: jump to the clip, then the clock starts once it is heard.
function gameStatus(s) {
  const { id } = gameSong;
  if (s.uid !== gameSong.uid || (id && s.pageId !== id)) return;
  if (s.failed || s.ended || (id && s.id !== id)) return game.failed();
  if (s.ad || !s.duration || s.effects === 'loading') return;
  if (!gameSong.sought) {
    const { start } = gameSong;
    gameSong.from = start !== null && start < s.duration - 25 ? Math.max(0, start - 0.3) : s.duration * 0.35;
    gameSong.sought = true;
    stageCommand('seek', gameSong.from);
  } else if (!s.paused && s.time > gameSong.from && s.time < gameSong.from + 15) game.heard();
}

// These belong to singing, or would give away or disturb a question.
const NOT_IN_GAME = ['submit', 'panel', 'queue', 'jump', 'next', 'toggle', 'replay', 'seek', 'captions', 'lyrics'];

const held = (name) => (game || wheel) && NOT_IN_GAME.includes(name);
const stageCommand = (name, value) => stage.webContents.send('stage:command', name, value);

// Nothing else works until the terms are accepted, on phones either.
const agreed = () => terms !== 'ask';
const commands = {
  agree() { settings.terms = about.version; terms = null; layout(); },
  terms() { terms = terms ? null : 'read'; layout(); },
  // For testing: no notice at the next starts, or again one.
  termsQuiet() {
    if (!terms || settings.terms !== about.version) return;
    settings.termsQuiet = settings.termsQuiet === about.version ? 0 : about.version;
    terms = null;
    layout();
  },
  closeNo() { closing = null; layout(); },
  closeYes() {
    if (!settings.farewell) { leaving = true; app.quit(); return; }
    settings.bye = (settings.bye + 1 + Math.floor(Math.random() * (BYES - 1))) % BYES; // never the same twice in a row
    closing = { bye: settings.bye };
    if (playback.paused === false) stageCommand('toggle');
    layout();
    setTimeout(() => { leaving = true; app.quit(); }, 4200);
  },
  decline() { if (process.versions.electron) { leaving = true; app.quit(); } },
  async submit(text) {
    text = String(text || '').trim();
    const list = parsePlaylist(text);
    if (list) {
      panel = 'songs';
      const mine = results = { query: text, songs: [], busy: true, importing: true };
      publish();
      let imported = null;
      try { imported = await importPlaylist(list); } catch (e) {
        console.error('Could not read the playlist:', e.message);
        const one = parseVideoId(text); // one video, watched from a list that is private
        if (one) { if (results === mine) results = null; return addSong({ id: one }); }
      }
      if (results === mine) { results = { query: text, songs: [], imported, importFailed: !imported }; showQueue ||= Boolean(imported); publish(); }
      return;
    }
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
  add(song) {
    const from = isVideoId(song?.id) ? { id: song.id } : isSong(folderPath(), song?.file) ? { file: song.file } : null;
    if (from) addSong({ ...from, title: song.title, channel: song.channel }, song.first === true);
  },
  // Takes the songs of an imported playlist out again, unless they were sung.
  undoImport() {
    const uids = new Set(results?.imported?.uids);
    playlist.queue = playlist.queue.filter((s) => !uids.has(s.uid));
    results = null;
  },
  checkUpdate() { checkUpdate(); },
  update() { return update?.phase === 'ready' ? installUpdate() : fetchUpdate(); },
  game() { if (wheel) leaveWheel(); if (game) leaveGame(); else enterGame(); },
  wheel() { if (wheel) leaveWheel(); else if (!game) enterWheel(); },
  gameStart(pick) { startGame(pick); },
  gameAgain() { startGame(gameChoice); },
  gameAct(act) { gameAct('host', act); },
  unlock(address) { remote?.unlock(address); },
  letIn(address) { remote?.letIn(address); },
  move(patch) { playlist.move(patch?.uid, patch?.to); },
  panel(name) { panel = PANELS.includes(name) && name !== panel ? name : null; },
  queue() { showQueue = !showQueue; },
  settings(patch) {
    applySettings(patch || {});
    // Somebody sings along after all: then the chosen vocals count.
    if (playlist.current?.casual && ('vocalRemoval' in (patch || {}) || 'channel' in (patch || {}))) playlist.current.touched = true;
    if (patch?.quality) setQuality();
    const song = playlist.current;
    if (song && lyrics && 'lyricsLanguage' in (patch || {})) {
      // A choice made for this song alone gives way, but not words that the user typed.
      const own = ownLyrics[songKey(song)];
      if (own && (own.track || lyrics.versions.some((v) => v.text === own.text))) delete ownLyrics[songKey(song)];
      chooseLyrics(song);
    }
    if (typeof patch?.showLyrics === 'boolean') setCaptions();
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
  captions() { commands.settings({ showLyrics: !settings.showLyrics }); },
  cheer() {
    win.webContents.send('cheer');
    stageCommand('cheer');
  },
  festival(name) { if (['newYear', 'lunarEve', 'lunarNewYear', 'midAutumn', 'christmas'].includes(name)) stageCommand('effect', name); }, // over casual music
  effect(name) {
    if (!Object.hasOwn(EFFECTS, name)) return;
    // The piano plays another note each time.
    const { notes } = EFFECTS[name], note = notes && (lastNote + 1 + Math.floor(Math.random() * (notes - 1))) % notes;
    if (notes) lastNote = note;
    win.webContents.send('effect', name, note);
    stageCommand('effect', notes ? [name, note] : name);
  },
  // The QR code in the middle of the screen for a few seconds; again to put it away.
  enlarge() {
    enlargedUntil = Date.now() < enlargedUntil ? 0 : Date.now() + ENLARGED_MS;
    const ms = Math.max(0, enlargedUntil - Date.now());
    win.webContents.send('enlarge', ms);
    stageCommand('enlarge', ms);
  },
  theater() { setTheater(!theater); },
  folder() {
    try { prepareFolder(folderPath()); } catch { /* shown as an empty folder */ }
    shell.openPath(folderPath());
  },
  lyrics(patch) {
    const song = playlist.current;
    if (!song || !lyrics) return;
    if (patch?.undo) {
      const before = lyrics.fixes?.pop();
      if (!before) return;
      ownLyrics[songKey(song)] = before.own;
      chooseLyrics(song);
      return;
    }
    // Corrections: a line starts now, or has other words.
    const { lines } = lyrics, fix = lines[patch?.now] || lines[patch?.edit?.line];
    if (fix) {
      (lyrics.fixes ||= []).push({ own: { ...ownLyrics[songKey(song)] } });
      lyrics.fixes = lyrics.fixes.slice(-100);
      if (patch.edit) patch = { text: writeLrc(lines.map((l) => (l === fix ? { ...l, text: String(patch.edit.text).replace(/[\[\]<>\r\n]+/g, ' ').trim().slice(0, 300), words: undefined } : l))) };
      else {
        // The finger is a little later than the ear.
        const now = playback.time + (playback.paused ? 0 : ((Date.now() - heardAt) / 1000 - 0.2) * settings.tempo);
        const inPlace = lines.map((l) => ({ ...l, time: l.time + lyrics.offset, ...(l.words && { words: l.words.map(([t, at]) => [t + lyrics.offset, at]) }) }));
        (ownLyrics[songKey(song)] ||= {}).offset = 0;
        patch = { text: writeLrc(anchorLine(inPlace, lines.indexOf(fix), Math.max(0, now))) };
      }
    }
    if (patch?.mark) patch = { text: setPart(lyrics.text, patch.mark.row, patch.mark.part) };
    const own = ownLyrics[songKey(song)] ||= {};
    if (Number.isFinite(patch?.shift)) {
      own.offset = Math.round((lyrics.offset + patch.shift) * 10) / 10;
      Object.assign(lyrics, { offset: own.offset, aligner: null });
      sendStageSettings();
    }
    if (typeof patch?.text === 'string') {
      own.text = patch.text.trim() ? patch.text.slice(0, 40000) : '';
      delete own.track;
      chooseLyrics(song);
    }
    // Another version: the times that suited the last one mean nothing here.
    const version = lyrics.versions[patch?.version], track = lyrics.tracks.find((c) => c.id === patch?.track);
    if (version || track || patch?.version === 'auto') {
      delete ownLyrics[songKey(song)];
      if (version) ownLyrics[songKey(song)] = { text: version.text };
      if (track) ownLyrics[songKey(song)] = { track: track.id };
      chooseLyrics(song);
    }
  },
  // A see-through marquee runs over the song too, which lies on top of the interface.
  clockLine(text) { clockText = String(text).slice(0, 80); sendStageSettings(); publish(); },
  marqueeLine(line) { stageCommand('marquee', line); },
  marquee(text) {
    if (typeof text !== 'string') return;
    try { writeMarquee(folderPath(), text.slice(0, 20000)); } catch (e) { console.error('Could not save the messages:', e.message); }
    refreshFolder();
  },
};

function gameAct(id, act) {
  if (!game?.join(id)) return;
  if (act?.name === 'answer') game.answer(id, act.value);
  if (act?.name === 'help') game.help(id, act.value);
}

const PHONE_COMMANDS = ['next', 'replay', 'toggle', 'cheer', 'effect', 'jump', 'bump', 'move', 'remove'];
let micOffers = 0;
// Asks YouTube's player for the chosen quality; it may not offer that one.
let qualityFor = null; // the song it was last asked for
function setQuality() {
  if (!playlist.current?.id) return;
  const q = JSON.stringify(QUALITIES[settings.quality]);
  stage.webContents.executeJavaScript(`document.getElementById('movie_player')?.setPlaybackQualityRange?.(${q}, ${q}); 0`).catch(() => {});
}

const phoneApi = {
  onLock: () => publish(),
  state: () => ({
    current: playlist.current && { title: playlist.current.title },
    queue: playlist.queue.map(({ uid, id, title, by }) => ({ uid, id, title, by })),
    game: Boolean(game),
    paused: playback.paused !== false,
    theme: { accent: settings.accent, background: settings.background },
  }),
  search: searchSongs,
  // A phone playing along: joins, answers, and gets back what it may see.
  game({ player, name, act }) {
    if (!game || player === 'host' || !game.join(player, name)) return { phase: 'none' };
    gameAct(player, act);
    return game.view(player);
  },
  add({ id, file, title, channel, by, link, first }) {
    if (!agreed()) return false;
    const name = String(by || '').trim().slice(0, 30);
    const list = link && parsePlaylist(link);
    if (list) {
      return importPlaylist(list, name).then(({ title: from, count }) => ({ imported: { title: from, n: count } }), (e) => {
        console.error('Could not read the playlist:', e.message);
        const one = parseVideoId(link);
        if (!one) return false;
        addSong({ id: one, by: name });
        return true;
      });
    }
    const videoId = isVideoId(id) ? id : parseVideoId(link || '');
    const own = !videoId && isSong(folderPath(), file) && file;
    const url = !videoId && !own && link && parseWebUrl(link);
    if (!videoId && !own && !url) return false;
    if (playlist.queue.length >= MAX_QUEUE) return false;
    addSong({ ...(videoId ? { id: videoId } : own ? { file: own } : { url }), title: title && String(title).slice(0, 200), channel, by: name }, first === true);
    return true;
  },
  // A greeting that floats across the picture.
  say({ text, by }) {
    const clean = (s, length) => [...String(s || '').replace(/\s+/g, ' ').trim()].slice(0, length).join('');
    const words = clean(text, 40), name = clean(by, 30);
    if (!words) return false;
    const line = name ? `${name}: ${words}` : words;
    if (playlist.current && !applause) stageCommand('say', line);
    else win.webContents.send('say', line);
    return true;
  },
  // The interface answers a phone's WebRTC offer and plays its microphone.
  mic(offer) {
    return new Promise((resolve, reject) => {
      const id = ++micOffers;
      const answered = (e, answerId, sdp) => { if (e.sender === win?.webContents && answerId === id) finish(sdp); };
      const timer = setTimeout(() => finish(null), 8000);
      const finish = (sdp) => {
        clearTimeout(timer);
        ipcMain.off('ui:phone-mic', answered);
        if (sdp) resolve(sdp); else reject(new Error('No answer'));
      };
      ipcMain.on('ui:phone-mic', answered);
      win.webContents.send('phone-mic', id, offer);
    });
  },
  command(name, value) {
    if (!agreed() || !PHONE_COMMANDS.includes(name) || held(name)) return false;
    commands[name](value);
    publish();
    return true;
  },
};

async function refreshQr() {
  const urls = remote?.urls() || [];
  if (urls.join() === [qr?.url, qr?.other?.url].filter(Boolean).join()) return;
  const [first, other] = await Promise.all(urls.map(async (url) => ({ url, image: await qrImage(url) })));
  qr = first ? { ...first, other, pin: remote.pin } : null;
  sendStageSettings();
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
  if (!aiReady || !playlist.current) return; // the games play songs as they are
  const { port1, port2 } = new MessageChannelMain();
  ai.postMessage(null, [port1]);
  stage.webContents.postMessage('stage:ai', null, [port2]);
}

// The page with the song. There are two when a request loads behind the casual music.
function makeStage() {
  const view = new WebContentsView({
    webPreferences: {
      partition: 'persist:youtube', sandbox: true, contextIsolation: true, backgroundThrottling: false,
      preload: path.join(SRC, 'preload/stage.js'), autoplayPolicy: 'no-user-gesture-required',
    },
  });
  const song = () => (view === spare ? arriving?.song : onStage());
  // YouTube has keyboard shortcuts of its own, which nobody should press by accident.
  const playingYouTube = () => /^https:\/\/www\.youtube\.com\/watch/.test(view.webContents.getURL());
  view.setBackgroundColor('#000000');
  view.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  view.webContents.on('will-navigate', (e) => {
    const allowed = song()?.url ? e.url.startsWith('https://')
      : playingYouTube() ? parseVideoId(e.url) === song()?.id || /^https:\/\/consent\.youtube\.com\//.test(e.url) : isYouTubeUrl(e.url);
    if (!allowed) e.preventDefault();
  });
  view.webContents.on('did-fail-load', (_e, code, _text, _url, isMainFrame) => {
    if (!isMainFrame || code === -3) return; // -3: superseded by another load
    if (view === spare) { if (arriving) playNext(); return; }
    if (gameSong) { game.failed(); return; }
    notice = 'loadFailed';
    publish();
  });
  view.webContents.on('before-input-event', (e) => { if (playingYouTube()) e.preventDefault(); });
  // The picture is for watching: no press on it does anything, so that no ad is opened by accident.
  view.webContents.on('before-mouse-event', (e, m) => {
    if (!/^(mouseDown|mouseUp|mouseWheel|contextMenu)$/.test(m.type)) return;
    if (pressing && Date.now() < pressing.until && m.x === pressing.x && m.y === pressing.y) return;
    if (playingYouTube() || view.webContents.getURL().startsWith('ktv:') || playback.time > 0) e.preventDefault();
  });
  view.webContents.on('focus', () => { if (playingYouTube()) win.webContents.focus(); });
  view.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'Escape' && theater) { e.preventDefault(); setTheater(false); }
    touched = Date.now();
  });
  return view;
}

function createWindow() {
  win = new BrowserWindow({
    width: 1360, height: 860, minWidth: 1080, minHeight: 680,
    title: t('appName'), backgroundColor: settings.background,
    autoHideMenuBar: true, icon: path.join(SRC, 'ui/logo.png'),
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    webPreferences: { preload: path.join(SRC, 'preload/ui.js'), sandbox: true, contextIsolation: true, backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' },
  });
  stage = makeStage();
  win.contentView.addChildView(stage);

  // Nobody should end the evening by a slip of the hand.
  win.on('close', (e) => {
    if (leaving) return;
    e.preventDefault();
    // Pressed again while the question stands, in case nobody can answer it.
    if (closing?.asked && Date.now() - closing.asked > 1500) { leaving = true; app.quit(); return; }
    if (closing) return;
    closing = { asked: Date.now() };
    win.show();
    layout();
    publish();
  });
  win.on('query-session-end', () => { leaving = true; }); // Windows is shutting down
  win.on('page-title-updated', (e) => e.preventDefault());
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'Escape' && theater) { e.preventDefault(); setTheater(false); }
    touched = Date.now();
  });
  win.on('leave-full-screen', () => { if (theater) setTheater(false); });
  const watching = setInterval(updateControls, 150);
  win.on('closed', () => { clearInterval(watching); stage.webContents.close(); spare?.webContents.close(); win = null; });
  layout();
  win.loadFile(path.join(SRC, 'ui/index.html'));
}

function setUpSessions() {
  const yt = youtubeSession();
  // Shared with stage.js, which cannot load files itself.
  for (const file of ['party.js', 'styles.js', 'roll.js', 'preload/sharpen.js']) yt.registerPreloadScript({ type: 'frame', filePath: path.join(SRC, file) });
  yt.protocol.handle('ktv', (req) => {
    const { pathname } = new URL(req.url);
    if (pathname.startsWith('/ads/')) return serveAd(folderPath(), decodeURIComponent(pathname.slice(5)), req.headers.get('range'));
    const name = decodeURIComponent(pathname.split('/').slice(2).join('/'));
    if (/^\/(play|songs)\//.test(pathname)) {
      if (!isSong(folderPath(), name)) return new Response(null, { status: 404 });
      if (pathname.startsWith('/songs/')) return serveFile(path.join(songsFolder(folderPath()), name), req.headers.get('range'));
      return new Response(songPage(name), { headers: { 'content-type': 'text/html; charset=utf-8' } });
    }
    if (pathname !== '/ktv-processor.js') return new Response(null, { status: 404 });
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
  if (e.sender !== win?.webContents || !Object.hasOwn(commands, name) || (!agreed() && !['agree', 'decline', 'termsQuiet', 'closeYes', 'closeNo'].includes(name)) || held(name)) return;
  commands[name](value);
  publish();
});

const fromStage = (e) => e.sender === stage?.webContents && win && onStage();
const fromSpare = (e) => arriving && win && e.sender === spare?.webContents;
ipcMain.on('stage:ready', (e) => {
  if (fromSpare(e)) return sendSpareSettings();
  if (!fromStage(e)) return;
  sendStageSettings();
  connectAi();
});
// Captions written on the video's page, in the script that is read here.
ipcMain.on('stage:caption', (e, text) => {
  if (!fromStage(e) || typeof text !== 'string' || text.length > 1000) return;
  const shown = readable(text);
  if (shown !== text) stageCommand('caption', { text, shown });
});
ipcMain.on('stage:ahead', (e, data) => {
  if (!fromStage(e) || gameSong) return;
  win.webContents.send('ahead', data?.notes || null);
  if (!data || !lyrics?.aligner || data.uid !== lyrics.uid) return;
  for (const n of data.notes) {
    const h = [n.time, (2048 / 44100) * settings.tempo, n.singing];
    lyrics.aligner.hear(...h);
    if (lyrics.heard.length < 40000) lyrics.heard.push(h);
  }
  const offset = lyrics.aligner.offset(lyrics.offset);
  if (offset !== lyrics.offset) { lyrics.offset = offset; sendStageSettings(); publish(); }
});
ipcMain.on('stage:skip-ad', (e, p) => {
  if (!(fromStage(e) || fromSpare(e)) || !Number.isFinite(p?.x) || !Number.isFinite(p?.y)) return;
  const at = { x: Math.round(p.x), y: Math.round(p.y), button: 'left', clickCount: 1 };
  pressing = { ...at, until: Date.now() + 250 };
  e.sender.sendInputEvent({ type: 'mouseMove', ...at });
  e.sender.sendInputEvent({ type: 'mouseDown', ...at });
  e.sender.sendInputEvent({ type: 'mouseUp', ...at });
});
ipcMain.on('stage:status', (e, s) => {
  if (fromSpare(e)) {
    const { uid, id } = arriving.song;
    if (s.uid !== uid || (id && s.pageId !== id) || !(s.failed || (!s.ad && !s.paused && s.time > 0 && s.effects !== 'loading'))) return;
    playNext();
  }
  if (gameSong) { if (fromStage(e)) gameStatus(s); return; }
  // Late messages from the previous song's page must not affect this one.
  if (!fromStage(e) || s.uid !== playlist.current.uid) return;
  const { id } = playlist.current;
  if (id && s.pageId !== id) return;
  if (s.ended || (id && s.id !== id)) return finishSong(); // or YouTube autoplay moved on by itself
  // A song that was still loading when the wheel came waits too.
  if (wheel && !s.paused && !s.ad && s.time > 0 && !wheel.paused) { wheel.paused = true; stageCommand('toggle'); }
  playback = { time: s.time, duration: s.duration, paused: s.paused, ad: s.ad, effects: s.effects, ai: s.ai, height: s.height };
  heardAt = Date.now();
  if (!s.ad && s.duration && qualityFor !== s.uid) { qualityFor = s.uid; setQuality(); }
  notice = s.failed ? 'unplayable' : '';
  // Lists hold videos that are gone or may not be shown; go on to the next song.
  if (s.failed && playlist.current.list && !skipping) {
    const song = playlist.current;
    skipping = setTimeout(() => { skipping = null; if (playlist.current === song && notice === 'unplayable') playNext(); }, 4000);
  }
  playlist.rename(s.uid, s.title);
  if (!lyrics && s.duration && !s.ad && s.effects !== 'loading') loadLyrics(playlist.current, s.duration);
  publish();
});

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { win.restore(); win.focus(); } });
  // Phones on the local network must be able to find this computer.
  app.commandLine.appendSwitch('disable-features', 'WebRtcHideLocalIpsWithMdns');
  app.whenReady().then(async () => {
    load();
    setUpSessions();
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      ...(process.platform === 'darwin' ? [{ role: 'appMenu' }] : []),
      { role: 'editMenu' }, { role: 'windowMenu' },
    ]));
    createWindow();
    setInterval(refreshFolder, 2000);
    setInterval(prepareNext, 5000);
    setInterval(lookForQuiet, 2000);
    setInterval(bringIn, 1000); // the order may change, or something else may come first
    const lookForUpdate = () => { if (settings.autoUpdate) checkUpdate(true); };
    setTimeout(lookForUpdate, 5000);
    setInterval(lookForUpdate, 6 * 3600 * 1000);
    startAi();
    try {
      remote = await startRemote(phoneApi, { certFile: path.join(app.getPath('userData'), 'phone-certificate.json') });
      refreshQr();
      setInterval(refreshQr, 10000); // the Wi-Fi may change
    } catch (e) { console.error('Phone requests are off:', e.message); }
  });
  app.on('window-all-closed', () => app.quit());
  app.on('before-quit', () => { if (playlist) save(); });
}

module.exports = {
  views: () => ({ win, stage, spare }),
  state: () => ({ playlist, settings, folder, playback, wheel, terms, closing, clockText, panel, showQueue, theater, controls, results, applause, aiReady, aiExpected: Boolean(ai), qr, game, update }),
};
