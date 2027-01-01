'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { KtvEngine, detectPitch } = require('../src/dsp/ktv-processor.js');

const SR = 48000;
const sine = (hz, amp = 0.3) => (i) => amp * Math.sin((2 * Math.PI * hz * i) / SR);

function render(settings, left, right, seconds = 2) {
  const engine = new KtvEngine(SR, 0.1);
  engine.set(settings);
  const n = Math.floor((SR * seconds) / 128) * 128;
  const L = new Float32Array(n), R = new Float32Array(n);
  for (let b = 0; b < n; b += 128) {
    const il = Float32Array.from({ length: 128 }, (_, i) => left(b + i));
    const ir = Float32Array.from({ length: 128 }, (_, i) => right(b + i));
    engine.process(il, ir, L.subarray(b, b + 128), R.subarray(b, b + 128));
  }
  return { L: L.subarray(SR / 2), R: R.subarray(SR / 2) };
}

function level(x, hz) {
  let c = 0, s = 0;
  for (let i = 0; i < x.length; i++) {
    const w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / x.length);
    c += w * x[i] * Math.cos((2 * Math.PI * hz * i) / SR);
    s += w * x[i] * Math.sin((2 * Math.PI * hz * i) / SR);
  }
  return (4 * Math.hypot(c, s)) / x.length;
}

test('neutral settings pass audio through unchanged', () => {
  const { L, R } = render({ vocalRemoval: 0, channel: 'stereo', key: 0 }, sine(440), sine(660));
  assert.ok(Math.abs(level(L, 440) - 0.3) < 0.003);
  assert.ok(Math.abs(level(R, 660) - 0.3) < 0.003);
  assert.ok(level(L, 660) < 0.001);
});

test('vocal removal cuts the centre but keeps sides and bass', () => {
  const vocal = sine(1000), guitar = sine(2500), keys = sine(3700), bass = sine(60);
  const { L, R } = render({ vocalRemoval: 1 },
    (i) => vocal(i) + bass(i) + guitar(i), (i) => vocal(i) + bass(i) + keys(i));
  assert.ok(level(L, 1000) < 0.003, `vocal left: ${level(L, 1000)}`);
  assert.ok(level(R, 1000) < 0.003);
  assert.ok(level(L, 2500) > 0.28);
  assert.ok(level(R, 3700) > 0.28);
  assert.ok(level(L, 2500) > 50 * level(R, 2500), 'stereo image kept');
  assert.ok(level(L, 60) > 0.27, `bass: ${level(L, 60)}`);
});

test('partial removal leaves a guide vocal', () => {
  const { L } = render({ vocalRemoval: 0.7 }, sine(1000), sine(1000));
  assert.ok(Math.abs(level(L, 1000) - 0.09) < 0.01);
});

test('channel pick plays one side on both speakers and ignores removal', () => {
  const { L, R } = render({ channel: 'right', vocalRemoval: 1 }, sine(1000), sine(2000));
  for (const x of [L, R]) {
    assert.ok(Math.abs(level(x, 2000) - 0.3) < 0.005);
    assert.ok(level(x, 1000) < 0.001);
  }
});

for (const key of [-12, -5, -1, 1, 4, 12]) {
  test(`key ${key} shifts pitch cleanly`, () => {
    const { L } = render({ key }, sine(440), sine(440), 3);
    const target = 440 * 2 ** (key / 12);
    assert.ok(level(L, target) > 0.25, `target level ${level(L, target)}`);
    assert.ok(level(L, 440) < 0.03, `residue ${level(L, 440)}`);
    let peak = 0;
    for (const v of L) peak = Math.max(peak, Math.abs(v));
    assert.ok(peak < 0.36, `peak ${peak}`);
  });
}

test('detects sung pitch within 10 cents, and rejects noise and silence', () => {
  for (const hz of [82, 110, 220, 311, 440, 659, 988]) {
    const tone = (i) => [1, 0.6, 0.4, 0.2].reduce((s, a, h) => s + 0.1 * a * Math.sin((2 * Math.PI * hz * (h + 1) * i) / SR), 0);
    const note = detectPitch(Float32Array.from({ length: 4096 }, (_, i) => tone(i)), SR);
    assert.ok(note !== null && Math.abs(note - (69 + 12 * Math.log2(hz / 440))) < 0.1, `${hz} Hz -> ${note}`);
  }
  assert.strictEqual(detectPitch(new Float32Array(4096), SR), null);
  let seed = 1;
  const noise = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 - 0.5; };
  assert.strictEqual(detectPitch(Float32Array.from({ length: 4096 }, noise), SR), null);
});

test('uses the model output once it is there, and centre removal before that', () => {
  const engine = new KtvEngine(SR, 0.5);
  engine.set({ vocalRemoval: 1 });
  const silence = new Float32Array(128), out = new Float32Array(SR * 2);
  engine.addInstrumental(SR / 2, new Float32Array(SR / 2).fill(0.25), new Float32Array(SR / 2).fill(0.25));
  for (let b = 0; b + 128 <= out.length; b += 128) engine.process(silence, silence, out.subarray(b, b + 128), new Float32Array(128));
  assert.ok(Math.abs(out[SR * 0.8]) < 0.001, 'before the model result');
  assert.ok(Math.abs(out[SR * 1.3] - 0.25) < 0.001, `during: ${out[SR * 1.3]}`);
  assert.ok(Math.abs(out[SR * 1.7]) < 0.001, 'after it runs out');
  engine.addInstrumental(engine.n - 10, silence, silence);
  engine.flush();
  engine.addInstrumental(engine.n - 100, silence.fill(1), silence);
  assert.ok(engine.aiFrom < engine.start, 'results from before a flush are dropped');
});

test('judges intonation, ignoring octaves', () => {
  const { judge, noteName } = require('../src/ui/pitch.js');
  assert.strictEqual(judge(69.1, 69).verdict, 'good');
  assert.strictEqual(judge(57.1, 69).verdict, 'good');
  assert.strictEqual(judge(70, 69).verdict, 'high');
  assert.strictEqual(judge(80, 69).verdict, 'low');
  assert.strictEqual(judge(69.1, null).verdict, 'good');
  assert.strictEqual(judge(69.4, null).verdict, 'high');
  assert.strictEqual(noteName(69), 'A4');
  assert.strictEqual(noteName(59.9), 'C4');
});

test('scores against the notes of the original only', () => {
  const { Score } = require('../src/ui/pitch.js');
  const sing = (...diffs) => { const s = new Score(); for (let i = 0; i < 300; i++) s.add(diffs[i % diffs.length]); return s.value(); };
  assert.strictEqual(sing(0.1), 100);
  assert.strictEqual(sing(3), 0);
  assert.strictEqual(sing(null), 0);
  assert.strictEqual(sing(0, 0.8, 4, null), 44);
  assert.strictEqual(new Score().value(), null, 'nothing sung yet');
});

test('taps set the speed of the metronome', () => {
  const { tappedBpm } = require('../src/ui/metronome.js');
  assert.strictEqual(tappedBpm([0]), null);
  assert.strictEqual(tappedBpm([0, 500, 1010, 1500]), 120);
  assert.strictEqual(tappedBpm([0, 50]), 240);
});

test('fast enough for real time', () => {
  const t = process.hrtime.bigint();
  render({ vocalRemoval: 1, key: 3 }, sine(440), sine(660), 5);
  assert.ok(Number(process.hrtime.bigint() - t) / 1e9 < 2.5);
});

test('without the AI the sound comes at once, with the centre removed', () => {
  const engine = new KtvEngine(44100, 0.06), n = 128, out = [[], []];
  engine.set({ vocalRemoval: 1 });
  for (let block = 0; block < 700; block++) {
    const l = new Float32Array(n), r = new Float32Array(n), a = new Float32Array(n), b = new Float32Array(n);
    for (let i = 0; i < n; i++) { const t = (block * n + i) / 44100; l[i] = r[i] = 0.4 * Math.sin(2 * Math.PI * 600 * t); }
    engine.process(l, r, a, b);
    out[0].push(...a);
  }
  const power = (x) => Math.sqrt(x.reduce((sum, v) => sum + v * v, 0) / x.length);
  const plain = new KtvEngine(44100, 0.06), heard = [];
  for (let block = 0; block < 100; block++) {
    const l = new Float32Array(n).fill(0).map((_, i) => 0.4 * Math.sin(2 * Math.PI * 600 * (block * n + i) / 44100)), a = new Float32Array(n), b = new Float32Array(n);
    plain.process(l, l, a, b);
    heard.push(...a);
  }
  assert.ok(power(heard.slice(6000)) > 0.2, 'heard within a seventh of a second');
  assert.ok(power(out[0].slice(-20000)) < 0.1, 'the voice in the middle is gone');
});
