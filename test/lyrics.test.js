'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { parseLrc, setPart, shareParts, writeLrc, anchorLine, lyricQueries, rankLyrics, findLyrics, languagesOf, versionsFor, inScript, timeText } = require('../src/main/lyrics.js');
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

// Made-up lyrics: `n` lines, one every three seconds from `from`.
const song = (words, from = 10) => words.map((w, i) => `[00:${String(from + i * 3).padStart(2, '0')}.00]${w}`).join('\n');
const WORDS = ['我們一起唱歌', '燈光慢慢亮起', '麥克風傳過來', '大家都站起來'];
const entry = (trackName, artistName, duration, syncedLyrics) => ({ trackName, artistName, duration, syncedLyrics });

test('takes the song that the title names, not one of the same length', async () => {
  const right = entry('測試之歌', '小明', 200, song(WORDS)), wrong = entry('別的歌', '小明', 260, song(['完全不同', '另外一首']));
  const about = { title: '小明 Ming【測試之歌 Test】Official MV', channel: '小明', duration: 261 };
  assert.deepStrictEqual(rankLyrics([wrong, right], about).map((v) => v.name), ['測試之歌']);
  assert.deepStrictEqual(rankLyrics([wrong], about), []);
  assert.deepStrictEqual(rankLyrics([{ trackName: '測試之歌' }, null, entry('測試之歌', '小明', 200, null)], about), []);
  // Filed in the other script, and a live version only when nothing better is there.
  const live = entry('测试之歌 (Live)', '小明', 261, song(WORDS, 20).replace('傳', '传').replace('19', '18')), simple = entry('测试之歌', '小明', 0, song(['我们一起唱歌', '灯光慢慢亮起'], 13));
  assert.strictEqual(rankLyrics([live, right], about)[0].name, '測試之歌');
  assert.strictEqual(rankLyrics([simple], about).length, 1);
  let calls = 0;
  const found = await findLyrics(about.title, about.channel, 261, async () => { calls++; if (calls === 1) throw new Error('offline'); return { ok: true, json: async () => [right] }; });
  assert.strictEqual(found.length, 1);
  assert.ok(calls > 1);
});

test('lyrics can be read in another language or script', () => {
  const versions = rankLyrics([entry('夜の歌', 'A', 100, song(['夜の歌を歌う', 'きれいな声'])), entry('夜の歌', 'A', 100, song(['yoru no uta', 'kirei na koe'], 11))], { title: 'A - 夜の歌', duration: 100 });
  assert.deepStrictEqual(languagesOf(versions).sort(), ['ja', 'latin']);
  assert.match(versionsFor(versions, 'auto', '夜の歌')[0].text, /夜/);
  assert.match(versionsFor(versions, 'latin', '夜の歌')[0].text, /yoru/);
  assert.deepStrictEqual(versionsFor(versions, 'ko', '夜の歌'), []);
  assert.deepStrictEqual(languagesOf([{ language: 'zh-CN' }]), ['zh-TW', 'zh-CN']);
  assert.strictEqual(inScript('灯光慢慢亮起，我们唱歌', 'zh-TW'), '燈光慢慢亮起，我們唱歌');
  assert.strictEqual(inScript('燈光慢慢亮起，我們唱歌', 'zh-CN'), '灯光慢慢亮起，我们唱歌');
  assert.strictEqual(inScript('夜の歌を歌う', 'zh-CN'), '夜の歌を歌う');
  // One foreign word among Chinese lyrics, and a translation under a Japanese song.
  assert.strictEqual(inScript('灯光慢慢亮起，我们唱歌\n时间の歌，为谁停留在这里呢', 'zh-TW').split('\n')[0], '燈光慢慢亮起，我們唱歌');
  assert.strictEqual(inScript('[00:01.00]灯光慢慢亮起，我们一起唱歌\n[00:02.00]さよなら', 'zh-TW').split('\n')[1], '[00:02.00]さよなら');
  assert.strictEqual(inScript('会いたい夜に国の声\n想见你的夜晚，听见国家的声音\n永遠の学校\n学校', 'zh-TW'), '会いたい夜に国の声\n想見你的夜晚，聽見國家的聲音\n永遠の学校\n学校');
  assert.strictEqual(inScript('燈光慢慢亮起，皇后在這裡', 'zh-TW'), '燈光慢慢亮起，皇后在這裡');
});

test('plain words get their times from a timed version', () => {
  const plain = '我们一起唱歌\n灯光，慢慢亮起\n\n多出来的一句\n麦克风传过来\n大家都站起来';
  const lines = parseLrc(timeText(plain, [{ text: song(WORDS) }]));
  assert.deepStrictEqual(lines.map((l) => l.text), plain.split('\n').filter(Boolean));
  assert.deepStrictEqual(lines.map((l) => l.time), [10, 13, 14.5, 16, 19]);
  assert.strictEqual(timeText('hello there\ngeneral words', [{ text: song(WORDS) }]), null);
  assert.strictEqual(timeText(plain, []), null);
});

test('aligns lyrics to a longer intro and leaves a good fit alone', () => {
  const lines = [10, 14, 18, 22, 40, 44, 48].map((time) => ({ time, text: 'la' }));
  lines.splice(4, 0, { time: 26, text: '' });
  const sings = (t) => (t >= 10 && t < 25.6) || (t >= 40 && t < 53);
  for (const intro of [0, 17.3, -6]) {
    const a = new Aligner(lines, Math.min(0, intro));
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

test('the first line waits for the voice, unless there is none', () => {
  const lines = [{ time: 10, text: '第一句歌詞' }, { time: 14, text: '第二句歌詞' }];
  const at = (seconds, slack, patient) => {
    const a = new Aligner(lines, slack, patient);
    let offset = 0;
    for (let t = 0; t < seconds; t += 0.05) { a.hear(t, 0.05, false); offset = a.offset(offset); }
    return offset;
  };
  assert.ok(Math.abs(at(22, 20) - 12) < 0.6, 'a long intro, nobody sang so far');
  assert.strictEqual(at(22, 0), 0, 'a backing track');
  assert.strictEqual(at(13, 20, false), 0, 'known to be one');
});

test('voices in the intro do not pull the lyrics forward', () => {
  const lines = [], sung = [[3, 4.4], [5.2, 6.8], [7.5, 9]];
  for (let i = 0, t = 24; i < 12; i++, t += 3.2) { lines.push({ time: t, text: '字'.repeat(7) }); sung.push([t, t + 2.2]); }
  const a = new Aligner(lines);
  let offset = 0;
  for (let t = 0; t < 60; t += 0.05) { a.hear(t, 0.05, sung.some(([x, y]) => t >= x && t < y)); offset = a.offset(offset); assert.ok(offset > -1, `at ${t}: ${offset}`); }
  assert.ok(Math.abs(offset) <= 0.5, String(offset));
});

test('a wrong length of the listed song does not mislead', () => {
  const lines = [], sung = [];
  for (let i = 0, t = 12; i < 24; i++) { const long = 1.6 + ((i * 7) % 5) * 0.5; lines.push({ time: t, text: '字'.repeat(Math.round(long / 0.3)) }); sung.push([t, t + long]); t += long + 0.6 + (i % 6 === 5 ? 6 : 0); }
  for (const slack of [-15, 0, 15]) {
    const a = new Aligner(lines, slack);
    let offset = 0;
    for (let t = 0; t < sung.at(-1)[1]; t += 0.05) { a.hear(t, 0.05, sung.some(([x, y]) => t - 12 >= x && t - 12 < y)); offset = a.offset(offset); }
    assert.ok(Math.abs(offset - 12) <= 0.5, `${slack}: ${offset}`);
  }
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

test('a line can be started by hand, and only what follows moves', () => {
  const text = '[00:01.00]男：一\n[00:05.00][00:20.00]<00:05.00>二<00:06.00>二\n[00:10.00]女：三';
  const lines = parseLrc(text);
  assert.deepStrictEqual(parseLrc(writeLrc(lines)).map(({ time, text: words, part }) => [time, words, part]), lines.map(({ time, text: words, part }) => [time, words, part]));
  const moved = parseLrc(writeLrc(anchorLine(lines, 1, 7.5)));
  assert.deepStrictEqual(moved.map((l) => l.time), [1, 7.5, 12.5, 22.5]);
  assert.deepStrictEqual(moved[1].words, [[7.5, 0], [8.5, 1]]);
  // Pulled ahead of the line before it, which then has to make room.
  assert.deepStrictEqual(anchorLine(lines, 2, 3).map((l) => Math.round(l.time * 100) / 100), [1, 2.9, 3, 13]);
});

// Answers in the shape that YouTube Music gives them.
const runs = (text) => ({ runs: [{ text }] });
const column = (...texts) => ({ musicResponsiveListItemFlexColumnRenderer: { text: { runs: texts.map((text) => ({ text })) } } });
const hit = (id, title, ...about) => ({ musicResponsiveListItemRenderer: { playlistItemData: { videoId: id }, flexColumns: [column(title), column(...about)] } });
const timed = (lines) => ({ contents: { elementRenderer: { newElement: { type: { componentType: { model: { timedLyricsModel: { lyricsData: { timedLyricsData: lines } } } } } } } } });
const plain = (text) => ({ contents: { sectionListRenderer: { contents: [{ musicDescriptionShelfRenderer: { description: runs(text), footer: runs('Source: X') } }] } } });
const tab = { contents: { tabs: [{ tabRenderer: { endpoint: { browseEndpoint: { browseId: 'MPLYt_abc-1' } } } }] } };
function musicSite(hits, lyrics, database = []) {
  const asked = [];
  const fetch = async (url, options) => {
    if (url.startsWith('https://lrclib.net/')) return { ok: true, json: async () => database };
    const path = url.match(/v1\/(\w+)/)[1], body = JSON.parse(options.body);
    asked.push([path, body.videoId || body.browseId || body.query]);
    return { ok: true, json: async () => ({ search: { contents: hits }, next: tab, browse: lyrics })[path] };
  };
  return { fetch, asked };
}

test('YouTube Music is the first source of lyrics', async () => {
  const title = '小明 Ming【測試之歌】Official MV', database = [entry('測試之歌', '小明', 200, song(['完全不同的字', '另外一首的字']))];
  const hits = [hit('aaaaaaaaaaa', '別的歌', '小明', ' • ', '專輯', ' • ', '4:20'), hit('bbbbbbbbbbb', '測試之歌', '小明', ' & ', '小華', ' • ', '專輯', ' • ', '4:18')];
  const line = (lyricLine, ms) => ({ lyricLine, cueRange: { startTimeMilliseconds: String(ms), endTimeMilliseconds: '0' } });
  const site = musicSite(hits, timed([line('♪', 0), ...WORDS.map((w, i) => line(w, 61234 + i * 3000))]), database);
  const [best, second] = await findLyrics(title, '小明', 260, site.fetch, 'ccccccccccc');
  assert.deepStrictEqual([best.source, best.name, best.duration], ['YouTube Music', '測試之歌', 258]);
  assert.deepStrictEqual(parseLrc(best.text).slice(0, 2).map(({ time, text }) => [time, text]), [[0, ''], [61.23, WORDS[0]]]);
  assert.strictEqual(second.source, undefined, 'the database stays there to choose from');
  assert.deepStrictEqual(site.asked.map(([path, what]) => (path === 'search' ? path : what)), ['search', 'bbbbbbbbbbb', 'MPLYt_abc-1'], 'only this very song is asked for');
});

test('words without times get them from the database, or are left out', async () => {
  const hits = [hit('bbbbbbbbbbb', '測試之歌', '小明', ' • ', '4:18')], text = WORDS.join('\r\n');
  const [best] = await findLyrics('小明【測試之歌】', '', 260, musicSite(hits, plain(text), [entry('測試之歌', '小明', 250, song(WORDS))]).fetch);
  assert.strictEqual(best.source, 'YouTube Music');
  const twice = [hit('bbbbbbbbbbb', '測試之歌 - Test Song', '小明', ' • ', '4:18')];
  assert.strictEqual((await findLyrics('小明【測試之歌】', '', 260, musicSite(twice, plain(text), [entry('測試之歌', '小明', 250, song(WORDS))]).fetch))[0].source, 'YouTube Music');
  assert.deepStrictEqual(parseLrc(best.text).map((l) => l.time), [10, 13, 16, 19]);
  assert.deepStrictEqual(await findLyrics('小明【測試之歌】', '', 260, musicSite(hits, plain(text)).fetch), []);
  assert.deepStrictEqual(await findLyrics('小明【測試之歌】', '', 260, musicSite([hit('bbbbbbbbbbb', '測試之歌', '別人', ' • ', '4:20')], plain(text)).fetch), [], 'by someone else');
});

test('who sings is taken from a version that tells it, or left alone', () => {
  const plain = '[00:01.00]第一句\n[00:02.00]第二句\n[00:03.00]第三句\n[00:04.00]副歌\n[00:05.00]副歌';
  const told = { text: '[00:01.00]男：第一句\n[00:02.00]女：第二句\n[00:03.00]第三句\n[00:04.00]男：副歌\n[00:05.00]合：副歌' };
  const parts = (text) => parseLrc(text).map((l) => l.part || '-').join('');
  assert.strictEqual(parts(shareParts(plain, [{ text: plain }, told])), 'mffmb');
  assert.strictEqual(shareParts(plain, [{ text: plain }]), plain);
  assert.strictEqual(shareParts(plain, [{ text: '[00:01.00]M: another\n[00:02.00]F: song' }]), plain);
  assert.strictEqual(parts('[00:01.00]M: one\n[00:02.00]F: two\n[00:03.00]D: three\n[00:04.00]（女生）四\n[00:05.00]남: 다섯\n[00:06.00]男&女：六'), 'mfbfmb');
});
