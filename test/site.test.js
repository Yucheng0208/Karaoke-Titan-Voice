const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { LANGUAGES } = require('../src/i18n.js');
const words = require('../site/words.js');

test('the download page has every word in every language, and every file', () => {
  const page = fs.readFileSync(path.join(__dirname, '..', 'site', 'index.html'), 'utf8');
  assert.deepStrictEqual(Object.keys(words), Object.keys(LANGUAGES));
  const used = [...page.matchAll(/data-t="(\w+)"|\bw\.(\w+)/g)].map((m) => m[1] || m[2]).filter((k) => k !== 'name');
  for (const [code, w] of Object.entries(words)) {
    for (const k of used) assert.ok(w[k], `${code} ${k}`);
    assert.ok(w.get.includes('{os}'), code);
  }
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'ktv-site-'));
  execFileSync(process.execPath, [path.join(__dirname, '..', 'site', 'make.js'), out]);
  const made = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  assert.ok(!made.includes('{{') && made.includes(require('../package.json').version));
  for (const [, src] of made.matchAll(/src="([^"]+)"/g)) assert.ok(fs.existsSync(path.join(out, src)), src);
  fs.rmSync(out, { recursive: true });
});
