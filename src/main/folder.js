'use strict';
// The user's own folder: warm-up pictures and videos, and marquee.txt with one
// scrolling message per line. The Ads folder inside it is shown while a song is
// being prepared. Dropping files in or saving the text is enough.
const fs = require('node:fs');
const path = require('node:path');
const { Readable } = require('node:stream');
const { pathToFileURL } = require('node:url');

const MEDIA = /\.(mp4|m4v|mov|webm|jpe?g|png|gif|webp|avif)$/i;
const textFile = (dir) => path.join(dir, 'marquee.txt');

// Creates the folder (and an empty marquee.txt) when missing.
function prepareFolder(dir, marquee = '') {
  fs.mkdirSync(path.join(dir, 'Ads'), { recursive: true });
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

const TYPES = { mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', avif: 'image/avif' };

// Answers a request for one of the ads; videos are read in parts.
function serveAd(dir, name, range) {
  if (!mediaIn(path.join(dir, 'Ads')).includes(name)) return new Response(null, { status: 404 });
  const file = path.join(dir, 'Ads', name), { size } = fs.statSync(file);
  const [, from, to] = /^bytes=(\d+)-(\d*)$/.exec(range || '') || [];
  const start = Number(from || 0), end = Math.min(size - 1, to ? Number(to) : size - 1);
  const headers = { 'content-type': TYPES[name.split('.').pop().toLowerCase()], 'accept-ranges': 'bytes' };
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

module.exports = { serveAd, prepareFolder, readFolder, writeMarquee };
