'use strict';
// What main.js needs of Electron, for the web version: windows become one
// connected browser page, and the song's page a frame inside it.
const { EventEmitter } = require('node:events');
const { fork } = require('node:child_process');
const path = require('node:path');

const DATA = process.env.KTV_DATA || path.join(__dirname, '..', '..', 'data');
const paths = { videos: DATA, userData: process.env.KTV_STATE || path.join(DATA, 'state') };
const PAGES = Boolean(process.env.KTV_PAGES);
const nothing = () => {};

// Set by server.js: sends to the browser page, and what the page told about itself.
const page = { stages: [], send: nothing, sendSound: nothing, run: async () => {}, languages: ['en'], pointer: { x: 0, y: 0 } };

const app = Object.assign(new EventEmitter(), {
  isPackaged: false,
  getPath: (name) => paths[name],
  setPath: (name, value) => { paths[name] = value; },
  getPreferredSystemLanguages: () => page.languages,
  requestSingleInstanceLock: () => true,
  commandLine: { appendSwitch: nothing },
  whenReady: async () => {},
  quit: () => process.exit(0),
});

class WebContents extends EventEmitter {
  constructor(name, n) { super(); this.name = name; this.n = n; }
  send(channel, ...args) { page.send({ to: this.name, n: this.n, channel, args }); }
  setAudioMuted() {} // stage.js keeps quiet by itself
  postMessage(channel) { this.send(channel); } // only used to connect the vocal separation
  setWindowOpenHandler() {}
  // Only the Android app shows YouTube's own page; see page.js.
  executeJavaScript(code) { return PAGES && this.url?.startsWith('https:') ? page.run(code, this.n) : Promise.resolve(); }
  sendInputEvent({ type, x, y }) { if (PAGES && type === 'mouseDown') page.send({ n: this.n, press: { x, y } }); }
  focus() {}
  close() {}
  getURL() { return ''; }
  async loadURL(url) {
    const { protocol, hostname, pathname, searchParams } = new URL(url);
    const id = /(^|\.)youtube\.com$/.test(hostname) && searchParams.get('v');
    this.url = url === 'about:blank' ? '' : protocol === 'ktv:' ? pathname : id ? (PAGES ? `https://www.youtube.com/watch?v=${encodeURIComponent(id)}` : `/youtube/${id}`) : null;
    if (this.url === null) { // other sites do not allow being shown in a frame
      this.url = '';
      setImmediate(() => this.emit('did-fail-load', {}, -1, '', url, true));
    }
    page.send({ n: this.n, load: this.url });
  }
}

class WebContentsView {
  constructor() { this.webContents = new WebContents('stage', page.stages.length); this.visible = true; this.under = false; page.stages.push(this); }
  setBackgroundColor() {}
  setBounds() {}
  getVisible() { return this.visible; }
  get shown() { return this.visible && !this.under; }
  tell() { page.send({ n: this.webContents.n, visible: this.shown }); }
  setVisible(on) { const before = this.shown; this.visible = on; if (this.shown !== before) this.tell(); }
}

class BrowserWindow extends EventEmitter {
  constructor() {
    super();
    this.webContents = new WebContents('ui');
    this.contentView = { addChildView(view, index) { view.under = index === 0; view.tell(); } };
    page.window = this;
  }
  isDestroyed() { return false; }
  setTitle() {} // the page names itself
  setFullScreen(on) { page.send({ fullScreen: on }); }
  loadFile() {}
  restore() {}
  focus() {}
}

const ipcMain = Object.assign(new EventEmitter(), {
  handlers: new Map(),
  handle(channel, fn) { this.handlers.set(channel, fn); },
});

// YouTube's search answers with a consent page in some countries without this.
const fetchPage = (url, options = {}) => fetch(url, { ...options, headers: { ...options.headers, ...(/^https:\/\/www\.youtube\.com\//.test(url) && { cookie: 'SOCS=CAI' }) } });
const handlers = new Map();
const oneSession = {
  fetch: fetchPage,
  registerPreloadScript: nothing,
  protocol: { handle: (scheme, fn) => handlers.set(scheme, fn) },
  setPermissionRequestHandler: nothing,
  setPermissionCheckHandler: nothing,
};

// The vocal separation runs in a process of its own, one song at a time.
const utilityProcess = {
  fork(_file, args) {
    const child = fork(path.join(__dirname, 'ai-process.js'), args, { serialization: 'advanced' });
    const ai = Object.assign(new EventEmitter(), { postMessage: () => child.send({ connect: true }) });
    child.on('message', (m) => { if (m === 'ready') ai.emit('message', m); else page.sendSound(m); });
    child.on('exit', (code) => { page.toAi = nothing; ai.emit('exit', code); });
    page.toAi = (block) => { if (child.connected) child.send({ block }, nothing); };
    return ai;
  },
};

module.exports = {
  app, BrowserWindow, WebContentsView, ipcMain, utilityProcess,
  MessageChannelMain: class { port1 = null; port2 = null; },
  session: { fromPartition: () => oneSession, defaultSession: oneSession },
  protocol: { registerSchemesAsPrivileged: nothing },
  screen: { getCursorScreenPoint: () => page.pointer },
  shell: { openPath: nothing, openExternal: (url) => page.send({ open: url }) },
  systemPreferences: {},
  Menu: { setApplicationMenu: nothing, buildFromTemplate: nothing },
  page, handlers,
};
