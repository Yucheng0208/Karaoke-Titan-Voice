'use strict';
// In the browser: what the desktop version's preload script and window do.
(function () {
  // Sound processing and microphones only work on https or on localhost.
  if (!window.isSecureContext) {
    location.replace(`https://${location.hostname}:${Number(location.port || 80) + 1}/`);
    return;
  }
  const android = window.ktvAndroid; // the Android app, see ../../android
  const listeners = {}, asked = new Map();
  if (android) document.addEventListener('DOMContentLoaded', () => { document.querySelector('[data-t=openFolder]').dataset.t = 'addFiles'; });
  let socket, turn = 0, over = false, hearing = 0;
  // The song's page, and a second one where the next song loads behind it.
  const places = [0, 1].map((n) => ({ n, frame: null, visible: n === 0, apart: false, place: '' }));
  const post = (message) => { if (socket?.readyState === 1) socket.send(JSON.stringify(message)); };
  const listen = (channel) => (fn) => { listeners[channel] = (...args) => fn(...args); };
  const send = (channel, ...args) => post({ channel, args });
  const ask = (channel, ...args) => new Promise((done) => { asked.set(++turn, done); post({ channel, args, ask: turn }); });
  const show = ({ frame, visible }) => { if (frame) Object.assign(frame.style, visible ? { opacity: 1, pointerEvents: 'auto' } : { opacity: 0, pointerEvents: 'none' }); };

  // In the Android app YouTube's own page lies over #slot, in a view of its own. Panels
  // that cover the picture on small screens get their room from it.
  // `apart`: whether the song is in that view.
  const toView = (n, message) => android.stage(JSON.stringify({ n, ...message }));
  function putView(at) {
    if (!at.apart) return;
    const slot = document.getElementById('slot').getBoundingClientRect();
    let { left, right } = slot;
    for (const el of document.querySelectorAll('.panel, aside')) {
      const r = el.getBoundingClientRect();
      if (!r.width || r.right <= left || r.left >= right) continue;
      if (r.left <= left) left = r.right; else right = r.left;
    }
    const room = right - left > 120 && slot.height > 40, seen = visualViewport;
    const next = { shown: room && at.visible, ...(room && { x: left - seen.offsetLeft, y: slot.top - seen.offsetTop, width: right - left, height: slot.height, across: seen.width }) };
    if (JSON.stringify(next) !== at.place) { at.place = JSON.stringify(next); toView(at.n, { place: next }); }
  }
  if (android) setInterval(() => places.forEach(putView), 100);

  function loadSong(at, url) {
    at.frame?.remove();
    at.frame = null;
    if (android && (at.apart || url.startsWith('https:'))) {
      at.apart = url.startsWith('https:');
      at.place = '';
      toView(at.n, { load: at.apart ? url : '' });
      putView(at);
      if (at.apart) return;
    }
    if (!url) return;
    const frame = at.frame = document.createElement('iframe');
    frame.dataset.n = at.n;
    frame.allow = 'autoplay; fullscreen; encrypted-media; speaker-selection';
    frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;';
    frame.src = url;
    show(at);
    document.getElementById('game').before(frame);
  }
  // The folder is on the server, so there is nothing here to open it with; the app adds files to it.
  document.head.insertAdjacentHTML('beforeend', `<style>${android ? '' : '[data-do=folder], '}[data-do=decline] { display: none !important; }</style>`);

  // Used by frame.js, the page inside.
  window.stageBridge = { of: (n) => ({ ...window.stageBridge, send: (channel, ...args) => post({ n, channel, args }), silent: () => !places[n].visible }), sound: (block) => { if (socket.readyState === 1) socket.send(packing.pack(block)); }, moved: () => moved(),
    // From the view with YouTube's page, by way of the app.
    fromView({ channel, args, ran, value }, n) { if (ran) post({ ran, value }); else if (places[n].apart && /^stage:[\w-]+$/.test(channel)) post({ n, channel, args }); } };

  function connect() {
    socket = new WebSocket(`${location.origin.replace('http', 'ws')}/socket`);
    socket.binaryType = 'arraybuffer';
    socket.addEventListener('open', () => { post({ hello: [...navigator.languages] }); ask('ui:ready'); });
    socket.addEventListener('close', (e) => {
      for (const at of places) loadSong(at, '');
      if (e.code !== 4000) { setTimeout(connect, 1500); return; }
      over = true; // another page is the screen now
      cover(() => location.reload());
    });
    socket.addEventListener('message', ({ data }) => {
      if (data instanceof ArrayBuffer) { places[hearing].frame?.contentWindow.fromAi?.(packing.unpack(data)); return; }
      const m = JSON.parse(data), at = places[m.n || 0];
      if (m.to === 'ui') listeners[m.channel]?.(...m.args);
      if (m.channel === 'stage:ai') hearing = at.n;
      if (m.to === 'stage' && at.apart) toView(at.n, { tell: [m.channel, m.args] });
      else if (m.to === 'stage') at.frame?.contentWindow.fromApp?.(m.channel, m.args);
      if ('load' in m) loadSong(at, m.load);
      if ('visible' in m) { at.visible = m.visible; show(at); putView(at); }
      if (m.run && at.apart) toView(at.n, { run: m.run, code: m.code });
      if (m.press && at.apart) toView(at.n, { press: m.press });
      if (m.open?.startsWith('https://')) window.open(m.open, '_blank', 'noopener');
      if (m.answer) { asked.get(m.answer)?.(m.value); asked.delete(m.answer); }
      if (m.fullScreen === true) document.documentElement.requestFullscreen?.().catch(() => {});
      if (m.fullScreen === false && document.fullscreenElement) document.exitFullscreen();
    });
  }

  // Browsers play sound only after a click.
  function cover(onClick) {
    const box = document.createElement('div'), button = document.createElement('button'), icon = document.createElement('i');
    box.id = 'webStart';
    box.style.cssText = 'position:fixed;inset:0;z-index:20;display:grid;place-items:center;background:var(--bg);';
    icon.className = 'fa-solid fa-play';
    button.className = 'primary';
    button.style.cssText = 'padding:18px 46px;font-size:24px;border-radius:40px;';
    button.append(icon, i18n.translate(i18n.pickLanguage(navigator.languages), 'gameStart'));
    button.addEventListener('click', () => { box.remove(); onClick?.(); });
    box.append(button);
    document.body.append(box);
    button.focus();
  }

  let last = 0;
  function moved() { if (Date.now() - last > 300) { last = Date.now(); post({ pointer: true }); } }
  for (const type of ['pointermove', 'keydown', 'pointerdown']) window.addEventListener(type, moved);
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) post({ leftFullScreen: true }); });
  window.addEventListener('load', () => { if (!over && !android) cover(); });

  window.ktv = {
    command: (name, value) => { if (android && name === 'folder') android.addFiles(); else send('ui:command', name, value); },
    slot: (rect) => send('ui:slot', rect),
    askMic: async () => true, // the browser asks
    onState: (fn) => listen('state')((state) => { document.title = i18n.translate(state.language, 'appName'); fn(state); }),
    onAhead: listen('ahead'),
    onAnnounce: listen('announce'),
    onGameNotes: listen('game-notes'),
    onCheer: listen('cheer'),
    onEnlarge: listen('enlarge'),
    onSay: listen('say'),
    onEffect: listen('effect'),
    onPhoneMic: (fn) => listen('phone-mic')(async (id, offer) => send('ui:phone-mic', id, await fn(offer).catch(() => null))),
  };
  window.addEventListener('DOMContentLoaded', connect);
})();
