// Writes the download page into the folder given: node site/make.js _site
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..'), out = path.resolve(process.argv[2] || '_site');
const { version } = require('../package.json');
const { TEXT, LANGUAGES } = require('../src/i18n.js');
const words = require('./words.js');

const repo = 'https://github.com/Yucheng0208/Karaoke-Titan-Voice';
const icon = (name, kind = 'solid') => {
  const svg = fs.readFileSync(path.join(root, 'node_modules/@fortawesome/fontawesome-free/svgs', kind, `${name}.svg`), 'utf8');
  return `<svg aria-hidden="true" viewBox="${svg.match(/viewBox="([^"]+)"/)[1]}"><path d="${svg.match(/ d="([^"]+)"/)[1]}"/></svg>`;
};
const names = Object.fromEntries(Object.keys(LANGUAGES).map((code, i) => [code, { ...words[code], name: TEXT.appName[i], label: LANGUAGES[code] }]));
const page = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8')
  .replace(/\{\{icon:([\w-]+)(?::(\w+))?\}\}/g, (_, name, kind) => icon(name, kind))
  .replaceAll('{{repo}}', repo).replaceAll('{{version}}', version)
  .replace('{{words}}', () => JSON.stringify(names).replace(/</g, '\\u003c'));

fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), page);
for (const [from, to] of [['src/ui/logo.png', 'logo.png'], ['docs/images/preparing.png', 'screen.png'], ['docs/images/phone.png', 'phone.png']]) fs.copyFileSync(path.join(root, from), path.join(out, to));
console.log(`Download page for ${version} in ${out}`);
