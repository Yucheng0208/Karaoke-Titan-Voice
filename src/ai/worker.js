'use strict';
// Utility process: runs the separation model off the UI and audio threads.
const os = require('node:os');
const path = require('node:path');
const { Separator, FRAMES, BINS } = require('./separator.js');

async function loadModel(dir) {
  const ort = require('onnxruntime-node');
  const options = { intraOpNumThreads: Math.min(4, Math.max(2, os.cpus().length >> 1)), graphOptimizationLevel: 'all' };
  const vocals = await ort.InferenceSession.create(path.join(dir, 'vocals.fp16.onnx'), options);
  const accompaniment = await ort.InferenceSession.create(path.join(dir, 'accompaniment.fp16.onnx'), options);
  return async (history) => {
    const x = new ort.Tensor('float32', history, [2, 1, FRAMES, BINS]);
    const v = await vocals.run({ x });
    const a = await accompaniment.run({ x });
    return { vocals: v.y.data, accompaniment: a.y.data };
  };
}

function serve(run) {
  let current = null;
  process.parentPort.on('message', (e) => {
    const [port] = e.ports;
    current?.close();
    current = port;
    const separator = new Separator(run);
    const waiting = [];
    let busy = false;
    port.on('message', async ({ data }) => {
      waiting.push(data);
      if (busy) return;
      busy = true;
      try {
        while (waiting.length && port === current) {
          // When behind, take everything queued in one pass to catch up.
          const block = waiting.shift();
          separator.push(block.at, block.l, block.r, block.reset);
          if (waiting.length && !waiting[0].reset) continue;
          const result = await separator.separate();
          if (result && port === current) port.postMessage(result);
        }
      } catch (error) {
        console.error('Separation failed:', error);
      }
      busy = false;
    });
    port.start();
  });
}

if (process.parentPort) {
  loadModel(process.argv[2]).then((run) => {
    serve(run);
    process.parentPort.postMessage('ready');
  }).catch((error) => {
    console.error('Could not load the separation model:', error);
    process.exit(1);
  });
}

module.exports = { loadModel };
