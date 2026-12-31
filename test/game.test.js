'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { Game, songQuestions, noteQuestions, pickClip, someLetters } = require('../src/main/game.js');
const { catalog, everySong, choices } = require('../src/main/catalog.js');
const { gameSongs, prepareSong, songName } = require('../src/main/gamesongs.js');

test('every category has enough different songs', () => {
  for (const { code, eras } of choices) for (const era of ['all', ...eras]) assert.ok(songQuestions(catalog(code, era)).length >= 5, `${code} ${era}`);
  assert.ok(everySong().every((s) => s.title && s.singer));
  assert.deepStrictEqual(catalog('constructor'), []);
});

test('song questions have five different titles, by different singers when possible', () => {
  for (const q of songQuestions(catalog('zh', '90'))) {
    assert.strictEqual(new Set(q.options.map((o) => o.title)).size, 5);
    assert.strictEqual(new Set(q.options.map((o) => o.detail)).size, 5);
    assert.strictEqual(q.options[q.answer].title, q.song.title);
  }
  const one = [1, 2, 3, 4, 5, 5].map((n) => ({ title: `T${n}`, singer: 'S' }));
  assert.strictEqual(songQuestions(one).length, 5);
  assert.deepStrictEqual(songQuestions(one.slice(0, 4)), []);
});

test('wrong answers are mostly songs that are not asked, and seldom the same', () => {
  for (let i = 0; i < 20; i++) {
    const asked = songQuestions(catalog('zh', '90'), { rounds: 5, extra: catalog('zh') }).slice(0, 5);
    const answers = new Set(asked.map((q) => q.song.title)), times = {};
    for (const q of asked) for (const [n, o] of q.options.entries()) if (n !== q.answer) { assert.ok(!answers.has(o.title)); times[o.title] = (times[o.title] || 0) + 1; }
    assert.ok(Math.max(...Object.values(times)) <= 3, JSON.stringify(times));
    const long = songQuestions(catalog('zh', '90'), { rounds: 50, extra: catalog('zh') });
    assert.ok(long.every((q) => new Set(q.options.map((o) => o.title)).size === 5));
  }
});

test('songs of the last games come last', () => {
  const { plain } = require('../src/main/game.js');
  const recent = catalog('zh', '90').slice(0, 6).map((s) => plain(s.title));
  const order = songQuestions(catalog('zh', '90'), { recent }).map((q) => plain(q.song.title));
  assert.deepStrictEqual(order.slice(-6), recent, 'the one asked longest ago is first of these');
});

test('note questions offer the right answer once', () => {
  for (const q of noteQuestions(false, 50)) { assert.strictEqual(q.options.length, 7); assert.strictEqual(q.answer, q.notes[0]); }
  for (const q of noteQuestions(true, 50)) {
    assert.strictEqual(new Set(q.options.map((o) => o.title)).size, 5);
    assert.strictEqual(q.options[q.answer].detail, q.notes.map((n) => n + 1).join(' '));
  }
});

test('hints are the line before, and never the title', () => {
  const text = Array.from({ length: 20 }, (_, i) => `[00:${String(i * 2 + 10)}.00]${i % 2 ? '晴天 啦' : `第${i}句`}`).join('\n');
  for (let i = 0; i < 40; i++) {
    const clip = pickClip(text, '晴天');
    assert.ok(!clip.hint.includes('晴天'));
    assert.strictEqual(clip.start, Number(clip.hint.match(/\d+/)[0]) * 2 + 12);
  }
  assert.strictEqual(pickClip('', 'x'), null);
  const plainText = Array.from({ length: 20 }, (_, i) => `[00:${String(i * 2 + 10)}.00]第${i}句`).join('\n');
  for (let i = 0; i < 40; i++) {
    const { start, hint, after } = pickClip(plainText, '晴天', { both: true }), n = (start - 10) / 2;
    assert.deepStrictEqual([hint, after], [`第${n - 1}句`, `第${n + 1}句`]);
  }
  const open = someLetters({ options: [{ title: 'As It Was' }], answer: 0 });
  assert.strictEqual(open.length, 9);
  assert.ok(open.includes('○') && /[A-Za-z]/.test(open));
  assert.strictEqual(someLetters({ options: [{ title: '恋' }], answer: 0 }), '○');
  assert.match(someLetters({ options: [{ title: 'Do Re Mi' }], answer: 0, notes: [0, 1, 2] }), /^(Do ○ ○|○ Re ○|○ ○ Mi)$/);
});

function newGame(prepare = async () => ({ hint: 'h' })) {
  const played = [];
  const game = new Game({ prepare, play: (q) => played.push(q), stop() {}, changed() {} }, { answerMs: 200, revealMs: 40, prepareMs: 60 });
  return { game, played };
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const questions = (n) => Array.from({ length: n }, (_, i) => ({ song: { title: `T${i}` }, answer: 2, options: [0, 1, 2, 3, 4].map((o) => ({ title: `O${o}`, detail: '' })) }));

test('a game runs from question to ranking', async () => {
  const { game, played } = newGame();
  game.join('a', '小明'); game.join('b', '小華');
  await game.start('song', questions(3), 2);
  assert.strictEqual(game.view('a').phase, 'loading');
  assert.ok(!game.view('a').options, 'nothing shows before the music');
  game.heard();
  const view = game.view('a');
  assert.ok(!('answer' in view) && !('votes' in view) && !('ranking' in view), 'the answer stays secret');
  assert.ok(!JSON.stringify(view).includes('T0'));
  game.help('a', 'three');
  assert.strictEqual(game.view('a').me.off.length, 2);
  assert.ok(!game.view('a').me.off.includes(2));
  assert.strictEqual(game.view('b').me.off.length, 0);
  game.answer('a', game.view('a').me.off[0]);
  assert.strictEqual(game.view('a').me.choice, null, 'a struck choice cannot be picked');
  game.answer('a', 2);
  game.answer('a', 1);
  assert.strictEqual(game.view('a').me.choice, 2, 'the first answer counts');
  assert.strictEqual(game.view('a').me.gained, 0, 'not told before the others answered');
  game.help('b', 'ask');
  assert.deepStrictEqual(game.view('b').votes, [0, 0, 1, 0, 0]);
  await wait(30);
  game.answer('b', 2);
  assert.strictEqual(game.view('b').phase, 'reveal', 'everyone answered');
  const { answer, ranking } = game.view('b');
  assert.strictEqual(answer, 2);
  assert.strictEqual(ranking[0].name, '小明');
  assert.ok(ranking[0].score > ranking[1].score && ranking[1].score >= 500);
  await wait(60);
  assert.strictEqual(played.length, 2);
  game.heard();
  game.help('a', 'three');
  assert.deepStrictEqual(game.view('a').me.off, [], 'each help works once');
  await wait(300); // time runs out, then the reveal
  assert.strictEqual(game.view('a').phase, 'end');
  assert.strictEqual(game.view('a').ranking.length, 2);
  game.stop();
});

test('songs that cannot be played are replaced', async () => {
  let n = 0;
  const { game, played } = newGame(async () => { n++; if (n === 1) throw new Error('offline'); return n === 2 ? null : {}; });
  await game.start('song', questions(4), 2);
  assert.strictEqual(played.length, 1);
  assert.strictEqual(game.round, 1);
  game.failed();
  await wait(5);
  assert.strictEqual(played.length, 2);
  assert.strictEqual(game.round, 1);
  game.failed();
  await wait(5);
  assert.strictEqual(game.phase, 'setup');
  assert.strictEqual(game.error, 'searchFailed');
  assert.strictEqual(game.join('../x'), null);
  game.stop();
});

test('a singer\'s songs come from lyrics and official videos', async () => {
  const tools = {
    dir: '/nowhere',
    search: async () => ({ songs: [{ id: 'aaaaaaaaaaa', official: true, title: '某歌手 Some Singer【海邊】-Official Music Video', duration: '4:10' }, { id: 'bbbbbbbbbbb', title: '海邊 翻唱' }] }),
    fetch: async () => Response.json([{ artistName: '某歌手', trackName: '山上', syncedLyrics: '', duration: 200 }, { artistName: '某歌手', trackName: '山上 (Live)' }, { artistName: '別人', trackName: '別的' }]),
  };
  assert.deepStrictEqual((await gameSongs({ singer: '某歌手' }, tools)).map((s) => s.title), ['山上', '海邊']);
  assert.strictEqual(songName('Adele - Hello (Official Music Video)', 'Adele'), 'Hello');
  assert.strictEqual(songName('Some talk show', 'Adele'), null);
  assert.deepStrictEqual(await prepareSong({ title: '海邊', singer: '某歌手' }, tools), { play: { id: 'aaaaaaaaaaa' }, start: null, hint: '' });
});
