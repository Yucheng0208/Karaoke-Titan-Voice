'use strict';
// The user's own folder: warm-up pictures and videos, and marquee.txt with one
// scrolling message per line. The Ads folder inside it is shown while a song is
// being prepared, and Songs holds the user's own songs (see library.js). Dropping files in or saving the text is enough.
const fs = require('node:fs');
const path = require('node:path');
const { Readable } = require('node:stream');
const { pathToFileURL } = require('node:url');

const MEDIA = /\.(mp4|m4v|mov|webm|jpe?g|png|gif|webp|avif)$/i;
const textFile = (dir) => path.join(dir, 'marquee.txt');

// Creates the folder (and an empty marquee.txt) when missing.
function prepareFolder(dir, marquee = '') {
  for (const inside of ['Ads', 'Songs']) fs.mkdirSync(path.join(dir, inside), { recursive: true });
  try { fs.writeFileSync(textFile(dir), marquee, { flag: 'wx' }); } catch (e) { if (e.code !== 'EEXIST') throw e; }
}

function mediaIn(dir) {
  try {
    return fs.readdirSync(dir).filter((f) => MEDIA.test(f) && !f.startsWith('.'))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  } catch { return []; } // the folder was removed
}

// `warmup` holds addresses, `ads` file names (see serveAd).
function readFolder(dir) {
  let marquee = '';
  try { marquee = fs.readFileSync(textFile(dir), 'utf8').replace(/^\uFEFF/, '').slice(0, 20000); } catch { /* no text */ }
  return { warmup: mediaIn(dir).map((f) => pathToFileURL(path.join(dir, f)).href), ads: mediaIn(path.join(dir, 'Ads')), marquee };
}

const TYPES = { mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', avif: 'image/avif',
  mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', wav: 'audio/wav', flac: 'audio/flac', ogg: 'audio/ogg', opus: 'audio/ogg' };

// Answers a request for one of the ads.
function serveAd(dir, name, range) {
  return mediaIn(path.join(dir, 'Ads')).includes(name) ? serveFile(path.join(dir, 'Ads', name), range) : new Response(null, { status: 404 });
}

// Sends a file, or the part of it that was asked for.
function serveFile(file, range) {
  const { size } = fs.statSync(file);
  const [, from, to] = /^bytes=(\d+)-(\d*)$/.exec(range || '') || [];
  const start = Number(from || 0), end = Math.min(size - 1, to ? Number(to) : size - 1);
  const headers = { 'content-type': TYPES[file.split('.').pop().toLowerCase()], 'accept-ranges': 'bytes' };
  if (!size) return new Response(null, { status: 404 });
  if (start > end) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${size}` } });
  headers['content-length'] = String(end - start + 1);
  if (from) headers['content-range'] = `bytes ${start}-${end}/${size}`;
  return new Response(Readable.toWeb(fs.createReadStream(file, { start, end })), { status: from ? 206 : 200, headers });
}

function writeMarquee(dir, text) {
  prepareFolder(dir);
  fs.writeFileSync(textFile(dir), text);
}

module.exports = { serveAd, serveFile, mediaIn, prepareFolder, readFolder, writeMarquee };
