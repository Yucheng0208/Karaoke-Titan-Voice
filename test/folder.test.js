'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { prepareFolder, readFolder, writeMarquee } = require('../src/main/folder.js');

test('warm-up media and messages come from one folder', () => {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ktv-')), 'KTV');
  assert.deepStrictEqual(readFolder(dir), { warmup: [], marquee: '' });
  prepareFolder(dir, 'old');
  prepareFolder(dir, 'must not overwrite');
  for (const f of ['10.png', '2 片.MP4', 'notes.docx', '.hidden.png']) fs.writeFileSync(path.join(dir, f), '');
  const { warmup, marquee } = readFolder(dir);
  assert.strictEqual(marquee, 'old');
  assert.deepStrictEqual(warmup.map((u) => decodeURIComponent(u.split('/').pop())), ['2 片.MP4', '10.png']);
  writeMarquee(dir, 'a\nb');
  assert.strictEqual(readFolder(dir).marquee, 'a\nb');
});
