'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { parseVideoId, searchUrl, isAllowedUrl } = require('../src/main/youtube.js');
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

test('search adds karaoke terms only when useful', () => {
  assert.match(decodeURIComponent(searchUrl('晴天', true)), /晴天 KTV 伴奏$/);
  assert.match(decodeURIComponent(searchUrl('晴天 伴奏', true)), /晴天 伴奏$/);
  assert.match(decodeURIComponent(searchUrl('晴天', false)), /晴天$/);
});

test('navigation allowlist', () => {
  assert.ok(isAllowedUrl('https://consent.youtube.com/x'));
  assert.ok(!isAllowedUrl('https://notyoutube.com/'));
  assert.ok(!isAllowedUrl('http://youtube.com/'));
  assert.ok(!isAllowedUrl('file:///etc/passwd'));
});

test('queue order, bump, remove, next', () => {
  const p = new Playlist([{ id: 'aaaaaaaaaaa', title: 'A' }, { id: 'nope' }, null]);
  assert.strictEqual(p.queue.length, 1);
  const b = p.add('bbbbbbbbbbb', 'B');
  const c = p.add('ccccccccccc');
  p.bump(c.uid);
  p.remove(b.uid);
  p.rename('ccccccccccc', 'C');
  assert.deepStrictEqual(p.queue.map((s) => s.title), ['C', 'A']);
  assert.strictEqual(p.next().title, 'C');
  assert.strictEqual(p.next().title, 'A');
  assert.strictEqual(p.next(), null);
});
