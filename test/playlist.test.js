'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { parseVideoId, parseWebUrl, isYouTubeUrl, parseResults } = require('../src/main/youtube.js');
const { Playlist } = require('../src/main/playlist.js');

test('parses every common link form', () => {
  const id = 'dQw4w9WgXcQ';
  for (const u of [`https://www.youtube.com/watch?v=${id}&list=x`, `youtu.be/${id}?t=3`,
    `https://m.youtube.com/watch?v=${id}`, `https://music.youtube.com/watch?v=${id}`,
    `https://youtube.com/shorts/${id}`, `https://www.youtube.com/live/${id}`]) {
    assert.strictEqual(parseVideoId(u), id, u);
  }
  for (const u of ['周杰倫 晴天', 'https://evil.com/watch?v=dQw4w9WgXcQ', 'https://youtube.com/watch?v=bad', '']) {
    assert.strictEqual(parseVideoId(u), null, u);
  }
});

test('links to other sites are told apart from song names', () => {
  assert.strictEqual(parseWebUrl('http://www.bilibili.com/video/BV1'), 'https://www.bilibili.com/video/BV1');
  assert.strictEqual(parseWebUrl('soundcloud.com/a/b'), 'https://soundcloud.com/a/b');
  for (const s of ['晴天', 'Mr.Children', 'a.b c', 'file:///etc/passwd', 'javascript:alert(1)', 'https://youtu.be/dQw4w9WgXcQ']) assert.strictEqual(parseWebUrl(s), null, s);
  assert.ok(isYouTubeUrl('https://consent.youtube.com/x'));
  assert.ok(!isYouTubeUrl('https://notyoutube.com/'));
});

test('official music videos come first', () => {
  const video = (videoId, title, badge, by = 'C') => ({ videoRenderer: {
    videoId, title: { runs: [{ text: title }] }, ownerText: { runs: [{ text: by }] }, lengthText: { simpleText: '4:00' },
    ...(badge ? { ownerBadges: [{ metadataBadgeRenderer: { style: badge } }] } : {}) } });
  const html = `<script>var ytInitialData = ${JSON.stringify({ a: [
    video('aaaaaaaaaaa', '歌 cover'), video('bbbbbbbbbbb', '歌 Official MV'), video('ccccccccccc', '歌 Official Music Video', 'BADGE_STYLE_TYPE_VERIFIED_ARTIST'),
    video('ddddddddddd', '歌 Official Lyric Video', 'BADGE_STYLE_TYPE_VERIFIED_ARTIST')] })};</script>`;
  const songs = parseResults(html, '歌');
  assert.deepStrictEqual(songs.map((s) => s.id[0]), ['c', 'b', 'a', 'd']);
  assert.deepStrictEqual(songs[0], { id: 'ccccccccccc', title: '歌 Official Music Video', channel: 'C', duration: '4:00', official: true });
  assert.strictEqual(parseResults(html, '歌 伴奏')[0].id[0], 'a');
  // What a record company puts up is official too, but not what only bears its name.
  const labels = `<script>var ytInitialData = ${JSON.stringify([video('aaaaaaaaaaa', '歌', '', '某某唱片'), video('bbbbbbbbbbb', '歌', 'BADGE_STYLE_TYPE_VERIFIED', '某某唱片 ROCK RECORDS')])};</script>`;
  assert.deepStrictEqual(parseResults(labels, '歌').map((s) => [s.id[0], s.official]), [['b', true], ['a', false]]);
  assert.throws(() => parseResults('<html>', ''));
});

test('queue order, bump, remove, next, save', () => {
  const p = new Playlist([{ id: 'aaaaaaaaaaa', title: 'A' }, { id: 'nope' }, null, { url: 'https://example.com/x' }]);
  assert.strictEqual(p.queue.length, 2);
  p.remove(p.queue[1].uid);
  const b = p.add({ id: 'bbbbbbbbbbb', title: 'B' });
  const c = p.add({ id: 'ccccccccccc', by: '小明' });
  p.move(c.uid, 1);
  assert.strictEqual(p.queue[1].uid, c.uid);
  p.move('nobody', 0);
  p.move(c.uid, -1);
  assert.strictEqual(p.queue[1].uid, c.uid);
  p.bump(c.uid);
  p.remove(b.uid);
  p.rename(c.uid, 'C');
  assert.deepStrictEqual(new Playlist(p.save()).queue.map((s) => [s.title, s.by]), [['C', '小明'], ['A', undefined]]);
  assert.strictEqual(p.next().title, 'C');
  assert.strictEqual(p.next().title, 'A');
  assert.strictEqual(p.next(), null);
});
