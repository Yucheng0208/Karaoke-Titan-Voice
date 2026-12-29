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

const pitchLane = {
  span: 6000, // ms shown
  points: [],
  references: [],
  recent: [],
  middle: 60,
  timer: null,

  hearReference(note) {
    const now = performance.now();
    this.references.push({ t: now, note });
    while (this.references.length && this.references[0].t < now - this.span) this.references.shift();
  },

  start({ analyser, ctx }) {
    this.stop();
    this.colors = getComputedStyle(document.documentElement);
    const samples = new Float32Array(analyser.fftSize);
    document.getElementById('pitch').hidden = false;
    this.timer = setInterval(() => {
      analyser.getFloatTimeDomainData(samples);
      this.step(detectPitch(samples, ctx.sampleRate));
    }, 40);
  },

  stop() {
    clearInterval(this.timer);
    this.points = [];
    this.recent = [];
    document.getElementById('pitch').hidden = true;
  },

  step(raw) {
    const now = performance.now();
    // Median of three drops single-frame octave slips.
    this.recent = [...this.recent, raw].slice(-3);
    const voiced = this.recent.filter((n) => n !== null).sort((a, b) => a - b);
    const sung = voiced.length >= 2 ? voiced[voiced.length >> 1] : null;
    // Singers react late, so accept the closest reference of the last 200 ms.
    const nearby = this.references.filter((r) => r.t > now - 200 && r.note !== null).map((r) => r.note);
    const off = (r) => Math.abs(judge(sung, r).diff);
    const reference = !nearby.length ? null : sung === null ? nearby.at(-1) : nearby.reduce((a, b) => (off(b) < off(a) ? b : a));
    const result = sung === null ? null : judge(sung, reference);
    this.points.push({ t: now, y: result && (reference === null ? sung : reference + result.diff), verdict: result?.verdict });
    while (this.points[0].t < now - this.span) this.points.shift();

    if (result) {
      const verdict = document.getElementById('verdict');
      document.getElementById('note').textContent = noteName(sung);
      verdict.dataset.verdict = result.verdict;
      verdict.textContent = { good: '準', high: '偏高', low: '偏低' }[result.verdict];
      document.getElementById('against').textContent = reference === null ? '對照最近半音' : `原唱約 ${noteName(reference)}`;
    }
    const focus = reference ?? sung;
    if (focus !== null) this.middle += (focus - this.middle) * (Math.abs(focus - this.middle) > 8 ? 0.3 : 0.03);
    this.draw(now);
  },

  draw(now) {
    const canvas = document.getElementById('lane');
    const width = canvas.clientWidth, height = canvas.clientHeight, dpr = devicePixelRatio;
    if (canvas.width !== Math.round(width * dpr)) canvas.width = Math.round(width * dpr);
    if (canvas.height !== Math.round(height * dpr)) canvas.height = Math.round(height * dpr);
    const g = canvas.getContext('2d');
    const color = (name) => this.colors.getPropertyValue(name).trim();
    const px = (t) => width - 12 - ((now - t) / this.span) * (width - 12);
    const row = height / 18; // 18 semitones tall
    const py = (note) => height / 2 - (note - this.middle) * row;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, width, height);
    g.fillStyle = color('--raised');
    for (let n = Math.floor(this.middle - 10); n < this.middle + 10; n++) if (n % 12 === 0) g.fillRect(0, py(n), width, 1);
    const step = ((width - 12) / this.span) * 60;
    g.fillStyle = color('--dim');
    for (const r of this.references) if (r.note !== null) g.fillRect(px(r.t), py(Math.round(r.note)) - row / 2, step, row);
    for (const p of this.points) {
      if (p.y === null) continue;
      g.fillStyle = color(`--${p.verdict}`);
      g.beginPath();
      g.arc(px(p.t), py(p.y), 3, 0, 7);
      g.fill();
    }
  },
};

if (typeof module !== 'undefined') module.exports = { judge, noteName };
