'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { startRemote } = require('../src/main/remote.js');
const { pickLanguage, translate, TEXT, LANGUAGES } = require('../src/i18n.js');
const { PRESETS, palette, contrast } = require('../src/theme.js');

test('phones can request songs, other web sites cannot', async (t) => {
  const added = [];
  const remote = await startRemote({
    state: () => ({ queue: [] }), search: async (q) => ({ songs: [q] }),
    add: (s) => { added.push(s); return Boolean(s.id); }, command: (name) => name === 'next',
  }, 0);
  t.after(remote.close);
  const url = remote.url();
  if (!url) return t.skip('no network interface');
  assert.match(url, /^http:\/\/[\d.]+:\d+$/);
  const call = (path, body, headers = { 'x-ktv': '1' }) => fetch(url + path, { headers, ...(body ? { method: 'POST', body: JSON.stringify(body) } : {}) });
  assert.match(await (await call('/')).text(), /<title>KTV/);
  assert.strictEqual((await call('/i18n.js')).status, 200);
  assert.strictEqual((await call('/api/state', null, {})).status, 403);
  assert.strictEqual((await call('/api/add', { id: 'x' }, { 'content-type': 'text/plain' })).status, 403);
  assert.deepStrictEqual(await (await call('/api/state')).json(), { queue: [] });
  assert.deepStrictEqual(await (await call('/api/search', { query: '晴天' })).json(), { songs: ['晴天'] });
  assert.strictEqual((await call('/api/add', { id: 'x', by: '小明' })).status, 200);
  assert.strictEqual((await call('/api/command', { name: 'quit' })).status, 400);
  assert.strictEqual((await call('/../package.json')).status, 404);
  assert.strictEqual((await call('/api/add', { id: 'y'.repeat(20000) })).status, 400);
  assert.strictEqual(added.length, 1);
  const rebound = await new Promise((done) => {
    require('node:http').get(`${url}/api/state`, { headers: { 'x-ktv': '1', host: 'evil.example:80' } }, (res) => { res.resume(); done(res.statusCode); });
  });
  assert.strictEqual(rebound, 403);
});

test('every text exists in ten languages, and the system language is matched', () => {
  require('../src/about.js');
  assert.strictEqual(Object.keys(LANGUAGES).length, 10);
  for (const [key, row] of Object.entries(TEXT)) assert.ok(row.length === 10 && row.every(Boolean), key);
  for (const code of Object.keys(LANGUAGES)) assert.strictEqual(globalThis.about[code][1].length, 9, code);
  for (const [tags, want] of [[['zh-Hant-TW'], 'zh-TW'], [['zh-HK'], 'zh-TW'], [['zh-Hans-CN'], 'zh-CN'], [['pt-BR'], 'pt'], [['it-IT', 'fr-FR'], 'fr'], [['th'], 'en']]) {
    assert.strictEqual(pickLanguage(tags), want);
  }
  assert.strictEqual(translate('zh-TW', 'requested', { name: '小明', title: '晴天' }), '小明 點歌：晴天');
});

test('any pair of theme colours stays readable', () => {
  for (const [accent, background] of [...PRESETS, ['#ffff00', '#ffffff'], ['#000080', '#000000'], ['#808080', '#808080']]) {
    const p = palette({ accent, background });
    for (const [a, b] of [['text', 'panel'], ['dim', 'panel'], ['ink', 'gold'], ['accent-text', 'panel'], ['good', 'panel']]) {
      assert.ok(contrast(p[a], p[b]) >= 4, `${a} on ${b} for ${accent}/${background}: ${contrast(p[a], p[b])}`);
    }
  }
});
