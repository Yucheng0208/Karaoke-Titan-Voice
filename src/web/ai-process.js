'use strict';
// Runs ../ai/worker.js outside Electron: its message ports become process messages.
const { EventEmitter } = require('node:events');

let port = null;
const gone = () => {}; // the app has just closed

process.parentPort = Object.assign(new EventEmitter(), { postMessage: (m) => process.send(m, gone) });
process.on('message', ({ connect, block }) => {
  if (!connect) { port?.emit('message', { data: block }); return; }
  const mine = port = Object.assign(new EventEmitter(), {
    start() {},
    close() {},
    postMessage: (m) => { if (mine === port) process.send(m, gone); },
  });
  process.parentPort.emit('message', { ports: [mine] });
});
process.on('disconnect', () => process.exit(0));
require('../ai/worker.js');
