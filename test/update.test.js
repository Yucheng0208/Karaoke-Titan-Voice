'use strict';
const test = require('node:test');
const assert = require('node:assert');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { newer, findUpdate, download, install } = require('../src/main/update.js');

const names = ['KTV-0.10.0-arm64.dmg', 'KTV-0.10.0-linux-amd64.deb', 'KTV-0.10.0-linux-x86_64.AppImage', 'KTV-0.10.0-windows-x64-setup.exe', 'KTV-0.10.0-x64.dmg'];
const body = Buffer.from('installer');
const digest = `sha256:${crypto.createHash('sha256').update(body).digest('hex')}`;
const release = (tag, change = {}) => async () => Response.json({ tag_name: tag, assets: names.map((name) => ({ name, size: body.length, digest, browser_download_url: `https://github.com/x/${name}`, ...change })) });

test('compares versions by number', () => {
  assert.ok(newer('v0.10.0', '0.9.9') && newer('1.0.0', '0.99.0'));
  assert.ok(!newer('v0.9.0', '0.9.0') && !newer('0.9.0', '0.10.0'));
});

test('picks the installer for this computer', async () => {
  const pick = async (platform, arch, appImage) => (await findUpdate(release('v0.10.0'), '0.9.0', { platform, arch, appImage })).name.slice('KTV-0.10.0-'.length);
  assert.strictEqual(await pick('darwin', 'arm64'), 'arm64.dmg');
  assert.strictEqual(await pick('darwin', 'x64'), 'x64.dmg');
  assert.strictEqual(await pick('win32', 'x64'), 'windows-x64-setup.exe');
  assert.strictEqual(await pick('linux', 'x64'), 'linux-amd64.deb');
  assert.strictEqual(await pick('linux', 'x64', '/home/a/KTV.AppImage'), 'linux-x86_64.AppImage');
  const mac = { platform: 'darwin', arch: 'arm64' };
  assert.strictEqual(await findUpdate(release('v0.10.0'), '0.10.0', mac), null);
  await assert.rejects(findUpdate(release('v0.10.0', { digest: null }), '0.9.0', mac), 'nothing to check it against');
  await assert.rejects(findUpdate(release('v0.10.0', { browser_download_url: 'https://evil.com/x' }), '0.9.0', mac));
  await assert.rejects(findUpdate(async () => new Response('', { status: 403 }), '0.9.0', mac));
});

test('keeps only an undamaged download, and replaces an AppImage with it', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ktv-update-'));
  t.after(() => fs.rmSync(dir, { recursive: true }));
  const appImage = path.join(dir, 'KTV.AppImage'), computer = { platform: 'linux', arch: 'x64', appImage };
  fs.writeFileSync(appImage, 'old');
  const update = await findUpdate(release('v0.10.0'), '0.9.0', computer);
  await assert.rejects(download(async () => new Response('something else'), update, path.join(dir, 'a')), /damaged/);
  assert.deepStrictEqual(fs.readdirSync(path.join(dir, 'a')), []);
  const steps = [];
  const file = await download(async () => new Response(body), update, path.join(dir, 'a'), (p) => steps.push(p));
  assert.strictEqual(steps.at(-1), 1);
  let again = null;
  await install(file, computer, { app: { relaunch: (options) => { again = options.execPath; } } });
  assert.strictEqual(fs.readFileSync(appImage, 'utf8'), 'installer');
  assert.ok(fs.statSync(appImage).mode & 0o100);
  assert.strictEqual(again, appImage);
});
