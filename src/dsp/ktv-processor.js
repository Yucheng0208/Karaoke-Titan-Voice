'use strict';
// Real-time karaoke DSP. Runs inside an AudioWorklet; also loadable from Node for tests.

class FFT {
  constructor(n) {
    this.n = n;
    this.cos = new Float32Array(n / 2);
    this.sin = new Float32Array(n / 2);
    for (let i = 0; i < n / 2; i++) {
      this.cos[i] = Math.cos((2 * Math.PI * i) / n);
      this.sin[i] = Math.sin((2 * Math.PI * i) / n);
    }
    const bits = Math.log2(n);
    this.rev = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      let r = 0;
      for (let b = 0; b < bits; b++) if (i & (1 << b)) r |= 1 << (bits - 1 - b);
      this.rev[i] = r;
    }
  }

  // In-place forward transform. Swap re/im for the (unscaled) inverse.
  run(re, im) {
    const { n, cos, sin, rev } = this;
    for (let i = 0; i < n; i++) {
      const j = rev[i];
      if (j > i) {
        let t = re[i]; re[i] = re[j]; re[j] = t;
        t = im[i]; im[i] = im[j]; im[j] = t;
      }
    }
    for (let size = 2; size <= n; size *= 2) {
      const half = size / 2;
      const step = n / size;
      for (let start = 0; start < n; start += size) {
        for (let k = 0, t = 0; k < half; k++, t += step) {
          const a = start + k;
          const b = a + half;
          const xr = re[b] * cos[t] + im[b] * sin[t];
          const xi = im[b] * cos[t] - re[b] * sin[t];
          re[b] = re[a] - xr; im[b] = im[a] - xi;
          re[a] += xr; im[a] += xi;
        }
      }
    }
  }
}

// Fundamental of a sung note as a fractional MIDI number, or null when there is
// no clear single pitch. Expects at least 4096 samples; YIN at a quarter rate.
function detectPitch(samples, sampleRate) {
  const rate = sampleRate / 4;
  const n = Math.floor(samples.length / 4);
  const x = new Float32Array(n);
  const k = 1 - Math.exp((-2 * Math.PI * 1500) / sampleRate);
  let a = 0, b = 0;
  for (let i = 0; i < n * 4; i++) {
    a += k * (samples[i] - a);
    b += k * (a - b);
    if (i % 4 === 3) x[(i - 3) / 4] = b;
  }
  const size = 512;
  const maxLag = Math.ceil(rate / 70), minLag = Math.floor(rate / 1100);
  const start = n - size - maxLag - 1;
  if (start < 0) return null;
  let energy = 0;
  for (let i = start; i < start + size; i++) energy += x[i] * x[i];
  if (Math.sqrt(energy / size) < 0.004) return null;

  const d = new Float32Array(maxLag + 2);
  let sum = 0;
  d[0] = 1;
  for (let lag = 1; lag <= maxLag + 1; lag++) {
    let s = 0;
    for (let i = start; i < start + size; i++) { const v = x[i] - x[i + lag]; s += v * v; }
    sum += s;
    d[lag] = sum > 0 ? (s * lag) / sum : 1;
  }
  for (let lag = Math.max(2, minLag); lag <= maxLag; lag++) {
    if (d[lag] > 0.15) continue;
    while (lag < maxLag && d[lag + 1] < d[lag]) lag++;
    const p = d[lag - 1], q = d[lag], r = d[lag + 1];
    const curve = p - 2 * q + r;
    const hz = rate / (lag + (curve > 0 ? (0.5 * (p - r)) / curve : 0));
    return 69 + 12 * Math.log2(hz / 440);
  }
  return null;
}

// Removes whatever is panned to the centre (normally the lead vocal), per
// frequency bin, so the backing track keeps its stereo image. Bass is kept.
class VocalRemover {
  constructor(sampleRate, size = 2048) {
    this.size = size;
    this.hop = size / 4;
    this.fft = new FFT(size);
    this.window = new Float32Array(size);
    for (let i = 0; i < size; i++) this.window[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / size);
    this.inL = new Float32Array(size); this.inR = new Float32Array(size);
    this.outL = new Float32Array(size); this.outR = new Float32Array(size);
    this.re = new Float32Array(size); this.im = new Float32Array(size);
    this.pos = 0;
    this.count = 0;
    this.strength = 0;
    this.band = new Float32Array(size / 2 + 1);
    for (let k = 0; k <= size / 2; k++) {
      const hz = (k * sampleRate) / size;
      const low = Math.min(1, Math.max(0, (hz - 100) / 80));
      const high = Math.min(1, Math.max(0, (16000 - hz) / 4000));
      this.band[k] = low * high;
    }
    this.l = 0; this.r = 0;
  }

  // One stereo sample in; the result (delayed by `size`) lands in this.l / this.r.
  push(l, r) {
    const p = this.pos;
    this.l = this.outL[p]; this.r = this.outR[p];
    this.outL[p] = 0; this.outR[p] = 0;
    this.inL[p] = l; this.inR[p] = r;
    this.pos = (p + 1) & (this.size - 1);
    if (++this.count === this.hop) { this.count = 0; this.frame(); }
  }

  frame() {
    const { size: n, window: w, re, im, fft, band, strength } = this;
    const mask = n - 1;
    // Two real signals in one complex FFT: z = L + iR.
    for (let i = 0; i < n; i++) {
      const j = (this.pos + i) & mask;
      re[i] = this.inL[j] * w[i];
      im[i] = this.inR[j] * w[i];
    }
    fft.run(re, im);
    for (let k = 1; k < n / 2; k++) {
      const m = n - k;
      const lr = 0.5 * (re[k] + re[m]), li = 0.5 * (im[k] - im[m]);
      const rr = 0.5 * (im[k] + im[m]), ri = 0.5 * (re[m] - re[k]);
      const sr = lr + rr, si = li + ri, dr = lr - rr, di = li - ri;
      const sum = sr * sr + si * si;
      if (sum < 1e-12) continue;
      const a = 0.5 * (1 - Math.sqrt((dr * dr + di * di) / sum)) * band[k];
      if (a <= 0) continue;
      const cr = strength * a * sr, ci = strength * a * si;
      re[k] -= cr - ci; im[k] -= ci + cr;   // Z[k]   -= (1+i) C
      re[m] -= cr + ci; im[m] -= cr - ci;   // Z[n-k] -= (1+i) conj(C)
    }
    fft.run(im, re);
    // Hann analysis * Hann synthesis at 75% overlap sums to 1.5.
    for (let i = 0; i < n; i++) {
      const j = (this.pos + i) & mask;
      const g = w[i] / 1.5 / n;
      this.outL[j] += re[i] * g;
      this.outR[j] += im[i] * g;
    }
  }
}

// Time-domain pitch shifter: a read head runs at `ratio` speed and, when it
// drifts too far, splices to the best-correlated spot nearby.
class PitchShifter {
  constructor() {
    this.size = 16384;
    this.mask = this.size - 1;
    this.bufL = new Float32Array(this.size);
    this.bufR = new Float32Array(this.size);
    this.fadeLen = 1024;
    this.template = 1024;
    this.minJump = 512;
    this.maxJump = 2560;
    this.low = 1040;
    this.write = 0;
    this.read = this.size - this.low;
    this.old = 0;
    this.fade = 0;
    this.ratio = 1;
    this.l = 0; this.r = 0;
  }

  setSemitones(n) { this.ratio = Math.pow(2, n / 12); }

  score(a, b, stride) {
    const { bufL, bufR, mask, template } = this;
    let xy = 0, yy = 1e-9;
    for (let i = 0; i < template; i += stride) {
      const x = bufL[(a + i) & mask] + bufR[(a + i) & mask];
      const y = bufL[(b + i) & mask] + bufR[(b + i) & mask];
      xy += x * y; yy += y * y;
    }
    return xy / Math.sqrt(yy);
  }

  splice(direction) {
    const base = Math.floor(this.read);
    let best = this.minJump, top = -Infinity;
    for (let j = this.minJump; j <= this.maxJump; j += 4) {
      const s = this.score(base, base + direction * j + this.size, 8);
      if (s > top) { top = s; best = j; }
    }
    const coarse = best;
    top = -Infinity;
    for (let j = Math.max(this.minJump, coarse - 4); j <= Math.min(this.maxJump, coarse + 4); j++) {
      const s = this.score(base, base + direction * j + this.size, 2);
      if (s > top) { top = s; best = j; }
    }
    this.old = this.read;
    this.read = (this.read + direction * best + this.size) % this.size;
    this.fade = this.fadeLen;
  }

  tap(buf, pos) {
    const i = Math.floor(pos), f = pos - i, m = this.mask;
    const a = buf[(i - 1) & m], b = buf[i & m], c = buf[(i + 1) & m], d = buf[(i + 2) & m];
    // Catmull-Rom interpolation.
    return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
  }

  push(l, r) {
    this.bufL[this.write] = l; this.bufR[this.write] = r;
    this.write = (this.write + 1) & this.mask;
    if (this.fade === 0 && this.ratio !== 1) {
      const delay = (this.write - this.read + this.size) % this.size;
      if (this.ratio > 1 && delay < this.low) this.splice(-1);
      else if (this.ratio < 1 && delay > this.low + this.maxJump) this.splice(1);
    }
    this.l = this.tap(this.bufL, this.read);
    this.r = this.tap(this.bufR, this.read);
    if (this.fade > 0) {
      const g = 0.5 - 0.5 * Math.cos((Math.PI * this.fade) / this.fadeLen); // old head: 1 -> 0
      this.l += g * (this.tap(this.bufL, this.old) - this.l);
      this.r += g * (this.tap(this.bufR, this.old) - this.r);
      this.old = (this.old + this.ratio) % this.size;
      this.fade--;
    }
    this.read = (this.read + this.ratio) % this.size;
  }
}

// Plays the song `delay` samples late, so the separation model has time to
// hear what is coming. Until its result arrives, centre removal fills in.
class KtvEngine {
  constructor(sampleRate, delay = 4.5) {
    this.delay = Math.round(sampleRate * delay);
    this.size = 2 ** Math.ceil(Math.log2(this.delay * 1.2));
    this.mask = this.size - 1;
    const ring = () => [new Float32Array(this.size), new Float32Array(this.size)];
    this.mix = ring();
    this.basic = ring();
    this.ai = ring();
    this.n = 0;       // samples taken in so far
    this.start = 0;   // first sample after the last flush
    this.aiFrom = 0; this.aiEnd = 0;
    this.blend = 0;   // 0 = centre removal, 1 = model
    this.strength = 0; this.target = 0;
    this.vocal = new VocalRemover(sampleRate);
    this.vocal.strength = 1;
    this.pitch = new PitchShifter();
    this.channel = 'stereo';
    this.muted = false;
  }

  set({ vocalRemoval, channel, key, muted }) {
    if (Number.isFinite(vocalRemoval)) this.target = Math.min(1, Math.max(0, vocalRemoval));
    if (['stereo', 'left', 'right'].includes(channel)) this.channel = channel;
    if (Number.isFinite(key)) this.pitch.setSemitones(Math.min(12, Math.max(-12, key)));
    if (typeof muted === 'boolean') this.muted = muted;
  }

  // Drops everything buffered, e.g. after a seek.
  flush() { this.start = this.n; }

  // Index of the sample being played now.
  get playing() { return this.n - this.delay; }

  addInstrumental(at, l, r) {
    if (at < this.start) return;
    if (at !== this.aiEnd) this.aiFrom = at;
    for (let i = 0; i < l.length; i++) {
      this.ai[0][(at + i) & this.mask] = l[i];
      this.ai[1][(at + i) & this.mask] = r[i];
    }
    this.aiEnd = at + l.length;
  }

  process(inL, inR, outL, outR) {
    const { mix, basic, ai, mask, vocal, pitch, channel } = this;
    for (let i = 0; i < outL.length; i++) {
      const w = this.n & mask;
      const x = this.muted || !inL ? 0 : inL[i];
      const y = this.muted || !inL ? 0 : inR ? inR[i] : x;
      mix[0][w] = x; mix[1][w] = y;
      vocal.push(x, y);
      const b = (this.n - vocal.size) & mask;
      basic[0][b] = vocal.l; basic[1][b] = vocal.r;

      const p = this.n - this.delay, o = p & mask;
      let l = 0, r = 0;
      if (p >= this.start) {
        const ready = p >= this.aiFrom && p < this.aiEnd - 1024;
        this.blend = Math.min(1, Math.max(0, this.blend + (ready ? 1 : -1) / 1024));
        this.strength += (this.target - this.strength) * 0.001;
        l = mix[0][o]; r = mix[1][o];
        if (channel === 'left') r = l;
        else if (channel === 'right') l = r; // one side is already a karaoke mix
        else {
          const g = this.blend, s = this.strength;
          l += s * (basic[0][o] + g * (ai[0][o] - basic[0][o]) - l);
          r += s * (basic[1][o] + g * (ai[1][o] - basic[1][o]) - r);
        }
      }
      pitch.push(l, r);
      outL[i] = pitch.l; outR[i] = pitch.r;
      this.n++;
    }
  }
}

if (typeof registerProcessor === 'function') {
  const BLOCK = 32768; // samples per trip to the model
  registerProcessor('ktv-processor', class extends AudioWorkletProcessor {
    constructor({ processorOptions: { delay, ai = true } = {} }) {
      super();
      this.engine = new KtvEngine(sampleRate, delay);
      this.ai = ai;
      this.restart();
      this.usingAi = null;
      this.port.onmessage = ({ data }) => {
        const { engine } = this;
        if (data.type === 'set') engine.set(data);
        else if (data.type === 'flush') { engine.flush(); this.restart(); }
        else if (data.type === 'separated' && data.at >= engine.start) {
          engine.addInstrumental(data.at, data.l, data.r);
          const until = (at) => (at - engine.playing) / sampleRate;
          this.port.postMessage({
            type: 'ahead',
            notes: data.notes.map(({ at, note, singing }) => ({ in: until(at), note, singing })),
            entries: data.entries.map(until),
          });
        }
      };
    }

    restart() {
      this.block = null;
      this.reset = true;
    }

    collect(input) {
      if (!this.block) {
        this.block = { type: 'block', at: this.engine.n, l: new Float32Array(BLOCK), r: new Float32Array(BLOCK), reset: this.reset };
        this.filled = 0;
        this.reset = false;
      }
      if (input[0] && !this.engine.muted) {
        this.block.l.set(input[0], this.filled);
        this.block.r.set(input[1] || input[0], this.filled);
      }
      this.filled += 128;
      if (this.filled === BLOCK) {
        this.port.postMessage(this.block, [this.block.l.buffer, this.block.r.buffer]);
        this.block = null;
      }
    }

    process([input], [output]) {
      if (this.ai) this.collect(input);
      this.engine.process(input[0], input[1], output[0], output[1]);
      const usingAi = this.engine.blend > 0.5;
      if (usingAi !== this.usingAi) this.port.postMessage({ type: 'ai', on: this.usingAi = usingAi });
      return true;
    }
  });
}

if (typeof module !== 'undefined') module.exports = { FFT, detectPitch, VocalRemover, PitchShifter, KtvEngine };
