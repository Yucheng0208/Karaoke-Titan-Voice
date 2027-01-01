'use strict';
// For the Android app: the song's script as one text, to run in YouTube's own page
// before anything else there. The page's rules allow no other files, so the sound
// processor is inside. `ktvPage` is the app's object in that page (see MainActivity).
const fs = require('node:fs');
const path = require('node:path');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const pageScript = () => `if (window.top === window) (() => {
const heard = {}, app = window.ktvPage;
Object.defineProperty(window, 'ktvHear', { value: (channel, args) => heard[channel]?.({ ports: [] }, ...args) });
const insertCSS = (text) => { const sheet = new CSSStyleSheet(); sheet.replaceSync(text); document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]; };
const require = () => ({ ipcRenderer: { on: (channel, fn) => { heard[channel] = fn; }, send: (channel, ...args) => app.send(JSON.stringify({ channel, args })) }, webFrame: { insertCSS } });
const ktvWorklet = URL.createObjectURL(new Blob([${JSON.stringify(read('dsp/ktv-processor.js'))}], { type: 'text/javascript' }));
${['party.js', 'styles.js', 'roll.js', 'preload/sharpen.js', 'preload/stage.js'].map(read).join('\n;\n')}
})();`;
module.exports = { pageScript };
