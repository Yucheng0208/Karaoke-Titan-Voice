'use strict';
// Song requests from phones: anyone on the same network who opens the address
// can take part. Requests must come from this server's own page, so that other
// web sites open in a browser on the network cannot send any.
const http = require('node:http');
const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');

const SRC = path.join(__dirname, '..');

function lanAddress() {
  const found = Object.entries(os.networkInterfaces()).flatMap(([name, list]) => list
    .filter((a) => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.'))
    .map((a) => ({ name, address: a.address })));
  // Prefer real Wi-Fi / Ethernet over VPN and virtual machine interfaces.
  return (found.find((a) => /^(en|eth|wl)/.test(a.name)) || found[0])?.address || null;
}

// api: { state(), search(query), add(song), command(name, value) }
function startRemote(api, port = 8686) {
  // A custom header cannot be sent across sites without permission, and an IP
  // address as the host rules out names that were pointed here (DNS rebinding).
  const fromOwnPage = ({ headers }) => headers['x-ktv'] === '1' && /^[\d.]+(:\d+)?$/.test(headers.host || '');
  const files = {
    '/': ['remote/index.html', 'text/html'],
    '/i18n.js': ['i18n.js', 'text/javascript'],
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
  const server = http.createServer(async (req, res) => {
    const send = (status, body, type = 'application/json') => {
      res.writeHead(status, { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff' });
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
      if (req.method === 'GET' && pathname === '/api/state') return send(200, api.state());
      if (req.method !== 'POST') return send(405, {});
      const body = await readJson(req);
      if (pathname === '/api/search') return send(200, await api.search(String(body.query || '').slice(0, 200)));
      if (pathname === '/api/add') return send(api.add(body) ? 200 : 400, {});
      if (pathname === '/api/command') return send(api.command(body.name, body.value) ? 200 : 400, {});
      return send(404, {});
    } catch {
      return res.headersSent ? res.end() : send(400, {});
    }
  });
  return new Promise((resolve, reject) => {
    server.once('error', (e) => {
      if (e.code === 'EADDRINUSE' && port !== 0) { port = 0; server.listen(0); } else reject(e);
    });
    server.on('listening', () => resolve({
      close: () => server.close(),
      url: () => { const ip = lanAddress(); return ip && `http://${ip}:${server.address().port}`; },
    }));
    server.listen(port);
  });
}

module.exports = { startRemote };
