'use strict';
const { contextBridge, ipcRenderer } = require('electron');

const listen = (channel) => (fn) => { ipcRenderer.on(channel, (_e, ...values) => fn(...values)); };
contextBridge.exposeInMainWorld('ktv', {
  command: (name, value) => ipcRenderer.send('ui:command', name, value),
  slot: (rect) => ipcRenderer.send('ui:slot', rect),
  askMic: () => ipcRenderer.invoke('ui:mic'),
  onState: (fn) => {
    listen('state')(fn);
    ipcRenderer.invoke('ui:ready');
  },
  onAhead: listen('ahead'),
  onAnnounce: listen('announce'),
  onGameNotes: listen('game-notes'),
  onCheer: listen('cheer'),
  onEnlarge: (fn) => ipcRenderer.on('enlarge', (_e, ms) => fn(ms)),
  onSay: (fn) => ipcRenderer.on('say', (_e, text) => fn(text)),
  onEffect: listen('effect'),
  onPhoneMic: (fn) => ipcRenderer.on('phone-mic', async (_e, id, offer) => {
    ipcRenderer.send('ui:phone-mic', id, await fn(offer).catch(() => null));
  }),
});
