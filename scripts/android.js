'use strict';
// Gathers what the Android app is made of into android/build: Node.js for
// Android, this app's code as one archive, its names and icons.
const { execFileSync } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { LANGUAGES, TEXT } = require('../src/i18n.js');

const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'android', 'build');
// Node.js 18 as a library, from the nodejs-mobile project (MIT).
const NODE = 'https://registry.npmjs.org/nodejs-mobile-react-native/-/nodejs-mobile-react-native-18.20.4.tgz';
const NODE_SHA512 = 'Lba5nYNwEbw+K9WQnxcyY/9Beagw+NIVbyrCU6burCJZ1p1iKxSXTp5rctgvRxzQb4ARY0r9Uy1k7Dseb1FhVw==';
const ABIS = ['arm64-v8a', 'armeabi-v7a', 'x86_64'];

const clean = (dir) => { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); return dir; };
const tar = (...args) => execFileSync('tar', args, { stdio: 'inherit' });

async function node() {
  const to = path.join(OUT, 'node');
  if (fs.existsSync(path.join(to, 'lib', 'x86_64', 'libnode.so'))) return;
  const res = await fetch(NODE);
  if (!res.ok) throw new Error(`Node.js for Android: HTTP ${res.status}`);
  const data = Buffer.from(await res.arrayBuffer());
  if (crypto.createHash('sha512').update(data).digest('base64') !== NODE_SHA512) throw new Error('Node.js for Android is not the expected file');
  const temp = clean(path.join(OUT, 'download'));
  fs.writeFileSync(path.join(temp, 'node.tgz'), data);
  tar('-xzf', path.join(temp, 'node.tgz'), '-C', temp);
  const from = path.join(temp, 'package', 'android', 'libnode');
  clean(to);
  fs.renameSync(path.join(from, 'bin'), path.join(to, 'lib'));
  fs.renameSync(path.join(from, 'include', 'node'), path.join(to, 'include'));
  fs.rmSync(temp, { recursive: true });
}

// The packages that the web version needs, without those for computers only.
function packages() {
  const lock = JSON.parse(fs.readFileSync(path.join(ROOT, 'package-lock.json'), 'utf8')).packages, found = new Set();
  const add = (name, from) => {
    // As Node.js looks for it: beside the package that asks, then further out.
    for (let at = from; ; at = at.includes('/node_modules/') ? at.slice(0, at.lastIndexOf('/node_modules/')) : '') {
      const key = `${at ? `${at}/` : ''}node_modules/${name}`;
      if (lock[key]) {
        if (found.has(key)) return;
        found.add(key);
        Object.keys(lock[key].dependencies || {}).forEach((n) => add(n, key));
        return;
      }
      if (!at) throw new Error(`Package not found: ${name}`);
    }
  };
  Object.keys(lock[''].dependencies).filter((n) => n !== 'onnxruntime-node').forEach((n) => add(n, ''));
  return [...found];
}

function code() {
  const stage = clean(path.join(OUT, 'stage'));
  const copy = (name, filter) => fs.cpSync(path.join(ROOT, name), path.join(stage, name), { recursive: true, filter });
  copy('package.json');
  copy('LICENSE');
  copy('licenses');
  copy('src', (f) => !/[\\/]src[\\/]ai([\\/]|$)/.test(f));
  const unused = /fontawesome-free\/(js|less|scss|sprites|svgs|metadata|otfs)(\/|$)|opencc-js\/(dist\/esm|dist\/esm-lib|types)(\/|$)|\.(map|md|ts)$/;
  for (const name of packages()) copy(name, (f) => !unused.test(f.replaceAll('\\', '/')));
  fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
  const zip = path.join(OUT, 'assets', 'app.zip');
  fs.rmSync(zip, { force: true });
  execFileSync('zip', ['-qrX9', zip, '.'], { cwd: stage });
  fs.rmSync(stage, { recursive: true });
}

function resources() {
  const res = clean(path.join(OUT, 'res'));
  const folders = { en: 'values', 'zh-TW': 'values-zh', 'zh-CN': 'values-zh-rCN' };
  Object.keys(LANGUAGES).forEach((code, i) => {
    const dir = path.join(res, folders[code] || `values-${code}`);
    fs.mkdirSync(dir);
    fs.writeFileSync(path.join(dir, 'strings.xml'), `<?xml version="1.0" encoding="utf-8"?>\n<resources><string name="app_name">${TEXT.appName[i].replace(/&/g, '&amp;').replace(/'/g, "\\'")}</string></resources>\n`);
  });
  fs.mkdirSync(path.join(res, 'mipmap-xxxhdpi'));
  fs.copyFileSync(path.join(ROOT, 'src', 'ui', 'logo.png'), path.join(res, 'mipmap-xxxhdpi', 'ic_launcher.png'));
}

(async () => { await node(); code(); resources(); })().catch((e) => { console.error(e.message); process.exit(1); });
