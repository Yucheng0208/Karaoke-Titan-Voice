'use strict';
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('ktv', {
  command: (name, value) => ipcRenderer.send('ui:command', name, value),
  slot: (rect) => ipcRenderer.send('ui:slot', rect),
  askMic: () => ipcRenderer.invoke('ui:mic'),
  onPitch: (fn) => ipcRenderer.on('pitch', (_e, note) => fn(note)),
  onState: (fn) => {
    ipcRenderer.on('state', (_e, state) => fn(state));
    ipcRenderer.invoke('ui:ready');
  },
});
