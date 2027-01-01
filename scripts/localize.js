'use strict';
// Writes the macOS files that give the app its own name in each language.
const fs = require('node:fs');
const path = require('node:path');
const { LANGUAGES, translate } = require('../src/i18n.js');

const folders = { 'zh-TW': 'zh_TW', 'zh-HK': 'zh_HK', 'zh-CN': 'zh_CN', pt: 'pt_BR' };
for (const code of Object.keys(LANGUAGES)) {
  const dir = path.join(__dirname, '..', 'build', 'localized', `${folders[code] || code}.lproj`);
  const name = translate(code, 'appName');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'InfoPlist.strings'), `CFBundleDisplayName = "${name}";\nCFBundleName = "${name}";\n`);
}
