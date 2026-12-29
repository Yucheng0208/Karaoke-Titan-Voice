'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { Separator, RATE } = require('../src/ai/separator.js');

const BLOCK = 32768;
const models = path.join(__dirname, '..', 'models');

async function stream(run, sample, blocks) {
  const s = new Separator(run);
  const out = { l: [], r: [], notes: [], entries: [], at: null };
  for (let b = 0; b < blocks; b++) {
    const at = 1000 + b * BLOCK;
    const l = new Float32Array(BLOCK), r = new Float32Array(BLOCK);
    for (let i = 0; i < BLOCK; i++) [l[i], r[i]] = sample(b * BLOCK + i);
    s.push(at, l, r, b === 0);
    const got = await s.separate();
    if (!got) continue;
    if (out.at === null) out.at = got.at;
    assert.strictEqual(got.at, out.at + out.l.length, 'blocks join up');
    out.l.push(...got.l); out.r.push(...got.r); out.notes.push(...got.notes); out.entries.push(...got.entries);
  }
  return out;
}

const fake = (vocalShare) => async (history) => ({
  vocals: history.map((x) => x * Math.sqrt(vocalShare)),
  accompaniment: history.map((x) => x * Math.sqrt(1 - vocalShare)),
});
const tone = (hz, i) => 0.3 * Math.sin((2 * Math.PI * hz * i) / RATE);

test('a mask of one returns the input, aligned and with sides kept apart', async () => {
  const out = await stream(fake(0), (i) => [tone(440, i), tone(3000, i)], 4);
  assert.strictEqual(out.at, 1000);
  for (let i = 4096; i < out.l.length; i += 97) {
    assert.ok(Math.abs(out.l[i] - tone(440, i)) < 1e-3, `left at ${i}`);
    assert.ok(Math.abs(out.r[i] - tone(3000, i)) < 1e-3, `right at ${i}`);
  }
});

test('follows the vocal: pitch and entries after a break', async () => {
  const sings = (i) => (i > 5 * RATE && i < 7 * RATE) || i > 12 * RATE;
  const out = await stream(fake(0.999), (i) => (sings(i) ? [tone(440, i), tone(440, i)] : [0, 0]), 20);
  assert.strictEqual(out.entries.length, 2, JSON.stringify(out.entries));
  assert.ok(Math.abs((out.entries[0] - 1000) / RATE - 5) < 0.15);
  assert.ok(Math.abs((out.entries[1] - 1000) / RATE - 12) < 0.15);
  const sung = out.notes.filter((n) => n.at > 6 * RATE && n.at < 6.8 * RATE);
  assert.ok(sung.every((n) => Math.abs(n.note - 69) < 0.1));
});

test('the real model keeps up with playback', { skip: !fs.existsSync(path.join(models, 'vocals.fp16.onnx')) && 'models not downloaded' }, async () => {
  const run = await require('../src/ai/worker.js').loadModel(models);
  const times = [];
  const timed = async (h) => { const t = performance.now(); const y = await run(h); times.push(performance.now() - t); return y; };
  await stream(timed, (i) => [tone(220, i), tone(330, i)], 8);
  times.sort((a, b) => a - b);
  const typical = times[times.length >> 1];
  console.log(`model: ${Math.round(typical)} ms per ${Math.round((BLOCK / RATE) * 1000)} ms of music`);
  assert.ok(typical < (BLOCK / RATE) * 1000, `${typical} ms`);
});
