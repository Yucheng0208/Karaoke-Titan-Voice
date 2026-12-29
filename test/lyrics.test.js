'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { parseLrc, lyricQueries, pickLyrics, findLyrics } = require('../src/main/lyrics.js');
const { Aligner } = require('../src/main/align.js');

test('parses LRC, including repeated tags', () => {
  assert.deepStrictEqual(parseLrc('[ar:X]\n[00:12.50]one\n[00:20.00][01:05.25]two\n[00:15.00]\nplain'), [
    { time: 12.5, text: 'one' }, { time: 15, text: '' }, { time: 20, text: 'two' }, { time: 65.25, text: 'two' }]);
  assert.deepStrictEqual(parseLrc('no times'), []);
});

test('finds the song name inside a video title', () => {
  assert.strictEqual(lyricQueries('周杰倫 Jay Chou【晴天 Sunny Day】-Official Music Video', '周杰倫 Jay Chou')[0], '晴天 周杰倫');
  assert.ok(lyricQueries('Adele - Hello (Official Music Video)', 'AdeleVEVO').includes('Adele Hello'));
});

test('picks synced lyrics closest in length', async () => {
  const found = [{ duration: 200, syncedLyrics: 'a' }, { duration: 268, syncedLyrics: 'b' }, { duration: 270, syncedLyrics: null }];
  assert.strictEqual(pickLyrics(found, 270), 'b');
  assert.strictEqual(pickLyrics([found[0]], 400), '');
  const calls = [];
  const text = await findLyrics('A【歌】', 'B', 200, async (url) => { calls.push(url); return { ok: true, json: async () => (calls.length > 1 ? found : []) }; });
  assert.strictEqual(text, 'a');
  assert.strictEqual(calls.length, 2);
});

test('aligns lyrics to a longer intro and leaves a good fit alone', () => {
  const lines = [10, 14, 18, 22, 40, 44, 48].map((time) => ({ time, text: 'la' }));
  lines.splice(4, 0, { time: 26, text: '' });
  const sings = (t) => (t >= 10 && t < 25.6) || (t >= 40 && t < 53);
  for (const intro of [0, 17.3, -6]) {
    const a = new Aligner(lines);
    let offset = 0;
    for (let t = 0; t < 70; t += 0.05) {
      a.hear(t, 0.05, sings(t - intro));
      if (Math.round(t * 20) % 20 === 0) offset = a.offset(offset);
      // Settled soon after the first line starts, not only at the end.
      if (Math.abs(t - (12 + intro)) < 0.03) assert.ok(Math.abs(offset - intro) <= 0.6, `intro ${intro}, early: ${offset}`);
    }
    assert.ok(Math.abs(offset - intro) <= 0.6, `intro ${intro}: ${offset}`);
  }
});
