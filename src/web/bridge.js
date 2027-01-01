'use strict';
// In the browser: what the desktop version's preload script and window do.
(function () {
  // Sound processing and microphones only work on https or on localhost.
  if (!window.isSecureContext) {
    location.replace(`https://${location.hostname}:${Number(location.port || 80) + 1}/`);
    return;
  }
  const listeners = {}, asked = new Map();
  let socket, turn = 0, frame = null, visible = true, over = false;
  const post = (message) => { if (socket?.readyState === 1) socket.send(JSON.stringify(message)); };
  const listen = (channel) => (fn) => { listeners[channel] = (...args) => fn(...args); };
  const send = (channel, ...args) => post({ channel, args });
  const ask = (channel, ...args) => new Promise((done) => { asked.set(++turn, done); post({ channel, args, ask: turn }); });
  const show = () => { if (frame) Object.assign(frame.style, visible ? { opacity: 1, pointerEvents: 'auto' } : { opacity: 0, pointerEvents: 'none' }); };

  function loadSong(url) {
    frame?.remove();
    frame = null;
    if (!url) return;
    frame = document.createElement('iframe');
    frame.allow = 'autoplay; fullscreen; encrypted-media; speaker-selection';
    frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;';
    frame.src = url;
    show();
    document.getElementById('game').before(frame);
  }
  const android = window.ktvAndroid; // the Android app, see ../../android
  // The folder is on the server, so there is nothing here to open it with; the app adds files to it.
  document.head.insertAdjacentHTML('beforeend', `<style>${android ? '' : '[data-do=folder], '}[data-do=decline] { display: none !important; }</style>`);

  // Used by frame.js, the page inside.
  window.stageBridge = { send, sound: (block) => { if (socket.readyState === 1) socket.send(packing.pack(block)); }, moved: () => moved() };

  function connect() {
    socket = new WebSocket(`${location.origin.replace('http', 'ws')}/socket`);
    socket.binaryType = 'arraybuffer';
    socket.addEventListener('open', () => { post({ hello: [...navigator.languages] }); ask('ui:ready'); });
    socket.addEventListener('close', (e) => {
      loadSong('');
      if (e.code !== 4000) { setTimeout(connect, 1500); return; }
      over = true; // another page is the screen now
      cover(() => location.reload());
    });
    socket.addEventListener('message', ({ data }) => {
      if (data instanceof ArrayBuffer) { frame?.contentWindow.fromAi?.(packing.unpack(data)); return; }
      const m = JSON.parse(data);
      if (m.to === 'ui') listeners[m.channel]?.(...m.args);
      if (m.to === 'stage') frame?.contentWindow.fromApp?.(m.channel, m.args);
      if ('load' in m) loadSong(m.load);
      if ('visible' in m) { visible = m.visible; show(); }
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
