'use strict';
// The user's own songs: sound and video files in the Songs folder, also in
// folders inside it. A .lrc file of the same name holds the lyrics.
const fs = require('node:fs');
const path = require('node:path');

const SONG = /\.(mp3|m4a|aac|wav|flac|ogg|opus|mp4|m4v|mov|webm)$/i;
const MOST = 20000;

const songsFolder = (dir) => path.join(dir, 'Songs');

// Paths inside the Songs folder, with "/" on every system.
function listSongs(dir) {
  try {
    return fs.readdirSync(songsFolder(dir), { recursive: true }).slice(0, MOST).map((f) => f.split(path.sep).join('/'))
      .filter((f) => SONG.test(f) && !/(^|\/)\./.test(f)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  } catch { return []; } // no folder
}

const titleOf = (file) => file.split('/').pop().replace(SONG, '').replace(/_/g, ' ').trim();
const toSong = (file) => ({ file, title: titleOf(file), channel: file.split('/').slice(0, -1).join(' / '), duration: '', official: false });
const isSong = (dir, file) => typeof file === 'string' && listSongs(dir).includes(file);

// Songs whose path holds every word of the query, then those that are sung with them; all of them without a query.
function findSongs(dir, query = '') {
  const plain = (s) => s.normalize('NFKC').toLowerCase();
  const words = plain(query).split(/\s+/).filter(Boolean);
  const has = (text) => words.every((w) => plain(text).includes(w)), songs = listSongs(dir), named = songs.filter(has);
  const sung = words.join('').length < 4 ? [] : songs.filter((f) => !named.includes(f) && has(songLyrics(dir, f)));
  return [...named, ...sung].slice(0, 200).map(toSong);
}

function songLyrics(dir, file) {
  try { return fs.readFileSync(path.join(songsFolder(dir), file.replace(SONG, '.lrc')), 'utf8').replace(/^\uFEFF/, '').slice(0, 100000); } catch { return ''; }
}

const pageUrl = (file) => `ktv://app/play/${encodeURIComponent(file)}`;
const escape = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
// The page that plays a song of one's own; stage.js does the rest.
const songPage = (file) => `<!DOCTYPE html><meta charset="utf-8"><title>${escape(titleOf(file))}</title><video autoplay src="/songs/${encodeURIComponent(file)}"></video>`;

module.exports = { songsFolder, listSongs, findSongs, isSong, songLyrics, pageUrl, songPage };
