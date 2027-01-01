'use strict';
// Gathers what the Android app is made of into android/build: Node.js for
// Android, this app's code as one archive, its names and icons.
const { execFileSync } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { LANGUAGES, TEXT } = require('../src/i18n.js');
const { pageScript } = require('../src/web/page.js');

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

// Node.js for Android comes without the Unicode tables, so \p{L} is a syntax error there:
// the characters themselves take its place.
const CLASSES = {};
function spelledOut(name) {
  if (CLASSES[name]) return CLASSES[name];
  const like = new RegExp(`^\\p{${name}}$`, 'u'), ranges = [], hex = (c) => `\\u{${c.toString(16)}}`;
  for (let c = 0, from = -1; c <= 0x110000; c++) {
    const is = c < 0x110000 && !(c >= 0xd800 && c < 0xe000) && like.test(String.fromCodePoint(c));
    if (is && from < 0) from = c;
    if (!is && from >= 0) { ranges.push(from === c - 1 ? hex(from) : `${hex(from)}-${hex(c - 1)}`); from = -1; }
  }
  return (CLASSES[name] = ranges.join(''));
}
function withoutTables(folder) {
  for (const name of fs.readdirSync(folder)) {
    const file = path.join(folder, name), text = name.endsWith('.js') && fs.readFileSync(file, 'utf8');
    if (!text || !/\\p\{/.test(text)) continue;
    const out = text.replace(/\\p\{([LN])\}/g, (_, c) => spelledOut(c));
    if (/\\p\{/i.test(out)) throw new Error(`${name} needs Unicode tables that Android does not have`);
    fs.writeFileSync(file, out);
  }
}

function code() {
  const stage = clean(path.join(OUT, 'stage'));
  const copy = (name, filter) => fs.cpSync(path.join(ROOT, name), path.join(stage, name), { recursive: true, filter });
  copy('package.json');
  copy('LICENSE');
  copy('licenses');
  copy('src', (f) => !/[\\/]src[\\/]ai([\\/]|$)/.test(f));
  withoutTables(path.join(stage, 'src', 'main'));
  const unused = /fontawesome-free\/(js|less|scss|sprites|svgs|metadata|otfs)(\/|$)|opencc-js\/(dist\/esm|dist\/esm-lib|types)(\/|$)|\.(map|md|ts)$/;
  for (const name of packages()) copy(name, (f) => !unused.test(f.replaceAll('\\', '/')));
  fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'assets', 'page.js'), pageScript());
  fs.copyFileSync(path.join(__dirname, '..', 'src/dsp/ktv-processor.js'), path.join(OUT, 'assets', 'ktv-processor.js'));
  const zip = path.join(OUT, 'assets', 'app.zip');
  fs.rmSync(zip, { force: true });
  execFileSync('zip', ['-qrX9', zip, '.'], { cwd: stage });
  fs.rmSync(stage, { recursive: true });
}

function resources() {
  const res = clean(path.join(OUT, 'res'));
  const folders = { en: 'values', 'zh-TW': 'values-zh', 'zh-HK': 'values-zh-rHK', 'zh-CN': 'values-zh-rCN' };
  Object.keys(LANGUAGES).forEach((code, i) => {
    const dir = path.join(res, folders[code] || `values-${code}`);
    fs.mkdirSync(dir);
    fs.writeFileSync(path.join(dir, 'strings.xml'), `<?xml version="1.0" encoding="utf-8"?>\n<resources><string name="app_name">${TEXT.appName[i].replace(/&/g, '&amp;').replace(/'/g, "\\'")}</string></resources>\n`);
  });
  fs.mkdirSync(path.join(res, 'mipmap-xxxhdpi'));
  const logo = path.join(ROOT, 'src', 'ui', 'logo.png');
  fs.copyFileSync(logo, path.join(res, 'mipmap-xxxhdpi', 'ic_launcher.png'));
  // Launchers cut the icon to their own shape: the logo's background goes on around it.
  const write = (file, text) => { fs.mkdirSync(path.join(res, path.dirname(file)), { recursive: true }); fs.writeFileSync(path.join(res, file), `<?xml version="1.0" encoding="utf-8"?>\n${text}\n`); };
  fs.mkdirSync(path.join(res, 'drawable-nodpi'), { recursive: true });
  fs.copyFileSync(logo, path.join(res, 'drawable-nodpi', 'logo.png'));
  write('drawable/ic_front.xml', '<inset xmlns:android="http://schemas.android.com/apk/res/android" android:drawable="@drawable/logo" android:inset="12%" />');
  write('drawable/ic_back.xml', '<shape xmlns:android="http://schemas.android.com/apk/res/android"><solid android:color="#02001f" /></shape>');
  write('mipmap-anydpi-v26/ic_launcher.xml', '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@drawable/ic_back" /><foreground android:drawable="@drawable/ic_front" /></adaptive-icon>');
}

(async () => { await node(); code(); resources(); })().catch((e) => { console.error(e.message); process.exit(1); });
