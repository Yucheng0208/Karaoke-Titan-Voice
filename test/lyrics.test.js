'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { parseLrc, setPart, lyricQueries, pickLyrics, findLyrics } = require('../src/main/lyrics.js');
const { Aligner } = require('../src/main/align.js');

test('parses LRC, including repeated tags', () => {
  assert.deepStrictEqual(parseLrc('[ar:X]\n[00:12.50]one\n[00:20.00][01:05.25]two\n[00:15.00]\nplain').map(({ time, text }) => ({ time, text })), [
    { time: 12.5, text: 'one' }, { time: 15, text: '' }, { time: 20, text: 'two' }, { time: 65.25, text: 'two' }]);
  assert.deepStrictEqual(parseLrc('no times'), []);
});

test('finds the song name inside a video title', () => {
  assert.strictEqual(lyricQueries('周杰倫 Jay Chou【晴天 Sunny Day】-Official Music Video', '周杰倫 Jay Chou')[0], '晴天 周杰倫');
  assert.ok(lyricQueries('Adele - Hello (Official Music Video)', 'AdeleVEVO').includes('Adele Hello'));
});

test('picks synced lyrics closest in length', async () => {
  const found = [{ duration: 200, syncedLyrics: 'a' }, { duration: 268, syncedLyrics: 'b' }, { duration: 270, syncedLyrics: null }];
  assert.strictEqual(pickLyrics(found, 270).text, 'b');
  assert.strictEqual(pickLyrics([found[0]], 400).text, '');
  const both = [{ duration: 200, syncedLyrics: '[00:01]yoru ni' }, { duration: 215, syncedLyrics: '[00:01]夜に駆ける' }];
  assert.match(pickLyrics(both, 200, 'ja').text, /夜/);
  assert.match(pickLyrics(both, 200, 'ko').text, /yoru/);
  const calls = [];
  const { text, duration } = await findLyrics('A【歌】', 'B', 200, async (url) => { calls.push(url); return { ok: true, json: async () => (calls.length > 1 ? found : []) }; });
  assert.strictEqual(text, 'a');
  assert.strictEqual(duration, 200);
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

test('lyrics follow a video that has talking added in the middle', () => {
  const lines = [], sung = [];
  for (let verse = 0, t = 10; verse < 6; verse++, t += 7) {
    for (const long of [3.1, 2.2, 4, 2.6, 3.4]) { lines.push({ time: t, text: '字'.repeat(Math.round(long / 0.3)) }); sung.push([t, t + long]); t += long + 0.7; }
  }
  const middle = sung[15][0] - 3, added = 20;
  const moved = sung.map(([a, b]) => (a >= middle ? [a + added, b + added] : [a, b]));
  const a = new Aligner(lines, added);
  let offset = 0;
  for (let t = 0, i = 0; t < sung.at(-1)[1] + added; t += 0.05, i++) {
    a.hear(t, 0.05, moved.some(([from, to]) => t >= from && t < to) || (t > middle + 4 && t < middle + 7));
    if (i % 20 === 0) offset = a.offset(offset);
    if (t < middle) assert.ok(Math.abs(offset) <= 0.5, `at ${t}: ${offset}`);
  }
  assert.ok(Math.abs(offset - added) <= 0.5, String(offset));
});

test('duet marks hold until the next one and can be changed', () => {
  const text = '[00:01.00]男：一\n[00:02.00]二\n[00:03.00](女) 三\n[合唱]\n[00:04.00]四\n[00:05.00]男人的歌\n[00:06.00]Female: six';
  const show = (s) => parseLrc(s).map((l) => `${l.part || '-'}${l.text}`);
  assert.deepStrictEqual(show(text), ['m一', 'm二', 'f三', 'b四', 'b男人的歌', 'fsix']);
  assert.deepStrictEqual(show(setPart(text, 1, 'b')).slice(0, 3), ['m一', 'b二', 'f三']);
  assert.deepStrictEqual(show(setPart(text, 0, null)).slice(0, 3), ['-一', '-二', 'f三']);
  assert.strictEqual(setPart(text, 99, 'm'), text);
});

test('word times are kept', () => {
  assert.deepStrictEqual(parseLrc('[00:01.00]<00:01.00>你好 <00:01.80>world')[0], { time: 1, text: '你好 world', row: 0, words: [[1, 0], [1.8, 3]] });
});

test('the language of a song is told from its own words', () => {
  const { textLanguage } = require('../src/i18n.js');
  for (const [text, want] of [['YOASOBI「夜に駆ける」', 'ja'], ['아이유 밤편지', 'ko'], ['周杰倫 晴天 還沒', 'zh-TW'], ['邓紫棋 光年之外 听见', 'zh-CN'], ['月亮代表我的心', 'zh-TW'], ['Hello', '']]) {
    assert.strictEqual(textLanguage(text), want, text);
  }
});
