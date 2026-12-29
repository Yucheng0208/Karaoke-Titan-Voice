'use strict';
// Downloads the Spleeter 2-stem models (MIT, https://github.com/deezer/spleeter)
// as converted to ONNX by the sherpa-onnx project.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');

const NAME = 'sherpa-onnx-spleeter-2stems-fp16';
const URL = `https://github.com/k2-fsa/sherpa-onnx/releases/download/source-separation-models/${NAME}.tar.bz2`;
const SHA256 = 'd54561979bd2e08a51e7dbd99ac36bb47564e089eefd403636dbca93e811bba2';
const dir = path.join(__dirname, '..', 'models');
const files = ['vocals.fp16.onnx', 'accompaniment.fp16.onnx'];

if (files.every((f) => fs.existsSync(path.join(dir, f)))) process.exit(0);
fs.mkdirSync(dir, { recursive: true });
const archive = path.join(dir, 'models.tar.bz2');
console.log('Downloading the vocal separation models (35 MB)...');
execFileSync('curl', ['-fsSL', '--retry', '3', '-o', archive, URL], { stdio: 'inherit' });
const actual = createHash('sha256').update(fs.readFileSync(archive)).digest('hex');
if (actual !== SHA256) {
  fs.rmSync(archive);
  throw new Error(`Model checksum mismatch: ${actual}`);
}
// Windows' own tar unpacks bzip2 by itself; the one that comes with Git does not.
const tar = process.platform === 'win32' ? path.join(process.env.SystemRoot, 'System32', 'tar.exe') : 'tar';
execFileSync(tar, ['-xjf', archive, '-C', dir, '--strip-components=1', ...files.map((f) => `${NAME}/${f}`)]);
fs.rmSync(archive);
