'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { EFFECTS, KINDS } = require('../src/effects.js');
const { TEXT, LANGUAGES } = require('../src/i18n.js');

const read = (...file) => fs.readFileSync(path.join(__dirname, '..', ...file), 'utf8');
const label = (prefix, name) => prefix + name[0].toUpperCase() + name.slice(1);

test('every effect has a name, an icon, a drawing and its recording', () => {
  const icons = read('node_modules', '@fortawesome', 'fontawesome-free', 'css', 'fontawesome.css');
  const drawings = read('src', 'party.js').split('const EFFECTS = {')[1];
  const named = (key) => assert.strictEqual(TEXT[key]?.filter(Boolean).length, Object.keys(LANGUAGES).length, key);
  for (const [kind, { icon }] of Object.entries(KINDS)) { named(label('kind', kind)); assert.ok(icons.includes(`.${icon} {`), icon); }
  for (const [name, { icon, sound, notes }] of Object.entries(EFFECTS)) {
    named(label('fx', name));
    assert.ok(icons.includes(`.${icon} {`), icon);
    assert.match(drawings, new RegExp(`^    ${name}: \\(W[,)]`, 'm'));
    for (const file of notes ? Array.from({ length: notes }, (_, i) => `${sound}-${i}`) : sound ? [sound] : []) assert.ok(fs.statSync(path.join(__dirname, '..', 'src', 'ui', 'sounds', `${file}.mp3`)).size > 5000, file);
  }
});
