'use strict';
// Lines lyrics up with the recording by comparing when the separated vocal is
// singing with when the lyrics say someone should be.

const BIN = 0.1; // seconds
const LONGEST_LINE = 6;

class Aligner {
  constructor(lines) {
    this.lines = lines;
    this.heard = [];  // per bin: 1 singing, -1 not, undefined not heard yet
    this.voiced = 0;
    // Which bins of the lyrics' own timeline have words.
    this.sung = [];
    lines.forEach(({ time, text }, i) => {
      if (!text) return;
      const end = Math.min(time + LONGEST_LINE, lines[i + 1]?.time ?? Infinity);
      for (let b = Math.round(time / BIN); b < end / BIN; b++) this.sung[b] = true;
    });
  }

  // Someone was (not) singing from `time` for `length` seconds of the song.
  hear(time, length, singing) {
    for (let b = Math.max(0, Math.round(time / BIN)); b < Math.round((time + length) / BIN); b++) {
      if (singing && this.heard[b] !== 1) this.voiced++;
      this.heard[b] = singing ? 1 : -1;
    }
  }

  score(shift) {
    let s = 0;
    for (let b = 0; b < this.heard.length; b++) {
      if (this.heard[b]) s += this.heard[b] * (this.sung[b - shift] ? 1 : -1);
    }
    return s - Math.abs(shift) * 0.005; // of equal fits, prefer the smaller move
  }

  // Seconds to add to the lyric times, or `current` when nothing is clearly better.
  offset(current) {
    if (this.voiced < 1 / BIN || !this.lines.length) return current;
    let best = Math.round(current / BIN);
    const now = this.score(best);
    let top = now;
    for (let shift = -30 / BIN; shift <= 90 / BIN; shift++) {
      const s = this.score(shift);
      if (s > top) { top = s; best = shift; }
    }
    return top - now >= 6 ? Math.round(best * BIN * 10) / 10 : current;
  }
}

module.exports = { Aligner };
