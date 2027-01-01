'use strict';
// Finds the songs for the guessing game: which ones, their video and their lyrics.
const { catalog, everySong } = require('./catalog.js');
const { findSongs, songLyrics } = require('./library.js');
const { WHO, findLyrics } = require('./lyrics.js');
const { plain, pickClip } = require('./game.js');

// The song's name inside a video title: 【晴天】, or "Singer - Song (Official Video)".
function songName(title, singer) {
  const quoted = title.match(/[【《「『〈]([^】》」』〉]+)[】》」』〉]/)?.[1];
  const parts = title.replace(/[(（[【].*$/, '').split(/\s[-–—|]\s/).map((s) => s.trim()).filter(Boolean);
  const name = quoted || (parts.length === 2 && parts.find((p) => !plain(p).includes(plain(singer))));
  return name && !/official|mv\b|music|官方|完整|高清|lyric|歌詞|karaoke|live|playlist|合輯|精選/i.test(name) ? name.trim() : null;
}

const NOT_ORIGINAL = /live|remix|karaoke|instrumental|cover|demo|伴奏|現場|现场|演唱會|演唱会|acoustic|ver\.|version|sped up|slowed/i;

// Songs of a typed singer: the user's own, known ones, then what lyrics and videos turn up.
async function bySinger(singer, { dir, search, fetch }) {
  const key = plain(singer), is = (name) => Boolean(name) && (plain(name).includes(key) || key.includes(plain(name)));
  if (!key) return [];
  const own = findSongs(dir, singer).map((s) => ({ title: ownTitle(s, singer), singer, file: s.file }));
  const known = everySong().filter((s) => is(s.singer));
  const [lyrics, videos] = await Promise.all([
    fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(singer)}`, WHO).then((r) => (r.ok ? r.json() : [])).catch(() => []),
    search(`${singer} official mv`).then((r) => r.songs).catch(() => []),
  ]);
  const listed = (Array.isArray(lyrics) ? lyrics : []).filter((s) => is(s?.artistName) && s.trackName && !s.instrumental && !NOT_ORIGINAL.test(s.trackName))
    .map((s) => ({ title: String(s.trackName).replace(/\s*[(（[].*$/, '').slice(0, 100), singer, lyrics: s.syncedLyrics || '' }));
  const seenOn = videos.filter((v) => v.official).map((v) => ({ title: songName(v.title, singer), singer, id: v.id })).filter((s) => s.title);
  return [...own, ...known, ...listed, ...seenOn].filter((s) => s.title);
}

// "Singer - Song" as a file name shows the song only.
const ownTitle = (song, singer = '') => {
  const parts = song.title.split(/\s+[-–—]\s+/);
  return (parts.length === 2 && (parts.find((p) => singer && !plain(p).includes(plain(singer))) || parts[1])) || song.title;
};
const ownSongs = (dir) => findSongs(dir).map((s) => {
  const parts = s.title.split(/\s+[-–—]\s+/);
  return { title: ownTitle(s), singer: parts.length === 2 ? parts[0] : s.channel, file: s.file };
});

async function gameSongs({ language, era, singer }, tools) {
  if (singer) return bySinger(String(singer).slice(0, 60), tools);
  if (language === 'own') return ownSongs(tools.dir);
  return catalog(language, era);
}

const seconds = (clock) => String(clock || '').split(':').reduce((sum, n) => sum * 60 + Number(n), 0) || 0;

// What to play for a song, from where, with the line sung just before it (and after it: `both`).
async function prepareSong(song, { dir, search, fetch }, both = false) {
  let { id, file } = song, text = song.lyrics || '', length = 0;
  if (file) text ||= songLyrics(dir, file);
  else {
    const { songs } = await search(`${song.singer} ${song.title}`);
    const named = songs.filter((s) => s.id && plain(s.title).includes(plain(song.title)) && !NOT_ORIGINAL.test(s.title));
    const best = (id && songs.find((s) => s.id === id)) || named.find((s) => s.official) || named[0] || songs.find((s) => s.id);
    id ||= best?.id;
    if (!id) return null;
    length = seconds(best?.duration);
    text ||= (await findLyrics(`${song.singer} ${song.title}`, '', length, fetch, id))[0]?.text || '';
  }
  const clip = pickClip(text, song.title, { both });
  if (both && !clip) return null; // the lyrics are the question
  return { play: id ? { id } : { file }, start: clip?.start ?? null, hint: clip?.hint || '', ...(both && { after: clip.after }) };
}

module.exports = { gameSongs, prepareSong, songName };
