'use strict';
// Clicks along at a chosen speed. Tapping sets the speed and where the beat falls.

// Beats per minute from the times of taps in ms; null for fewer than two.
function tappedBpm(taps) {
  if (taps.length < 2) return null;
  return Math.min(240, Math.max(40, Math.round((60000 * (taps.length - 1)) / (taps.at(-1) - taps[0]))));
}

const metronome = {
  ctx: null,
  timer: null,
  taps: [],
  next: 0, // when the next click sounds, on the context's clock
  beat: 0, // its place in the bar; 0 is the strong one
  levels: { bpm: 100, beats: 4, volume: 0.6 },

  // `tempo`: how fast the song is played, which the clicks follow.
  set({ on, bpm, beats, volume, tempo, output }) {
    this.levels = { bpm: bpm * tempo, beats, volume };
    if (on && !this.ctx) {
      this.ctx = new AudioContext({ latencyHint: 'interactive' });
      this.next = this.ctx.currentTime + 0.1;
      this.beat = 0;
      this.timer = setInterval(() => this.plan(), 25);
    } else if (!on && this.ctx) {
      clearInterval(this.timer);
      this.ctx.close();
      this.ctx = null;
    }
    if (this.ctx) useOutput(this.ctx, output);
  },

  // Clicks are planned a little ahead, since timers are not exact.
  plan() {
    const { ctx, levels: { bpm, beats, volume } } = this;
    if (this.next < ctx.currentTime - 0.5) this.next = ctx.currentTime; // the computer was asleep
    for (; this.next < ctx.currentTime + 0.12; this.next += 60 / bpm) {
      const strong = this.beat === 0;
      const tone = new OscillatorNode(ctx, { frequency: strong ? 1760 : 1175 });
      const gain = new GainNode(ctx, { gain: 0 });
      gain.gain.setValueAtTime(volume, this.next);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.next + 0.05);
      tone.connect(gain).connect(ctx.destination);
      tone.start(this.next);
      tone.stop(this.next + 0.06);
      setTimeout((n) => this.show(n), (this.next - ctx.currentTime) * 1000, this.beat);
      this.beat = (this.beat + 1) % beats;
    }
  },

  show(beat) {
    document.querySelectorAll('#beatDots i').forEach((dot, i) => dot.classList.toggle('on', Boolean(this.ctx) && i === beat));
  },

  // A tap is a beat. The first one after a while starts the bar, and from the
  // second on they set the speed, which is returned as that of the song.
  tap(tempo) {
    const now = performance.now();
    if (now - (this.taps.at(-1) ?? 0) > 2000) this.taps = [];
    this.taps = [...this.taps, now].slice(-8);
    const bpm = tappedBpm(this.taps);
    if (this.ctx) { // the tap was this beat, so the next click is one later
      this.next = this.ctx.currentTime + 60 / (bpm || this.levels.bpm);
      this.beat = this.taps.length % this.levels.beats;
    }
    return bpm && Math.round(bpm / tempo);
  },
};

if (typeof module !== 'undefined') module.exports = { tappedBpm };
