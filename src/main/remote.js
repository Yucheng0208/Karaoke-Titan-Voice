'use strict';
// Song requests from phones: anyone on the same network who opens the address
// can take part, with the PIN shown on the computer's screen. Requests must come from this server's own page, so that other
// web sites open in a browser on the network cannot send any.
const { randomInt } = require('node:crypto');
const http = require('node:http');
const https = require('node:https');
const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');

const TRIES = 10;
const LOCK = 15 * 60000;
const SRC = path.join(__dirname, '..');

// Addresses that phones may reach, at most two: real Wi-Fi or Ethernet (also a
// phone's hotspot), then the network that this computer shares itself. VPN and
// virtual machine interfaces only count when there is nothing else.
function lanAddresses(interfaces = os.networkInterfaces()) {
  const found = Object.entries(interfaces).flatMap(([name, list]) => list
    .filter((a) => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.'))
    .map((a) => ({ name, address: a.address })));
  const real = [/^(en|eth|wl)/, /^bridge1\d\d$/].flatMap((kind) => found.filter((a) => kind.test(a.name)));
  return (real.length ? real : found.slice(0, 1)).slice(0, 2).map((a) => a.address);
}

// Browsers only allow a phone's microphone on https, so the same page is also
// served with a certificate made here. It is kept: phones accept it once.
async function certificate(file) {
  try {
    const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (saved.until > Date.now()) return saved;
  } catch { /* none yet */ }
  const until = Date.now() + 800 * 86400000;
  const { private: key, cert } = await require('selfsigned').generate([{ name: 'commonName', value: 'KTV' }], {
    keySize: 2048, algorithm: 'sha256', notAfterDate: new Date(until),
    extensions: [{ name: 'subjectAltName', altNames: [{ type: 2, value: 'ktv.local' }] }, { name: 'extKeyUsage', serverAuth: true }],
  });
  const made = { key, cert, until };
  fs.writeFileSync(file, JSON.stringify(made), { mode: 0o600 });
  return made;
}

// Listens on the wanted port, or any free one when it is taken.
function listen(server, port) {
  return new Promise((resolve, reject) => {
    server.on('error', (e) => {
      if (e.code === 'EADDRINUSE' && port !== 0) { port = 0; server.listen(0); } else reject(e);
    });
    server.on('listening', () => resolve(server.address().port));
    server.listen(port);
  });
}

// api: { state(), search(query), add(song), say(message), game(turn), command(name, value), mic(offer) }
async function startRemote(api, { port = 8686, certFile, pin = String(randomInt(10000)).padStart(4, '0') } = {}) {
  // Ten wrong PINs from one phone and it has to wait, unless the host unlocks it.
  const said = new Map(); // when each phone last sent a message for the screen
  const welcome = new Set(); // addresses let in without the PIN
  const wrong = new Map(); // address: { count, until, device }
  const recent = (from) => { const w = wrong.get(from); if (w?.until > Date.now()) return w; wrong.delete(from); return null; };
  const locked = () => [...wrong.keys()].filter((from) => recent(from)?.count >= TRIES)
    .map((address) => ({ address, device: wrong.get(address).device, until: wrong.get(address).until }));
  // Null when the PIN is right, otherwise the answer to send.
  const refusal = ({ headers, socket }) => {
    const from = socket.remoteAddress.replace('::ffff:', ''), tries = recent(from);
    if (welcome.has(from)) return null;
    if (!(tries?.count >= TRIES)) {
      if (headers['x-pin'] === pin) { wrong.delete(from); return null; }
      if (!headers['x-pin']) return [401, {}];
      const count = (tries?.count || 0) + 1;
      if (wrong.size > 1000) wrong.clear();
      wrong.set(from, { count, until: Date.now() + LOCK, device: /iPhone|iPad|Android/.exec(headers['user-agent'])?.[0] || '' });
      if (count < TRIES) return [401, { left: TRIES - count }];
      api.onLock?.();
    }
    return [429, { wait: Math.ceil((wrong.get(from).until - Date.now()) / 1000) }];
  };
  let securePort = 0;
  // A custom header cannot be sent across sites without permission, and an IP
  // address as the host rules out names that were pointed here (DNS rebinding).
  const fromOwnPage = ({ headers }) => headers['x-ktv'] === '1' && /^[\d.]+(:\d+)?$/.test(headers.host || '');
  const files = {
    '/': ['remote/index.html', 'text/html'],
    '/i18n.js': ['i18n.js', 'text/javascript'],
    '/party.js': ['party.js', 'text/javascript'],
    '/gameview.js': ['gameview.js', 'text/javascript'],
    '/game.css': ['game.css', 'text/css'],
    '/effects.js': ['effects.js', 'text/javascript'],
    '/roll.js': ['roll.js', 'text/javascript'],
    '/reorder.js': ['reorder.js', 'text/javascript'],
    '/logo.png': ['ui/logo.png', 'image/png'],
    ...Object.fromEntries([['css/fontawesome.min.css', 'text/css'], ['css/solid.min.css', 'text/css'], ['webfonts/fa-solid-900.woff2', 'font/woff2']]
      .map(([file, type]) => [`/icons/${file}`, [`../node_modules/@fortawesome/fontawesome-free/${file}`, type]])),
    '/theme.js': ['theme.js', 'text/javascript'],
  };
  const readJson = async (req) => {
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 10000) throw new Error('Body too large');
    }
    return JSON.parse(body);
  };
  const handle = async (req, res) => {
    const send = (status, body, type = 'application/json') => {
      res.writeHead(status, { 'content-type': type.startsWith('text/') || type.endsWith('json') ? `${type}; charset=utf-8` : type, 'cache-control': 'no-store', 'referrer-policy': 'strict-origin-when-cross-origin', 'x-content-type-options': 'nosniff' });
      res.end(type === 'application/json' ? JSON.stringify(body) : body);
    };
    try {
      const { pathname } = new URL(req.url, 'http://ktv');
      if (req.method === 'GET' && Object.hasOwn(files, pathname)) {
        const [file, type] = files[pathname];
        return send(200, fs.readFileSync(path.join(SRC, file)), type);
      }
      if (!pathname.startsWith('/api/')) return send(404, {});
      if (!fromOwnPage(req)) return send(403, {});
      const refused = refusal(req);
      if (refused) return send(...refused);
      if (req.method === 'GET' && pathname === '/api/state') return send(200, { ...api.state(), securePort });
      if (req.method !== 'POST') return send(405, {});
      const body = await readJson(req);
      if (pathname === '/api/search') return send(200, await api.search(String(body.query || '').slice(0, 200)));
      if (pathname === '/api/add') {
        const done = await api.add(body);
        return send(done ? 200 : 400, done?.imported ? done : {});
      }
      if (pathname === '/api/game') return send(200, api.game(body));
      if (pathname === '/api/say') {
        const from = req.socket.remoteAddress;
        if (Date.now() - (said.get(from) || 0) < 3000) return send(409, {});
        if (!api.say(body)) return send(400, {});
        said.set(from, Date.now());
        return send(200, {});
      }
      if (pathname === '/api/mic') return send(200, { sdp: await api.mic(String(body.sdp || '')) });
      if (pathname === '/api/command') return send(api.command(body.name, body.value) ? 200 : 400, {});
      return send(404, {});
    } catch {
      return res.headersSent ? res.end() : send(400, {});
    }
  };
  const servers = [http.createServer(handle)];
  const openPort = await listen(servers[0], port);
  if (certFile) {
    try {
      const secure = https.createServer(await certificate(certFile), handle);
      securePort = await listen(secure, port && port + 1);
      servers.push(secure);
    } catch (e) { console.error('Phone microphones are off:', e.message); }
  }
  return {
    close: () => servers.forEach((s) => s.close()),
    // In a container the computer's own address has to be told.
    urls: () => (process.env.KTV_ADDRESS ? [process.env.KTV_ADDRESS] : lanAddresses()).map((ip) => `http://${ip}:${openPort}`),
    pin,
    locked,
    unlock: (address) => wrong.delete(address),
    letIn: (address) => { if (wrong.delete(address)) welcome.add(address); },
    securePort,
  };
}

module.exports = { lanAddresses, startRemote, certificate };
