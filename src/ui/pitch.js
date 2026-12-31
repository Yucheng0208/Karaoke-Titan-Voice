'use strict';
// Shows the singer's pitch against the song's estimated vocal line.

const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const noteName = (midi) => {
  const n = Math.round(midi);
  return `${NOTES[((n % 12) + 12) % 12]}${Math.floor(n / 12) - 1}`;
};

// With a reference, octaves are ignored; without one, compare to the nearest semitone.
function judge(sung, reference) {
  const known = reference !== null;
  let diff = sung - (known ? reference : Math.round(sung));
  if (known) diff -= 12 * Math.round(diff / 12);
  const tolerance = known ? 0.5 : 0.25;
  return { diff, verdict: Math.abs(diff) <= tolerance ? 'good' : diff > 0 ? 'high' : 'low' };
}

// How well the notes of the original were met, 0 to 100. A frame counts when the
// original sings; being up to a semitone off earns half. The melody is estimated
// and singers breathe, so 85% of the frames already make full marks.
class Score {
  constructor() { this.frames = 0; this.points = 0; }
  add(diff) { // null: silent while the original sings
    this.frames++;
    if (diff !== null) this.points += Math.abs(diff) <= 0.5 ? 1 : Math.abs(diff) <= 1 ? 0.5 : 0;
  }
  // Frames come 25 times a second; too few of them say nothing.
  value(least = 75) { return this.frames < least ? null : Math.min(100, Math.round((100 * this.points) / this.frames / 0.85)); }
}

const pitchLane = {
  past: 4000,   // ms shown left of the "now" line
  future: 3500, // ms shown right of it; the AI hears about 3 s ahead
  points: [],
  references: [],
  recent: [],
  middle: 60,
  timer: null,
  live: null, // the microphone, while it is on
  wanted: false,
  score: new Score(),

  // Notes the original singer is about to sing; null after a jump in the song.
  hearAhead(notes) {
    const now = performance.now();
    this.references = notes ? this.references.filter((r) => r.t > now - this.past) : [];
    for (const n of notes || []) if (n.note !== null) this.references.push({ t: now + n.in * 1000, note: n.note });
  },

  start(live) { this.live = live; this.update(); },
  stop() { this.live = null; this.update(); },
  want(on) { if (on !== this.wanted) { this.wanted = on; this.update(); } },

  // The score of the song that just ended, or null when too little was sung.
  finish() {
    const value = this.score.value(250);
    this.score = new Score();
    return value;
  },

  update() {
    clearInterval(this.timer);
    this.points = [];
    this.recent = [];
    const on = Boolean(this.live && this.wanted);
    document.getElementById('pitch').hidden = !on;
    if (!on) return;
    const { analyser, ctx } = this.live;
    const samples = new Float32Array(analyser.fftSize);
    this.timer = setInterval(() => {
      analyser.getFloatTimeDomainData(samples);
      this.step(detectPitch(samples, ctx.sampleRate));
    }, 40);
  },

  step(raw) {
    const now = performance.now();
    const key = state.settings.key; // the song is heard this many semitones away
    // Median of three drops single-frame octave slips.
    this.recent = [...this.recent, raw].slice(-3);
    const voiced = this.recent.filter((n) => n !== null).sort((a, b) => a - b);
    const sung = voiced.length >= 2 ? voiced[voiced.length >> 1] : null;
    // Singers react late, so accept the closest reference around now.
    const nearby = this.references.filter((r) => r.t > now - 200 && r.t < now + 60).map((r) => r.note + key);
    const off = (r) => Math.abs(judge(sung, r).diff);
    const reference = !nearby.length ? null : sung === null ? nearby.at(-1) : nearby.reduce((a, b) => (off(b) < off(a) ? b : a));
    const result = sung === null ? null : judge(sung, reference);
    this.points.push({ t: now, y: result && (reference === null ? sung : reference + result.diff), verdict: result?.verdict });
    if (reference !== null && state.current && state.playback.paused === false) this.score.add(result && result.diff);
    document.getElementById('score').textContent = this.score.value() ?? '–';
    while (this.points[0].t < now - this.past) this.points.shift();

    if (result) {
      const verdict = document.getElementById('verdict');
      document.getElementById('note').textContent = noteName(sung);
      verdict.dataset.verdict = result.verdict;
      verdict.textContent = t(result.verdict);
      document.getElementById('against').textContent = reference === null ? t('nearestNote') : t('singerNote', { note: noteName(reference) });
    }
    const coming = this.references.find((r) => r.t > now);
    const focus = reference ?? (coming ? coming.note + key : sung);
    if (focus !== null) this.middle += (focus - this.middle) * (Math.abs(focus - this.middle) > 8 ? 0.3 : 0.03);
    this.draw(now, key);
  },

  draw(now, key) {
    const canvas = document.getElementById('lane');
    const width = canvas.clientWidth, height = canvas.clientHeight, dpr = devicePixelRatio;
    if (canvas.width !== Math.round(width * dpr)) canvas.width = Math.round(width * dpr);
    if (canvas.height !== Math.round(height * dpr)) canvas.height = Math.round(height * dpr);
    const g = canvas.getContext('2d');
    const colors = getComputedStyle(document.documentElement);
    const color = (name) => colors.getPropertyValue(name).trim();
    const scale = width / (this.past + this.future);
    const px = (t) => (t - now + this.past) * scale;
    const row = height / 18; // 18 semitones tall
    const py = (note) => height / 2 - (note - this.middle) * row;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, width, height);
    g.fillStyle = color('--raised');
    for (let n = Math.floor(this.middle - 10); n < this.middle + 10; n++) if (n % 12 === 0) g.fillRect(0, py(n), width, 1);
    const step = 48 * scale; // a little over one 46 ms note step, so bars join up
    for (const r of this.references) {
      g.fillStyle = color(r.t < now ? '--dim' : '--accent-text');
      g.fillRect(px(r.t), py(Math.round(r.note + key)) - row / 2, step, row);
    }
    for (const p of this.points) {
      if (p.y === null) continue;
      g.fillStyle = color(`--${p.verdict}`);
      g.beginPath();
      g.arc(px(p.t), py(p.y), 3, 0, 7);
      g.fill();
    }
    g.fillStyle = color('--text');
    g.fillRect(px(now) - 1, 0, 2, height);
  },
};

if (typeof module !== 'undefined') module.exports = { judge, noteName, Score };
