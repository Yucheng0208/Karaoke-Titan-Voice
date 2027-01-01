'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { serveAd, prepareFolder, readFolder, writeMarquee } = require('../src/main/folder.js');

test('warm-up media and messages come from one folder', () => {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ktv-')), 'KTV');
  assert.deepStrictEqual(readFolder(dir), { warmup: [], ads: [], marquee: '' });
  prepareFolder(dir, 'old');
  prepareFolder(dir, 'must not overwrite');
  for (const f of ['10.png', '2 片.MP4', 'notes.docx', '.hidden.png']) fs.writeFileSync(path.join(dir, f), '');
  const { warmup, marquee } = readFolder(dir);
  assert.strictEqual(marquee, 'old');
  assert.deepStrictEqual(warmup.map((u) => decodeURIComponent(u.split('/').pop())), ['2 片.MP4', '10.png']);
  writeMarquee(dir, 'a\nb');
  assert.strictEqual(readFolder(dir).marquee, 'a\nb');
});

test('advertisements come from the Ads folder and are served in parts', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ktv-'));
  prepareFolder(dir);
  fs.writeFileSync(path.join(dir, 'Ads', '店 1.mp4'), '0123456789');
  assert.deepStrictEqual(readFolder(dir).ads, ['店 1.mp4']);
  assert.deepStrictEqual(readFolder(dir).warmup, []);
  const part = serveAd(dir, '店 1.mp4', 'bytes=2-4');
  assert.strictEqual(part.status, 206);
  assert.strictEqual(part.headers.get('content-range'), 'bytes 2-4/10');
  assert.strictEqual(await part.text(), '234');
  assert.strictEqual(await serveAd(dir, '店 1.mp4').text(), '0123456789');
  assert.strictEqual(serveAd(dir, '店 1.mp4', 'bytes=50-').status, 416);
  assert.strictEqual(serveAd(dir, '../marquee.txt').status, 404);
});

test('own songs are found by any words of their path and served', async () => {
  const { findSongs, isSong, songLyrics, songPage } = require('../src/main/library.js');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ktv-'));
  assert.deepStrictEqual(findSongs(dir), []);
  prepareFolder(dir);
  fs.mkdirSync(path.join(dir, 'Songs', '周杰倫'));
  for (const f of ['周杰倫/晴天 & <b>.mp3', 'Hello.MP4', 'cover.jpg', '.x.mp3']) fs.writeFileSync(path.join(dir, 'Songs', f), 'x');
  fs.writeFileSync(path.join(dir, 'Songs', 'Hello.lrc'), '\uFEFF[00:01.00]hi');
  assert.deepStrictEqual(findSongs(dir).map((s) => s.title).sort(), ['Hello', '晴天 & <b>']);
  assert.deepStrictEqual(findSongs(dir, '晴天 周杰倫').map((s) => s.file), ['周杰倫/晴天 & <b>.mp3']);
  assert.deepStrictEqual(findSongs(dir, 'hELLO nothing'), []);
  fs.writeFileSync(path.join(dir, 'Songs', 'Hello.lrc'), '\uFEFF[00:01.00]hi\n[00:02.00]sing along with me');
  assert.deepStrictEqual(findSongs(dir, 'along with').map((s) => s.title), ['Hello'], 'found by its words');
  assert.ok(isSong(dir, 'Hello.MP4') && !isSong(dir, '../marquee.txt') && !isSong(dir, 'cover.jpg'));
  assert.strictEqual(songLyrics(dir, 'Hello.MP4'), '[00:01.00]hi\n[00:02.00]sing along with me');
  assert.ok(!songPage('周杰倫/晴天 & <b>.mp3').includes('<b>'));
});
