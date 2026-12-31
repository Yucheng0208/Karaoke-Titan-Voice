'use strict';
// Finds a newer release on GitHub, downloads the installer for this computer and
// starts it. What was downloaded must match the checksum that GitHub lists.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { homepage } = require('../../package.json');

const LATEST = `${homepage.replace('https://github.com/', 'https://api.github.com/repos/')}/releases/latest`;

// Is version `a` later than `b`?
function newer(a, b) {
  const [x, y] = [a, b].map((v) => String(v).replace(/^v/, '').split('.').map(Number));
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
}

function fileFor(assets, { platform, arch, appImage }) {
  const end = platform === 'darwin' ? `-${arch}.dmg` : arch !== 'x64' ? null
    : platform === 'win32' ? '-setup.exe' : platform === 'linux' ? (appImage ? '.AppImage' : '.deb') : null;
  return end && assets.find((a) => a.name.endsWith(end));
}

// { version, name, url, size, sha256 }, or null when this is the latest version.
async function findUpdate(fetch, current, computer) {
  const res = await fetch(LATEST, { headers: { accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const { tag_name: tag, assets = [] } = await res.json();
  if (!/^v\d+\.\d+\.\d+$/.test(tag) || !newer(tag, current)) return null;
  const file = fileFor(assets, computer);
  const sha256 = /^sha256:([0-9a-f]{64})$/.exec(file?.digest || '')?.[1];
  if (!sha256 || !/^[\w.-]+$/.test(file.name) || !file.browser_download_url.startsWith('https://github.com/')) throw new Error('No installer for this computer');
  return { version: tag.slice(1), name: file.name, url: file.browser_download_url, size: file.size, sha256 };
}

// Saves the installer in `dir` and returns its path.
async function download(fetch, update, dir, progress = () => {}) {
  fs.mkdirSync(dir, { recursive: true });
  const target = path.join(dir, update.name), part = `${target}.part`;
  const res = await fetch(update.url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const hash = crypto.createHash('sha256'), file = await fs.promises.open(part, 'w');
  try {
    let done = 0;
    for await (const chunk of res.body) {
      hash.update(chunk);
      await file.writeFile(chunk);
      done += chunk.length;
      progress(Math.min(1, done / update.size));
    }
  } finally { await file.close(); }
  if (hash.digest('hex') !== update.sha256) { fs.rmSync(part, { force: true }); throw new Error('The download is damaged'); }
  fs.renameSync(part, target);
  return target;
}

// Starts the installer. The app has to quit right after.
async function install(file, { platform, appImage }, { app, shell }) {
  if (platform === 'win32') {
    // Installs over this version without questions and starts the new one.
    spawn(file, ['--updated', '/S', '--force-run'], { detached: true, stdio: 'ignore' }).unref();
  } else if (platform === 'linux' && appImage) {
    // Next to the old one first, so that it is replaced in one step.
    const fresh = `${appImage}.new`;
    fs.copyFileSync(file, fresh);
    fs.chmodSync(fresh, 0o755);
    fs.renameSync(fresh, appImage);
    app.relaunch({ execPath: appImage, args: [] });
  } else {
    // macOS replaces only apps of registered developers by themselves.
    const problem = await shell.openPath(file);
    if (problem) throw new Error(problem);
  }
}

module.exports = { newer, fileFor, findUpdate, download, install };
