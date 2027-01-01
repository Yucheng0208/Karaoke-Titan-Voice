'use strict';
// KTV in a browser: the same app logic as the desktop version, with this server
// in place of Electron. One page at a time is the karaoke screen; phones use
// their own page (see ../main/remote.js).
const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const https = require('node:https');
const Module = require('node:module');
const net = require('node:net');
const path = require('node:path');
const { Readable } = require('node:stream');
const { pathToFileURL } = require('node:url');
const { WebSocketServer } = require('ws');
const { pack, unpack } = require('./pack.js');

const load = Module._load;
Module._load = (name, ...rest) => (name === 'electron' ? require('./electron.js') : load(name, ...rest));
const { app, ipcMain, page, handlers } = require('./electron.js');

const ROOT = path.join(__dirname, '..', '..');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', mp3: 'audio/mpeg', woff2: 'font/woff2' };
const FILES = /^\/(src\/(ui\/[\w./-]+|dsp\/[\w-]+|web\/(bridge|frame|pack)|preload\/(stage|sharpen)|[\w-]+)\.(js|css|png|mp3)|node_modules\/@fortawesome\/fontawesome-free\/(css\/(fontawesome|solid)\.min\.css|webfonts\/fa-solid-900\.woff2))$/;
const { KTV_PASSWORD: password = '', KTV_ADDRESS: address = '', KTV_HOST: only = '' } = process.env; // KTV_HOST: for the Android app, which serves only itself

const warmupFolder = () => path.join(app.getPath('videos'), 'KTV');
const digest = (s) => crypto.createHash('sha256').update(s).digest();

// Only under a known name: other web sites must not reach this one by pointing
// their own name here, nor connect to it from their pages.
function allowed({ headers }) {
  const host = (headers.host || '').replace(/:\d+$/, '').replace(/^\[|\]$/g, '');
  if (host !== 'localhost' && host !== address && !net.isIP(host)) return 403;
  if (headers.origin && new URL(headers.origin).host !== headers.host) return 403;
  if (!password) return 200;
  const given = Buffer.from((headers.authorization || '').replace(/^Basic /, ''), 'base64').toString().replace(/^[^:]*:/, '');
  return crypto.timingSafeEqual(digest(given), digest(password)) ? 200 : 401;
}

// The scripts come first, to hear the song start.
const songFrame = (kind, body) => `<!DOCTYPE html><meta charset="utf-8"><script>globalThis.ktvWeb = ${JSON.stringify(kind)};globalThis.ktvAtOnce = ${Boolean(process.env.KTV_NO_AI)}</script>
${['src/web/frame', 'src/party', 'src/styles', 'src/roll', 'src/preload/sharpen', 'src/preload/stage'].map((f) => `<script src="/${f}.js"></script>`).join('\n')}
${body}`;

async function answer(req) {
  const { pathname } = new URL(req.url, 'http://ktv');
  const range = req.headers.range;
  const own = (url) => handlers.get('ktv')(new Request(url, range ? { headers: { range } } : {}));
  const html = (text) => new Response(text, { headers: { 'content-type': 'text/html; charset=utf-8' } });
  if (pathname === '/') {
    const text = fs.readFileSync(path.join(ROOT, 'src/ui/index.html'), 'utf8');
    return html(text.replace('<head>', '<head>\n  <base href="/src/ui/">').replace(/ {2}<script /, '  <script src="../web/pack.js"></script>\n  <script src="../web/bridge.js"></script>\n$&'));
  }
  if (FILES.test(pathname) && !pathname.includes('..')) {
    const file = path.join(ROOT, pathname);
    if (fs.existsSync(file)) return new Response(fs.readFileSync(file), { headers: { 'content-type': `${TYPES[pathname.split('.').pop()]}` } });
  }
  if (pathname === '/ktv-processor.js' || /^\/(ads|songs)\//.test(pathname)) return own(`ktv://app${pathname}`);
  if (pathname.startsWith('/play/')) {
    const res = await own(`ktv://app${pathname}`);
    return res.ok ? html(songFrame('own', (await res.text()).replace('<!DOCTYPE html>', ''))) : res;
  }
  if (/^\/youtube\/[\w-]{11}$/.test(pathname)) return html(songFrame('youtube', '<style>html, body, #player { margin: 0; width: 100%; height: 100%; background: #000; border: 0; }</style><div id="player"></div>'));
  if (pathname.startsWith('/warmup/')) {
    const { mediaIn, serveFile } = require('../main/folder.js');
    const name = decodeURIComponent(pathname.slice(8));
    if (mediaIn(warmupFolder()).includes(name)) return serveFile(path.join(warmupFolder(), name), range);
  }
  return new Response(null, { status: 404 });
}

async function handle(req, res) {
  const status = allowed(req);
  if (status !== 200) {
    res.writeHead(status, status === 401 ? { 'www-authenticate': 'Basic realm="KTV"' } : {});
    res.end();
    return;
  }
  try {
    const found = req.method === 'GET' ? await answer(req) : new Response(null, { status: 405 });
    res.writeHead(found.status, { ...Object.fromEntries(found.headers), 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'x-frame-options': 'SAMEORIGIN', 'referrer-policy': 'strict-origin-when-cross-origin' });
    if (found.body) Readable.fromWeb(found.body).on('error', () => res.destroy()).pipe(res); else res.end();
  } catch (e) {
    console.error('Request failed:', e.message);
    if (res.headersSent) res.destroy(); else { res.writeHead(400); res.end(); }
  }
}

// --- The connected page. A new one takes over from the last. ---------------------

let connected = null;
const running = new Map(); // code sent to YouTube's page, waiting for its answer
let runs = 0;
function sendJson(message) {
  if (connected?.readyState !== 1) return;
  // Addresses that only mean something inside the desktop app.
  const files = pathToFileURL(path.join(warmupFolder(), '/')).href;
  connected.send(JSON.stringify(message).replaceAll('ktv://app/', '/').replaceAll(files.endsWith('/') ? files : `${files}/`, '/warmup/'));
}

function connect(socket) {
  connected?.close(4000);
  connected = socket;
  page.send = sendJson;
  page.run = (code, n) => new Promise((done, fail) => {
    const id = ++runs, timer = setTimeout(() => { running.delete(id); fail(new Error('No answer from the page')); }, 5000);
    running.set(id, (value) => { clearTimeout(timer); running.delete(id); done(value); });
    sendJson({ run: id, code, n });
  });
  page.sendSound = (m) => { if (connected?.readyState === 1) connected.send(pack(m)); };
  socket.on('close', () => { if (connected === socket) connected = null; });
  socket.on('message', async (data, binary) => {
    if (connected !== socket) return;
    if (binary) { page.toAi?.(unpack(data)); return; }
    let m;
    try { m = JSON.parse(data); } catch { return; }
    const { window: win, stages } = page;
    if (m.hello) {
      if (Array.isArray(m.hello)) page.languages = m.hello.map(String).slice(0, 10);
      for (const { shown, webContents: { url, n } } of stages) { sendJson({ n, visible: shown }); if (url) sendJson({ n, load: url }); }
    }
    if (m.pointer) page.pointer = { x: page.pointer.x ? 0 : 99, y: 0 };
    if (m.ran) running.get(m.ran)?.(m.value);
    if (m.leftFullScreen) win.emit('leave-full-screen');
    if (typeof m.channel !== 'string' || !/^(ui|stage):[\w-]+$/.test(m.channel)) return;
    const sender = m.channel.startsWith('ui:') ? win.webContents : stages[m.n === 1 && stages[1] ? 1 : 0].webContents;
    const args = Array.isArray(m.args) ? m.args : [];
    try {
      if (m.ask) sendJson({ answer: m.ask, value: await ipcMain.handlers.get(m.channel)?.({ sender }, ...args) });
      else ipcMain.emit(m.channel, { sender }, ...args);
    } catch (e) { console.error(`${m.channel}:`, e); }
  });
}

async function start({ port = Number(process.env.KTV_PORT || 8080) } = {}) {
  fs.mkdirSync(app.getPath('userData'), { recursive: true });
  const main = require('../main/main.js');
  const { certificate } = require('../main/remote.js');
  const sockets = new WebSocketServer({ noServer: true, maxPayload: 4e6 });
  sockets.on('connection', connect);
  const upgrade = (req, socket, head) => {
    socket.on('error', () => {});
    if (req.url !== '/socket' || !req.headers.origin || allowed(req) !== 200) { socket.end('HTTP/1.1 403 Forbidden\r\n\r\n'); return; }
    sockets.handleUpgrade(req, socket, head, (ws) => sockets.emit('connection', ws));
  };
  const servers = [http.createServer(handle), ...(only ? [] : [https.createServer(await certificate(path.join(app.getPath('userData'), 'phone-certificate.json')), handle)])];
  await Promise.all(servers.map((s, i) => new Promise((ready, fail) => { s.on('upgrade', upgrade).on('error', fail).listen({ port: port && port + i, ...(only && { host: only }) }, ready); })));
  console.log(`KTV is ready: http://localhost:${servers[0].address().port}`);
  return { main, port: servers[0].address().port, close: () => servers.forEach((s) => s.close()) };
}

if (require.main === module) {
  start().catch((e) => { console.error(e); process.exit(1); });
  for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => { app.emit('before-quit'); process.exit(0); });
}
module.exports = { start };
