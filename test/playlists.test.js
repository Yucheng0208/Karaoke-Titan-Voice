'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { parsePlaylist, readPlaylist, pickVideo } = require('../src/main/playlists.js');
const { Playlist } = require('../src/main/playlist.js');

test('tells playlist links from other links', () => {
  assert.deepStrictEqual(parsePlaylist('https://open.spotify.com/intl-ja/playlist/37i9dQZF1DXcBWIGoYBM5M?si=1'), { site: 'spotify', kind: 'playlist', id: '37i9dQZF1DXcBWIGoYBM5M' });
  assert.deepStrictEqual(parsePlaylist('spotify:album:4aawyAB9vmqN3uQ7FjRGTy'), { site: 'spotify', kind: 'album', id: '4aawyAB9vmqN3uQ7FjRGTy' });
  assert.deepStrictEqual(parsePlaylist('https://music.apple.com/tw/playlist/%E7%86%B1%E9%96%80/pl.f4d1?l=en'), { site: 'apple', url: 'https://music.apple.com/tw/playlist/%E7%86%B1%E9%96%80/pl.f4d1' });
  for (const u of ['https://www.youtube.com/playlist?list=PL12345678901', 'https://music.youtube.com/watch?v=dQw4w9WgXcQ&list=PL12345678901', 'youtu.be/dQw4w9WgXcQ?list=PL12345678901']) {
    assert.deepStrictEqual(parsePlaylist(u), { site: 'youtube', id: 'PL12345678901' }, u);
  }
  for (const u of ['晴天', 'https://youtu.be/dQw4w9WgXcQ', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=RDdQw4w9WgXcQ', 'https://open.spotify.com/track/1',
    'https://open.spotify.com.evil.com/playlist/1', 'https://music.apple.com/tw/artist/x/1', 'https://music.apple.com/tw/album/%E0%A4%A/1', '']) assert.strictEqual(parsePlaylist(u), null, u);
});

const answer = (pages) => async (url, options = {}) => {
  const body = pages.find(([start]) => url.startsWith(start))[1];
  const text = typeof body === 'function' ? body(JSON.parse(options.body)) : body;
  return { ok: true, text: async () => text, json: async () => JSON.parse(text) };
};

test('reads a YouTube playlist to its end', async () => {
  const item = (contentId, title) => ({ lockupViewModel: { contentId, metadata: { lockupMetadataViewModel: { title: { content: title },
    metadata: { contentMetadataViewModel: { metadataRows: [{ metadataParts: [{ text: { content: '頻道' } }] }] } } } } } });
  const more = (token) => ({ continuationItemViewModel: { continuationCommand: { innertubeCommand: { continuationCommand: { token } } } } });
  const first = { metadata: { playlistMetadataRenderer: { title: '我的歌單' } }, contents: [[item('aaaaaaaaaaa', '一'), item('bbbbbbbbbbb', '二'), more('songs')], more('suggestions')] };
  const list = await readPlaylist({ site: 'youtube', id: 'PL12345678901' }, answer([
    ['https://www.youtube.com/playlist', `<script>var ytInitialData = ${JSON.stringify(first)};</script>"INNERTUBE_CONTEXT_CLIENT_VERSION":"2.1"`],
    ['https://www.youtube.com/youtubei', ({ continuation }) => { assert.strictEqual(continuation, 'songs'); return JSON.stringify([item('bbbbbbbbbbb', '二'), item('ccccccccccc', '三')]); }],
  ]));
  assert.deepStrictEqual(list, { title: '我的歌單', songs: [{ id: 'aaaaaaaaaaa', title: '一', channel: '頻道' }, { id: 'bbbbbbbbbbb', title: '二', channel: '頻道' }, { id: 'ccccccccccc', title: '三', channel: '頻道' }] });
});

test('reads Spotify and Apple Music pages', async () => {
  const spotify = `<script id="__NEXT_DATA__" type="application/json">${JSON.stringify({ a: { entity: { name: 'Hits', trackList: [{ title: 'Lemon', subtitle: '米津玄師', duration: 255000 }] } } })}</script>`;
  assert.deepStrictEqual(await readPlaylist(parsePlaylist('spotify:playlist:1'), answer([['https://open.spotify.com/embed/playlist/1', spotify]])),
    { title: 'Hits', songs: [{ title: 'Lemon', channel: '米津玄師', seconds: 255 }] });
  const apple = `<meta property="og:title" content="Tom &amp; Jerry on Apple Music"><script type="application/json" id="serialized-server-data">${JSON.stringify([{ items: [{ title: '晴天', artistName: '周杰倫', duration: 269000 }, { title: 'About' }] }])}</script>`;
  assert.deepStrictEqual(await readPlaylist(parsePlaylist('https://music.apple.com/tw/playlist/x/pl.1'), answer([['https://music.apple.com/tw/playlist/x/pl.1', apple]])),
    { title: 'Tom & Jerry', songs: [{ title: '晴天', channel: '周杰倫', seconds: 269 }] });
  await assert.rejects(readPlaylist(parsePlaylist('spotify:playlist:1'), answer([['https://open', '<html>']])));
});

test('finds the video of a song by name, singer and length', () => {
  const video = (id, title, channel, duration, official = false) => ({ id, title, channel, duration, official });
  const found = [video('a', 'Queen - Greatest Hits', 'Queen', '58:00', true), video('b', 'Bohemian Rhapsody cover', 'Someone', '5:50'), video('c', 'Queen – Bohemian Rhapsody (Official Video)', 'Queen Official', '6:00', true)];
  assert.strictEqual(pickVideo({ title: 'Bohemian Rhapsody - Remastered 2011', channel: 'Queen', seconds: 354 }, found).id, 'c');
  assert.strictEqual(pickVideo({ title: 'Something Else', channel: 'Nobody', seconds: 200 }, found), null);
  assert.strictEqual(pickVideo({ title: 'x', channel: '', seconds: 0 }, []), null);
});

test('songs picked by hand go before the rest of an imported list', () => {
  const p = new Playlist();
  for (const title of ['A', 'B']) p.add({ find: 200, title, list: true });
  p.add({ id: 'aaaaaaaaaaa', title: 'mine' });
  p.add({ id: 'bbbbbbbbbbb', title: 'yours' });
  const titles = (list) => list.queue.map((s) => s.title).join();
  assert.strictEqual(titles(p), 'mine,yours,A,B');
  assert.strictEqual(titles(new Playlist(JSON.parse(JSON.stringify(p.save())))), 'mine,yours,A,B', 'also after a restart');
});
