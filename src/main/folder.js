'use strict';
// The user's own folder: warm-up pictures and videos, and marquee.txt with one
// scrolling message per line. Dropping files in or saving the text is enough.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const MEDIA = /\.(mp4|m4v|mov|webm|jpe?g|png|gif|webp|avif)$/i;
const textFile = (dir) => path.join(dir, 'marquee.txt');

// Creates the folder (and an empty marquee.txt) when missing.
function prepareFolder(dir, marquee = '') {
  fs.mkdirSync(dir, { recursive: true });
  try { fs.writeFileSync(textFile(dir), marquee, { flag: 'wx' }); } catch (e) { if (e.code !== 'EEXIST') throw e; }
}

function readFolder(dir) {
  let files = [], marquee = '';
  try {
    files = fs.readdirSync(dir).filter((f) => MEDIA.test(f) && !f.startsWith('.'))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      .map((f) => pathToFileURL(path.join(dir, f)).href);
  } catch { /* the folder was removed */ }
  try { marquee = fs.readFileSync(textFile(dir), 'utf8').replace(/^\uFEFF/, '').slice(0, 20000); } catch { /* no text */ }
  return { warmup: files, marquee };
}

function writeMarquee(dir, text) {
  prepareFolder(dir);
  fs.writeFileSync(textFile(dir), text);
}

module.exports = { prepareFolder, readFolder, writeMarquee };
