'use strict';
// Streaming wrapper around a Spleeter-style model: takes consecutive blocks of
// 44.1 kHz stereo, returns the instrumental a fraction of a second later.
const { FFT, detectPitch } = require('../dsp/ktv-processor.js');

const RATE = 44100;
const SIZE = 4096;
const HOP = 1024;
const FRAMES = 512; // model input length, about 12 s
const BINS = 1024;
const LOOKAHEAD = 12; // frames of future context before a frame is final
const VOICE_STEP = 2048;
const QUIET = 4 * RATE; // a vocal entry after this much silence gets a countdown

class Separator {
  // run(Float32Array[2 * FRAMES * BINS]) -> { vocals, accompaniment }, same layout
  constructor(run) {
    this.run = run;
    this.fft = new FFT(SIZE);
    this.window = Float32Array.from({ length: SIZE }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / SIZE));
    this.reset(0);
  }

  reset(at) {
    this.base = at;              // absolute index of input[0]
    this.input = [new Float32Array(0), new Float32Array(0)];
    this.frames = [];            // { at, re, im } not yet emitted
    this.history = new Float32Array(2 * FRAMES * BINS);
    this.nextFrame = at;
    this.tail = [new Float32Array(SIZE), new Float32Array(SIZE)];
    this.voice = new Float32Array(4096);
    this.lastVoice = at - QUIET; // a song's first line counts as an entry
    this.active = 0;
  }

  // Blocks must be multiples of HOP long.
  push(at, l, r, reset) {
    const end = this.base + this.input[0].length;
    if (reset || at !== end) this.reset(at);
    this.input = [l, r].map((x, c) => {
      const joined = new Float32Array(this.input[c].length + x.length);
      joined.set(this.input[c]);
      joined.set(x, this.input[c].length);
      return joined;
    });
    this.analyse();
  }

  analyse() {
    const [l, r] = this.input;
    const fresh = [];
    for (; this.nextFrame + SIZE <= this.base + l.length; this.nextFrame += HOP) {
      const o = this.nextFrame - this.base;
      const re = new Float32Array(SIZE), im = new Float32Array(SIZE);
      for (let i = 0; i < SIZE; i++) { re[i] = l[o + i] * this.window[i]; im[i] = r[o + i] * this.window[i]; }
      this.fft.run(re, im); // two real signals in one: z = L + iR
      const frame = { at: this.nextFrame, re, im };
      this.frames.push(frame);
      fresh.push(frame);
    }
    const n = Math.min(fresh.length, FRAMES);
    if (!n) return;
    for (let c = 0; c < 2; c++) {
      const h = this.history.subarray(c * FRAMES * BINS, (c + 1) * FRAMES * BINS);
      h.copyWithin(0, n * BINS);
      fresh.slice(-n).forEach(({ re, im }, i) => {
        const row = h.subarray((FRAMES - n + i) * BINS);
        for (let k = 0; k < BINS; k++) {
          const m = (SIZE - k) & (SIZE - 1);
          row[k] = c === 0 ? 0.5 * Math.hypot(re[k] + re[m], im[k] - im[m]) : 0.5 * Math.hypot(im[k] + im[m], re[m] - re[k]);
        }
      });
    }
  }

  // Runs the model on everything pushed so far. Null when nothing is final yet.
  async separate() {
    const count = this.frames.length - LOOKAHEAD;
    if (count <= 0) return null;
    const first = FRAMES - this.frames.length;
    const { vocals, accompaniment } = await this.run(this.history);
    const done = this.frames.splice(0, count);
    const at = done[0].at;
    const out = [0, 1].map((c) => {
      const x = new Float32Array(count * HOP + SIZE);
      x.set(this.tail[c]);
      return x;
    });
    const mask = [new Float32Array(SIZE / 2 + 1), new Float32Array(SIZE / 2 + 1)];
    done.forEach(({ re, im }, i) => {
      const row = Math.max(0, first + i);
      for (let c = 0; c < 2; c++) this.mask(mask[c], vocals, accompaniment, (c * FRAMES + row) * BINS);
      const [ml, mr] = mask;
      for (let k = 0; k <= SIZE / 2; k++) {
        const m = (SIZE - k) & (SIZE - 1);
        const lr = 0.5 * (re[k] + re[m]) * ml[k], li = 0.5 * (im[k] - im[m]) * ml[k];
        const rr = 0.5 * (im[k] + im[m]) * mr[k], ri = 0.5 * (re[m] - re[k]) * mr[k];
        re[k] = lr - ri; im[k] = li + rr;
        re[m] = lr + ri; im[m] = rr - li;
      }
      this.fft.run(im, re);
      for (let j = 0; j < SIZE; j++) {
        const g = this.window[j] / (1.5 * SIZE);
        out[0][i * HOP + j] += re[j] * g;
        out[1][i * HOP + j] += im[j] * g;
      }
    });
    const length = count * HOP;
    this.tail = out.map((x) => x.slice(length));
    const [l, r] = out.map((x) => x.slice(0, length));
    const result = { at, l, r, ...this.listen(at, l, r) };
    const used = at + length - this.base;
    this.input = this.input.map((x) => x.slice(used));
    this.base += used;
    return result;
  }

  mask(out, vocals, accompaniment, o) {
    for (let k = 0; k < BINS; k++) {
      const v = vocals[o + k] ** 2, a = accompaniment[o + k] ** 2;
      out[k] = (a + 5e-11) / (a + v + 1e-10);
    }
    // The model stops at 11 kHz; carry its top band upwards.
    let top = 0;
    for (let k = BINS - 64; k < BINS; k++) top += out[k] / 64;
    out.fill(top, BINS);
  }

  // Follows the separated vocal: its pitch, and where it comes back in.
  listen(at, l, r) {
    const notes = [], entries = [];
    const o = at - this.base;
    const [ml, mr] = this.input;
    for (let s = 0; s + VOICE_STEP <= l.length; s += VOICE_STEP) {
      this.voice.copyWithin(0, VOICE_STEP);
      let voice = 0, mix = 0;
      for (let i = 0; i < VOICE_STEP; i++) {
        const m = 0.5 * (ml[o + s + i] + mr[o + s + i]);
        const v = m - 0.5 * (l[s + i] + r[s + i]);
        this.voice[4096 - VOICE_STEP + i] = v;
        voice += v * v; mix += m * m;
      }
      const when = at + s;
      const singing = Math.sqrt(voice / VOICE_STEP) > 0.015 && voice > 0.06 * mix;
      this.active = singing ? this.active + 1 : 0;
      if (this.active === 4) { // about 0.2 s, long enough not to be a stray leak
        const start = when - 3 * VOICE_STEP;
        if (start - this.lastVoice >= QUIET) entries.push(start);
      }
      if (this.active >= 4) this.lastVoice = when;
      notes.push({ at: when, singing, note: singing ? detectPitch(this.voice, RATE) : null });
    }
    return { notes, entries };
  }
}

module.exports = { Separator, RATE, HOP, FRAMES, BINS };
