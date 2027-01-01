'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { lanAddresses, startRemote } = require('../src/main/remote.js');
const { pickLanguage, translate, TEXT, LANGUAGES } = require('../src/i18n.js');
const { PRESETS, palette, contrast } = require('../src/theme.js');

test('phones can request songs, other web sites cannot', async (t) => {
  const added = [];
  const certFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ktv-')), 'cert.json');
  const remote = await startRemote({
    state: () => ({ queue: [] }), search: async (q) => ({ songs: [q] }),
    add: (s) => { added.push(s); return Boolean(s.id); }, command: (name) => name === 'next',
    say: ({ text }) => Boolean(text),
    mic: async (sdp) => { if (!sdp) throw new Error('x'); return `answer to ${sdp}`; },
  }, { port: 0, certFile, pin: '0042' });
  t.after(remote.close);
  const [url] = remote.urls();
  if (!url) return t.skip('no network interface');
  assert.match(url, /^http:\/\/[\d.]+:\d+$/);
  const call = (path, body, headers = { 'x-ktv': '1', 'x-pin': '0042' }) => fetch(url + path, { headers, ...(body ? { method: 'POST', body: JSON.stringify(body) } : {}) });
  assert.match(await (await call('/')).text(), /<title>KTV/);
  assert.strictEqual((await call('/i18n.js')).status, 200);
  assert.strictEqual((await call('/api/state', null, {})).status, 403);
  assert.strictEqual((await call('/api/add', { id: 'x' }, { 'content-type': 'text/plain' })).status, 403);
  assert.deepStrictEqual(await (await call('/api/state')).json(), { queue: [], securePort: remote.securePort });
  assert.deepStrictEqual(await (await call('/api/search', { query: '晴天' })).json(), { songs: ['晴天'] });
  assert.strictEqual((await call('/api/add', { id: 'x', by: '小明' })).status, 200);
  assert.strictEqual((await call('/api/command', { name: 'quit' })).status, 400);
  assert.strictEqual((await call('/../package.json')).status, 404);
  assert.strictEqual((await call('/api/add', { id: 'y'.repeat(20000) })).status, 400);
  assert.strictEqual(added.length, 1);
  assert.deepStrictEqual(await (await call('/api/mic', { sdp: 'v=0' })).json(), { sdp: 'answer to v=0' });
  assert.strictEqual((await call('/api/mic', {})).status, 400);
  assert.strictEqual((await call('/api/say', { text: '' })).status, 400);
  assert.strictEqual((await call('/api/say', { text: '生日快樂' })).status, 200);
  assert.strictEqual((await call('/api/say', { text: '再一次' })).status, 409);
  const saved = fs.readFileSync(certFile, 'utf8');
  assert.strictEqual(fs.statSync(certFile).mode & 0o777, 0o600);
  const secure = await new Promise((done, fail) => {
    require('node:https').get({ host: '127.0.0.1', port: remote.securePort, path: '/', ca: JSON.parse(saved).cert, checkServerIdentity: () => undefined }, (res) => { res.resume(); done(res.statusCode); }).on('error', fail);
  });
  assert.strictEqual(secure, 200);
  const rebound = await new Promise((done) => {
    require('node:http').get(`${url}/api/state`, { headers: { 'x-ktv': '1', host: 'evil.example:80' } }, (res) => { res.resume(); done(res.statusCode); });
  });
  assert.strictEqual(rebound, 403);
  // Without the PIN nothing works. Ten wrong ones lock the phone until the host unlocks it.
  assert.strictEqual((await call('/api/state', null, { 'x-ktv': '1' })).status, 401);
  const guess = () => call('/api/add', { id: 'z' }, { 'x-ktv': '1', 'x-pin': '1000' });
  assert.deepStrictEqual(await (await guess()).json(), { left: 9 });
  assert.strictEqual((await call('/api/state')).status, 200);
  for (let i = 0; i < 9; i++) assert.strictEqual((await guess()).status, 401);
  assert.deepStrictEqual(remote.locked(), []);
  assert.strictEqual((await guess()).status, 429);
  const refused = await call('/api/state');
  assert.strictEqual(refused.status, 429);
  assert.ok((await refused.json()).wait > 890);
  const [{ address }] = remote.locked();
  remote.unlock(address);
  assert.strictEqual((await call('/api/state')).status, 200);
  for (let i = 0; i < 10; i++) await guess();
  remote.letIn(address);
  assert.strictEqual((await call('/api/state', null, { 'x-ktv': '1' })).status, 200);
  assert.strictEqual(added.length, 1);
});

test('the address is the real network first, then one shared by this computer', () => {
  const at = (address) => [{ family: 'IPv4', internal: false, address }];
  assert.deepStrictEqual(lanAddresses({ utun3: at('10.8.0.2'), bridge100: at('192.168.2.1'), en0: at('172.20.10.4') }), ['172.20.10.4', '192.168.2.1']);
  assert.deepStrictEqual(lanAddresses({ utun3: at('10.8.0.2') }), ['10.8.0.2']);
  assert.deepStrictEqual(lanAddresses({ en0: at('169.254.1.1') }), []);
});

test('the licence of every package that is delivered comes along', () => {
  const read = (name) => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
  const notices = read('licenses/THIRD-PARTY-NOTICES.txt');
  for (const [name, { dev, version }] of Object.entries(JSON.parse(read('package-lock.json')).packages)) {
    const short = name.replace(/.*node_modules\//, '');
    if (name && !dev) assert.ok(notices.includes(short.startsWith('onnxruntime') ? short : `${short} ${version}`), `${short} ${version} is not in licenses/THIRD-PARTY-NOTICES.txt`);
  }
  assert.match(require('../src/main/lyrics.js').WHO.headers['user-agent'], /^KTV\/\d+\.\d+\.\d+ \(https:/);
});

test('every text exists in every language, and the system language is matched', () => {
  require('../src/about.js');
  assert.strictEqual(Object.keys(LANGUAGES).length, 11);
  for (const [key, row] of Object.entries(TEXT)) assert.ok(row.length === 11 && row.every(Boolean), key);
  for (const code of Object.keys(LANGUAGES)) {
    const [purpose, points] = globalThis.about[code];
    assert.strictEqual(points.length, 22, code);
    if (code === 'zh-HK') { assert.ok(!/麥克風|網路|軟體/.test(JSON.stringify(globalThis.about[code]))); continue; } // made from zh-TW
    // The README says the same as the app.
    const readme = fs.readFileSync(path.join(__dirname, '..', code === 'en' ? 'README.md' : `docs/README.${code}.md`), 'utf8');
    for (const text of [purpose, ...points.flat()]) assert.ok(text && readme.includes(text), `${code}: ${text}`);
  }
  for (const [tags, want] of [[['zh-Hant-TW'], 'zh-TW'], [['zh-HK'], 'zh-HK'], [['zh-Hant-MO'], 'zh-HK'], [['zh-Hans-CN'], 'zh-CN'], [['pt-BR'], 'pt'], [['it-IT', 'fr-FR'], 'fr'], [['th'], 'en']]) {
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
