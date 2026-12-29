'use strict';
const { contextBridge, ipcRenderer } = require('electron');

const listen = (channel) => (fn) => { ipcRenderer.on(channel, (_e, value) => fn(value)); };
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
  onCheer: listen('cheer'),
});
