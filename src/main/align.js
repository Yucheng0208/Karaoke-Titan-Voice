'use strict';
// Lines lyrics up with the recording by comparing when the separated vocal is
// singing with when the lyrics say someone should be. Recent singing counts
// most, so that talking or an added scene in the middle of a music video only
// shifts what comes after it.

const BIN = 0.1;           // seconds
const HALF_LIFE = 40;      // seconds of song after which evidence counts half
const REST = 0.5;          // a pause this long makes the next sound a new line
const OLDEST = 1300;       // bins of the past that are compared
const NEAR = 4;            // bins between a line's start and the voice's

// How long a line probably takes: a unit is a character in Chinese, Japanese
// and Korean, and a syllable elsewhere.
const units = (text) => (text.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]|[aeiouy\u00c0-\u024f\u1e00-\u1eff]+/gi) || []).length;

class Aligner {
  // `slack`: how many seconds longer the video is than the song the lyrics were
  // timed for, when known. It bounds how far they can be apart.
  constructor(lines, slack = null) {
    this.lines = lines;
    this.from = Math.round((slack === null ? -30 : Math.min(0, slack) - 8) / BIN);
    this.to = Math.round((slack === null ? 90 : Math.max(0, slack) + 8) / BIN);
    this.heard = [];  // per bin: 1 singing, -1 not, undefined not heard yet
    this.voiced = 0;
    // Per bin of the lyrics' own timeline: 1 words, -1 none, 0 not certain; and
    // how close a line starts, 1 at the start itself.
    const size = Math.round((lines.at(-1)?.time || 0) / BIN) + 200;
    this.words = new Float32Array(size).fill(-1);
    this.close = new Float32Array(size + 2 * NEAR);
    lines.forEach(({ time, text }, i) => {
      if (!text) return;
      const next = lines[i + 1]?.time ?? Infinity, start = Math.round(time / BIN);
      const likely = Math.min(next, time + Math.max(0.8, units(text) * 0.22)) / BIN;
      const longest = Math.min(next, time + Math.max(3, units(text) * 0.6)) / BIN;
      for (let b = start; b < longest && b < size; b++) this.words[b] = b < likely ? 1 : 0;
      for (let d = -NEAR; d <= NEAR; d++) this.close[start + d + NEAR] = Math.max(this.close[start + d + NEAR], 1 - Math.abs(d) / (NEAR + 1));
    });
  }

  // Someone was (not) singing from `time` for `length` seconds of the song.
  hear(time, length, singing) {
    for (let b = Math.max(0, Math.round(time / BIN)); b < Math.round((time + length) / BIN); b++) {
      if (singing && this.heard[b] !== 1) this.voiced++;
      this.heard[b] = singing ? 1 : -1;
    }
  }

  // What was heard, as weights per bin, from the oldest that still counts.
  evidence() {
    const { heard } = this, end = heard.length, first = Math.max(0, end - OLDEST);
    const voice = new Float32Array(end - first), onsets = [];
    let silent = -Infinity; // unknown until a pause was heard in full
    for (let b = first; b < end; b++) {
      if (!heard[b]) { silent = -Infinity; continue; }
      const weight = 0.5 ** (((end - b) * BIN) / HALF_LIFE);
      voice[b - first] = heard[b] * weight;
      if (heard[b] < 0) silent = Math.max(0, silent) + 1;
      else {
        if (silent >= REST / BIN) onsets.push([b, weight * 8]);
        silent = 0;
      }
    }
    return { first, voice, onsets };
  }

  score(shift, { first, voice, onsets }) {
    const { words, close } = this;
    let s = -Math.abs(shift) * 0.02; // of equal fits, prefer the smaller move
    for (let i = 0; i < voice.length; i++) {
      const at = first + i - shift;
      s += at >= 0 && at < words.length ? voice[i] * words[at] : -voice[i];
    }
    for (const [b, w] of onsets) s += w * (close[b - shift + NEAR] || 0);
    return s;
  }

  // Seconds to add to the lyric times, or `current` when nothing is clearly better.
  offset(current) {
    if (this.voiced < 1.5 / BIN || !this.lines.length) return current;
    const evidence = this.evidence();
    let best = Math.round(current / BIN);
    const now = this.score(best, evidence);
    let top = now;
    for (let shift = Math.min(best, this.from); shift <= this.to; shift++) {
      const s = this.score(shift, evidence);
      if (s > top) { top = s; best = shift; }
    }
    // A small correction needs little proof, a jump needs more.
    const needed = Math.abs(best * BIN - current) <= 1 ? 3 : 9;
    return top - now >= needed ? Math.round(best * BIN * 10) / 10 : current;
  }
}

module.exports = { Aligner };
