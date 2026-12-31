'use strict';
// Lines lyrics up with the recording by comparing when the separated vocal is
// singing with when the lyrics say someone should be. Every possible shift
// keeps a running score; one that a video "jumps" to, because of talking or an
// added scene, may take over from the best so far at a fixed price (the Viterbi
// algorithm). That needs a stretch of evidence, so that a verse is not taken for
// a similar one elsewhere in the song.

const BIN = 0.1;     // seconds
const NEAR = 4;      // bins between a line's start and the voice's
const REST = 5;      // bins; a pause this long makes the next sound a new line
const SILENT = -0.5; // weight of hearing nobody, which backing music can fake
const ONSET = 14;    // for a voice that starts where a line does
const JUMP = 90;     // price of moving to another shift within a song
const CLEAR = 12;    // how much better a shift must be to move to it, or for
const SMALL = 3;     //   moves of up to a second

// How long a line probably takes: a unit is a character in Chinese, Japanese
// and Korean, and a syllable elsewhere.
const units = (text) => (text.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]|[aeiouy\u00c0-\u024f\u1e00-\u1eff]+/gi) || []).length;

class Aligner {
  // `slack`: how many seconds longer the video is than the song the lyrics were
  // timed for. Listed lengths are often wrong, so it only makes shifts likelier.
  constructor(lines, slack = 0) {
    this.lines = lines;
    this.from = Math.round((Math.min(-22, slack) - 8) / BIN);
    this.scores = new Float32Array(Math.round(Math.max(90, slack + 8) / BIN) - this.from + 1);
    this.price = new Float32Array(this.scores.length);
    for (let i = 0; i < this.scores.length; i++) {
      const shift = (i + this.from) * BIN;
      this.scores[i] = -Math.min(15, 0.5 * Math.min(Math.abs(shift), Math.abs(shift - slack) + 1));
      // Whatever was added on the way, a song ends up about `slack` late.
      this.price[i] = JUMP + Math.min(50, 1.5 * Math.abs(shift - slack));
    }
    this.last = -1;          // the newest bin heard
    this.silent = -Infinity; // bins since someone sang; unknown until a pause was heard in full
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
      if (b <= this.last && b > this.last - 20) continue; // heard already
      if (b !== this.last + 1) this.silent = -Infinity;
      this.last = b;
      this.step(b, singing);
    }
  }

  step(b, singing) {
    const { scores, price, words, close } = this;
    const onset = singing && this.silent >= REST ? ONSET : 0;
    this.silent = singing ? 0 : Math.max(0, this.silent) + 1;
    if (singing) this.voiced++;
    const top = this.fit, weight = singing ? 1 : SILENT;
    for (let i = 0, at = b - this.from; i < scores.length; i++, at--) {
      scores[i] = Math.max(scores[i], top - price[i]) + weight * (at >= 0 && at < words.length ? words[at] : -1);
      if (onset) scores[i] += onset * (close[at + NEAR] || 0);
    }
  }

  // The best score so far.
  get fit() {
    let top = -Infinity;
    for (const s of this.scores) if (s > top) top = s;
    return top;
  }

  // Seconds to add to the lyric times, or `current` when nothing is clearly better.
  offset(current) {
    if (this.voiced < 1.5 / BIN || !this.lines.length) return current;
    const { scores, from } = this, top = this.fit, best = scores.indexOf(top), now = Math.round(current / BIN) - from;
    const held = Math.max(scores[now] ?? -Infinity, scores[now - 1] ?? -Infinity, scores[now + 1] ?? -Infinity);
    return top - held >= (Math.abs(best - now) <= 10 ? SMALL : CLEAR) ? Math.round((best + from) * BIN * 10) / 10 : current;
  }
}

module.exports = { Aligner };
