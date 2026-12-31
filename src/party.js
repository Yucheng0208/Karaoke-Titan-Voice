'use strict';
// Party effects, drawn by hand on a canvas. Used by the song's page and
// the app's own screens.
(function (root) {
  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const BRIGHT = ['#ff5d8f', '#ffd23f', '#3bd6c6', '#7a7dff', '#ff9f45', '#8be04e', '#ffffff'];

  // --- Shapes, each about one unit tall and centred on 0,0 ---------------------
  const dot = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = fill; g.fill(); };
  const oval = (g, x, y, rx, ry, turn, fill) => { g.beginPath(); g.ellipse(x, y, rx, ry, turn, 0, TAU); g.fillStyle = fill; g.fill(); };
  const line = (g, width, color, ...points) => {
    g.beginPath();
    points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    Object.assign(g, { lineWidth: width, strokeStyle: color, lineCap: 'round', lineJoin: 'round' });
    g.stroke();
  };
  const shape = (g, d, fill) => { g.fillStyle = fill; g.fill(new Path2D(d)); };
  const arc = (g, x, y, r, a, b, width, color) => { g.beginPath(); g.arc(x, y, r, a, b); Object.assign(g, { lineWidth: width, strokeStyle: color, lineCap: 'round' }); g.stroke(); };

  const HEART = 'M0 .42C-.62 .02-.5-.4-.22-.4-.08-.4 0-.3 0-.2 0-.3 .08-.4 .22-.4 .5-.4 .62 .02 0 .42Z';
  const DRUM_HITS = [0.04, 0.46]; // seconds, as in the recording
  const SHAPES = {
    heart(g, t, color = '#ff4d7d') {
      shape(g, HEART, color);
      oval(g, -0.2, -0.22, 0.09, 0.05, -0.6, '#ffffff99');
    },
    hand(g) { // an open hand, palm to the viewer
      for (const [color, w] of [['#b8703a', 0.05], ['#ffcf9c', 0]]) {
        for (const [x, top] of [[-0.18, -0.32], [-0.06, -0.42], [0.06, -0.41], [0.18, -0.31]]) line(g, 0.1 + w, color, [x * 0.9, 0], [x * 1.15, top]);
        line(g, 0.12 + w, color, [-0.12, 0.2], [-0.36, -0.03]);
        g.beginPath(); g.roundRect(-0.22 - w / 2, -0.08 - w / 2, 0.44 + w, 0.46 + w, 0.16); g.fillStyle = color; g.fill();
      }
    },
    clap(g, t = 0) {
      const open = 0.16 + 0.2 * Math.abs(Math.sin(t * 13));
      for (const side of [-1, 1]) {
        g.save(); g.translate(side * open, 0); g.rotate(side * open * 0.9); g.scale(-side * 0.8, 0.8); SHAPES.hand(g); g.restore();
      }
      if (open < 0.22) for (const a of [-2.1, -1.57, -1.04]) line(g, 0.04, '#ffd23f', [Math.cos(a) * 0.48, Math.sin(a) * 0.48], [Math.cos(a) * 0.62, Math.sin(a) * 0.62]);
    },
    drum(g, t = 0) {
      const lift = Math.min(1, ...DRUM_HITS.map((at) => Math.abs(t - at) / 0.17));
      shape(g, 'M-.36-.08V.28C-.36 .45 .36 .45 .36 .28V-.08Z', '#d92f45');
      for (let i = -2; i < 2; i++) line(g, 0.025, '#ffd98a', [i * 0.17, 0.02], [i * 0.17 + 0.09, 0.34], [i * 0.17 + 0.17, 0.02]);
      oval(g, 0, -0.06, 0.38, 0.13, 0, '#ffd23f'); oval(g, 0, -0.08, 0.34, 0.1, 0, '#fff6e5');
      for (const s of [-1, 1]) { const y = -0.1 - 0.22 * lift; line(g, 0.045, '#a5672f', [s * 0.46, y - 0.28], [s * 0.1, y]); dot(g, s * 0.1, y, 0.045, '#c98546'); }
    },
    cymbals(g, t = 0) { // a pair, clashing at 0
      const apart = Math.min(0.5, 0.06 + t * 0.6), shake = Math.sin(t * 55) * 0.03 * Math.max(0, 1 - t);
      for (const s of [-1, 1]) {
        g.save(); g.translate(s * apart, 0); g.rotate(s * (0.12 + apart * 0.5) + shake);
        line(g, 0.07, '#7a2f2f', [s * 0.1, 0], [s * 0.26, 0.05]);
        oval(g, 0, 0, 0.13, 0.46, 0, '#b97a12'); oval(g, -s * 0.02, 0, 0.11, 0.44, 0, '#ffd23f');
        for (const r of [0.8, 0.55]) { g.beginPath(); g.ellipse(-s * 0.02, 0, 0.11 * r, 0.44 * r, 0, 0, TAU); Object.assign(g, { lineWidth: 0.012, strokeStyle: '#d99a1f' }); g.stroke(); }
        oval(g, s * 0.05, 0, 0.06, 0.12, 0, '#e8ad27'); g.restore();
      }
    },
    tambourine(g) {
      arc(g, 0, 0, 0.38, 0, TAU, 0.13, '#8a4a22'); arc(g, 0, 0, 0.38, 0, TAU, 0.09, '#d9823a');
      oval(g, 0, 0, 0.32, 0.32, 0, '#fff3dc'); oval(g, -0.08, -0.1, 0.14, 0.09, -0.6, '#ffffff');
      for (let i = 0; i < 8; i++) {
        g.save(); g.rotate((i / 8) * TAU); g.translate(0.38, 0);
        oval(g, 0, -0.022, 0.03, 0.085, 0, '#b97a12'); oval(g, 0.03, 0.012, 0.028, 0.08, 0, '#ffd23f'); g.restore();
      }
    },
    horn(g, t = 0) {
      const push = 1 + 0.06 * Math.sin(t * 30);
      g.save(); g.scale(push, push);
      shape(g, 'M-.3-.09L.16-.34C.24-.2 .24 .2 .16 .34L-.3 .09Z', '#ffb52e'); oval(g, 0.17, 0, 0.09, 0.35, 0, '#d9801a'); oval(g, 0.18, 0, 0.055, 0.27, 0, '#7a3c06');
      dot(g, -0.36, 0, 0.13, '#e5384f'); oval(g, -0.4, -0.05, 0.04, 0.025, -0.6, '#ffffff99'); g.restore();
      for (let i = 0; i < 3; i++) arc(g, 0.2, 0, 0.18 + 0.1 * i + ((t * 0.5) % 0.1), -0.5, 0.5, 0.035, `rgba(255,255,255,${0.9 - i * 0.25})`);
    },
    tomato(g) {
      dot(g, 0, 0.03, 0.4, '#b3202c'); dot(g, -0.02, 0.01, 0.37, '#e8394a'); oval(g, -0.17, -0.1, 0.09, 0.06, -0.6, '#ffffff77');
      for (let i = 0; i < 5; i++) { g.save(); g.translate(0, -0.33); g.rotate((i / 5) * TAU); shape(g, 'M0 0Q.05 .1 0 .22Q-.05 .1 0 0Z', '#3f9b3a'); g.restore(); }
      line(g, 0.05, '#3f9b3a', [0, -0.33], [0.04, -0.46]);
    },
    splat(g) {
      for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, r = 0.34 + 0.16 * ((i * 7) % 3); line(g, 0.13, '#d92f3e', [0, 0], [Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8]); dot(g, Math.cos(a) * r, Math.sin(a) * r, 0.085, '#d92f3e'); }
      dot(g, 0, 0, 0.33, '#e8394a'); for (let i = 0; i < 6; i++) oval(g, Math.cos(i * 2.2) * 0.17, Math.sin(i * 2.2) * 0.17, 0.035, 0.02, i, '#ffe2a8');
    },
    weed(g) { // tumbleweed
      for (let i = 0; i < 11; i++) { g.beginPath(); g.ellipse(Math.cos(i) * 0.05, Math.sin(i * 2) * 0.05, 0.43 - (i % 4) * 0.05, 0.18 + (i % 5) * 0.055, i * 0.6, 0, TAU); Object.assign(g, { lineWidth: 0.022, strokeStyle: i % 2 ? '#c99a58' : '#96692f' }); g.stroke(); }
    },
    rooster(g, t = 0) {
      const crow = Math.max(0, Math.sin(t * 3));
      for (const [x, y, turn, color] of [[-0.42, -0.05, -0.5, '#2f7d6b'], [-0.4, 0.05, -0.9, '#e5384f'], [-0.36, 0.14, -1.2, '#e09a2f']]) oval(g, x, y, 0.07, 0.22, turn, color);
      line(g, 0.035, '#e09a2f', [-0.05, 0.3], [-0.05, 0.47], [0.05, 0.47]); line(g, 0.035, '#e09a2f', [0.09, 0.3], [0.09, 0.47], [0.19, 0.47]);
      oval(g, 0, 0.12, 0.33, 0.24, -0.25, '#fff3dc'); oval(g, -0.05, 0.12, 0.17, 0.11, -0.3, '#e8c48c');
      g.save(); g.translate(0.2, 0.02); g.rotate(-crow * 0.35);
      line(g, 0.2, '#fff3dc', [0, 0.02], [0.06, -0.24]);
      for (const [x, y] of [[-0.02, -0.4], [0.06, -0.43], [0.13, -0.38]]) dot(g, x, y, 0.06, '#e5384f');
      dot(g, 0.07, -0.26, 0.13, '#fff3dc'); dot(g, 0.1, -0.29, 0.022, '#222');
      shape(g, `M.17-.3L.34-${0.26 + crow * 0.06}L.18-.24Z`, '#ffb52e'); shape(g, `M.17-.24L.3-${0.21 - crow * 0.07}L.15-.19Z`, '#e08a1e'); oval(g, 0.17, -0.12, 0.035, 0.06, 0, '#e5384f');
      g.restore();
    },
    stick(g, t, color = '#3bd6c6') { // light stick, glowing
      g.save(); g.shadowColor = color; g.shadowBlur = 24; line(g, 0.12, color, [0, 0.05], [0, -0.42]); g.restore();
      line(g, 0.05, '#ffffffcc', [0, 0], [0, -0.38]); line(g, 0.13, '#e9e6f2', [0, 0.16], [0, 0.42]);
    },
    note(g, t, color = '#ffd23f') {
      line(g, 0.06, color, [0.1, 0.24], [0.1, -0.4]); shape(g, 'M.07-.43C.12-.26 .34-.24 .28 .02C.26-.12 .16-.16 .07-.18Z', color); oval(g, -0.02, 0.27, 0.15, 0.11, -0.35, color);
    },
  };

  function draw(g, name, x, y, size, turn = 0, t = 0, ...rest) {
    g.save(); g.translate(x, y); g.rotate(turn); g.scale(size, size); SHAPES[name](g, t, ...rest); g.restore();
  }

  // --- Effects. Each returns actors: { life, draw(g, t) }, sizes in 1/100 of the height ---
  const fadeOut = (t, life, last = 0.6) => Math.min(1, Math.max(0, (life - t) / last));
  const EFFECTS = {
    fireworks: (W) => Array.from({ length: 7 }, (_, i) => {
      const x = rand(W * 0.12, W * 0.88), top = rand(14, 40), start = i * 0.38 + rand(0, 0.2), rise = 0.75, colors = [pick(BRIGHT), pick(BRIGHT)];
      const sparks = Array.from({ length: 64 }, (_u, n) => { const a = rand(0, TAU), v = (n % 3 ? 26 : 15) * rand(0.85, 1.08); return { vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: colors[n % 3 ? 0 : 1] }; });
      return { life: start + rise + 1.9, draw(g, now) {
        const t = now - start;
        if (t < 0) return;
        g.globalCompositeOperation = 'lighter';
        if (t < rise) {
          const at = (s) => 100 - (100 - top) * (1 - (1 - s / rise) ** 2);
          for (let k = 0; k < 9; k++) { const s = t - k * 0.022; if (s > 0) { g.globalAlpha = 1 - k / 9; dot(g, x + Math.sin(s * 30) * 0.25, at(s), 0.55 - k * 0.045, '#ffdf9a'); } }
          return;
        }
        const b = t - rise;
        if (b < 0.12) { g.globalAlpha = 1 - b / 0.12; dot(g, x, top, 5, '#ffffff'); }
        const drag = (s) => (1 - Math.exp(-2.6 * s)) / 1.5;
        for (const p of sparks) {
          g.globalAlpha = Math.max(0, 1 - b / 1.9) * (b > 1 ? rand(0.4, 1) : 1);
          const pos = (s) => [x + p.vx * drag(s), top + p.vy * drag(s) + 4.5 * s * s];
          line(g, 0.42, p.c, pos(Math.max(0, b - 0.09)), pos(b));
        }
      } };
    }),
    cheer: (W) => Array.from({ length: 90 }, (_, i) => {
      const left = i % 2, v = rand(45, 105), a = rand(0.75, 1.35), c = pick(BRIGHT), spin = rand(4, 11), size = rand(1, 1.9), sway = rand(0, 6);
      return { life: 3.6, draw(g, t) {
        const s = (1 - Math.exp(-1.7 * t)) / 1.7;
        const x = (left ? 0 : W) + (left ? 1 : -1) * Math.cos(a) * v * 1.5 * s + Math.sin(t * 3 + sway) * 1.5, y = 98 - Math.sin(a) * v * 1.65 * s + 9 * t * t;
        g.globalAlpha = fadeOut(t, 3.6); g.translate(x, y); g.rotate(t * spin * 0.5); g.scale(1, Math.cos(t * spin)); g.fillStyle = c;
        if (i % 5) g.fillRect(-size / 2, -size / 3, size, size * 0.66);
        else { g.beginPath(); for (let k = 0; k <= 10; k++) g.lineTo(k * 0.55, Math.sin(k * 1.2 + t * 6) * 0.7); Object.assign(g, { lineWidth: 0.55, strokeStyle: c }); g.stroke(); }
      } };
    }),
    hearts: (W) => Array.from({ length: 16 }, () => {
      const x = rand(5, W - 5), start = rand(0, 1.2), size = rand(3.5, 7), sway = rand(0, 6), c = pick(['#ff4d7d', '#ff7aa8', '#ff2f5e']);
      return { life: 4.4, draw(g, now) { const t = now - start; if (t < 0) return; g.globalAlpha = fadeOut(t, 3.2, 1); draw(g, 'heart', x + Math.sin(t * 2 + sway) * 3, 104 - t * 27, size * (1 + 0.08 * Math.sin(t * 9)), Math.sin(t * 2 + sway) * 0.2, t, c); } };
    }),
    encore: (W) => Array.from({ length: Math.round(W / 9) }, (_, i) => {
      const c = BRIGHT[i % 6];
      return { life: 4.5, draw(g, t) { const up = Math.min(1, t / 0.4, (4.5 - t) / 0.5); draw(g, 'stick', 4 + i * 9, 111 - 14 * up, 15, Math.sin(t * 4.2) * 0.45, t, c); } };
    }),
    laugh: (W) => Array.from({ length: 12 }, (_, i) => { // HA HA HA, bouncing
      const x = W * (0.06 + (i % 6) * 0.175) + rand(-3, 3), y = (i < 6 ? 34 : 74) + rand(-10, 10), start = i * 0.13, size = rand(9, 14), c = BRIGHT[i % 6];
      return { life: 3.4, draw(g, now) {
        const t = now - start;
        if (t < 0) return;
        const grow = Math.min(1, t * 6) * (1 + 0.12 * Math.sin(t * 16));
        g.globalAlpha = fadeOut(now, 3.4, 0.5);
        g.translate(x, y - Math.abs(Math.sin(t * 7)) * 5); g.rotate(Math.sin(t * 9 + i) * 0.2); g.scale(grow, grow);
        Object.assign(g, { font: `900 ${size}px "Arial Rounded MT Bold", "Arial Black", sans-serif`, textAlign: 'center', textBaseline: 'middle', lineJoin: 'round', lineWidth: size * 0.16, strokeStyle: '#1b1030', fillStyle: c });
        g.strokeText('HA', 0, 0); g.fillText('HA', 0, 0);
      } };
    }),
    drum: (W) => [{ life: 1.3, draw(g, t) {
      const seen = fadeOut(t, 1.3, 0.35);
      g.globalAlpha = seen; draw(g, 'drum', W / 2, 82, 24, 0, t);
      for (const at of DRUM_HITS) if (t > at) { g.globalAlpha = seen * Math.max(0, 0.8 - (t - at) * 2); arc(g, W / 2, 80, 9 + (t - at) * 55, 0, TAU, 0.8, '#ffd23f'); }
    } }],
    cymbal: (W) => [{ life: 1.9, draw(g, t) {
      g.globalAlpha = fadeOut(t, 1.9, 0.5); draw(g, 'cymbals', W / 2, 74, 34, 0, t);
      for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, r = 7 + t * 45; g.globalAlpha = Math.max(0, 1 - t * 1.6); line(g, 0.8, i % 2 ? '#ffd23f' : '#ffffff', [W / 2 + Math.cos(a) * r, 74 + Math.sin(a) * r], [W / 2 + Math.cos(a) * (r + 6), 74 + Math.sin(a) * (r + 6)]); }
    } }],
    tambourine: (W) => [-1, 0, 1].map((s) => ({ life: 1.7, draw(g, t) {
      const shake = t < 1.05 ? Math.sin((t / 0.16) * Math.PI) : 0;
      g.globalAlpha = Math.min(1, t * 10, fadeOut(t, 1.7, 0.4)); draw(g, 'tambourine', W / 2 + s * 30, 78 - Math.abs(shake) * 4, 20, shake * 0.35 + s * 0.2, t);
      if (shake) for (const side of [-1, 1]) arc(g, W / 2 + s * 30, 78, 13 + Math.abs(shake) * 2, side > 0 ? -0.4 : Math.PI - 0.4, side > 0 ? 0.4 : Math.PI + 0.4, 0.6, '#ffffffaa');
    } })),
    horn: (W) => [-1, 1].map((s) => ({ life: 1.3, draw(g, t) { g.globalAlpha = fadeOut(t, 1.3, 0.3); const x = W / 2 - s * (W / 2 + 8 - Math.min(1, t * 7) * 19); g.translate(x, 74); g.scale(s, 1); draw(g, 'horn', 0, 0, 20, -0.25, t); } })),
    boo: (W) => Array.from({ length: 7 }, (_, i) => {
      const start = i * 0.22, from = i % 2 ? -8 : W + 8, x = rand(W * 0.15, W * 0.85), y = rand(14, 58);
      return { life: 3.6, draw(g, now) {
        const t = (now - start) / 0.55;
        if (t < 0) return;
        if (t < 1) { draw(g, 'tomato', from + (x - from) * t, 95 + (y - 95) * t - Math.sin(t * Math.PI) * 18, 7, t * 9); return; }
        g.globalAlpha = fadeOut(now, 3.6, 0.9); draw(g, 'splat', x, y + (now - start - 0.55) * 1.6, 10 * Math.min(1, 0.6 + (t - 1) * 4), i);
      } };
    }),
    crickets: (W) => [{ life: 4, draw(g, t) { const x = -8 + (W + 16) * (t / 4); draw(g, 'weed', x, 88 - Math.abs(Math.sin(t * 4)) * 9, 12, t * 7); } }],
    rooster: (W) => [{ life: 2.4, draw(g, t) { const up = Math.min(1, t * 5, (2.4 - t) * 5); draw(g, 'rooster', W * 0.84, 114 - up * 32, 26, 0, t + 0.25); for (let i = 0; i < 3; i++) if (t > 0.3 + i * 0.3) { g.globalAlpha = fadeOut(t, 2.2, 0.8); draw(g, 'note', W * 0.84 + 13 + i * 5, 66 - i * 9 - t * 3, 7, Math.sin(t * 25 + i) * 0.5, t, BRIGHT[i]); } } }],
    applause: (W) => Array.from({ length: 9 }, (_, i) => {
      const y = 9 + ((i * 29) % 52), size = rand(6, 9), v = rand(0.8, 1.15), start = i * 0.28;
      return { life: 7, draw(g, now) { const t = now - start; if (t > 0) draw(g, 'clap', W + 8 - t * v * (W + 16) / 4.4, y, size, Math.sin(t * 3 + i) * 0.12, t + i); } };
    }),
  };

  class Party {
    constructor(canvas) {
      this.canvas = canvas;
      this.g = canvas.getContext('2d');
      this.actors = [];
      this.waiting = null; // { accent } while a song is being prepared
      this.running = false;
    }

    play(name) {
      const { clientWidth, clientHeight } = this.canvas;
      if (!clientHeight || !Object.hasOwn(EFFECTS, name)) return;
      const start = performance.now();
      this.actors.push(...EFFECTS[name]((clientWidth / clientHeight) * 100).map((a) => ({ ...a, start })));
      this.actors = this.actors.slice(-400); // someone is leaning on the button
      this.run();
    }

    // Swinging lights and hopping notes until called with null.
    wait(accent, quiet = false) {
      this.quiet = quiet; // lights without the notes
      if (accent === this.waiting) return;
      this.waiting = accent;
      if (accent) this.run();
    }

    run() {
      if (this.running) return;
      this.running = true;
      const step = () => {
        this.running = this.actors.length > 0 || Boolean(this.waiting);
        this.frame(performance.now());
        if (this.running) requestAnimationFrame(step);
      };
      step();
    }

    frame(now) {
      const { canvas, g } = this;
      const width = canvas.clientWidth, height = canvas.clientHeight, scale = Math.min(2, root.devicePixelRatio || 1);
      if (canvas.width !== Math.round(width * scale) || canvas.height !== Math.round(height * scale)) { canvas.width = Math.round(width * scale); canvas.height = Math.round(height * scale); }
      const unit = canvas.height / 100;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, canvas.width, canvas.height);
      if (!height) return;
      g.setTransform(unit, 0, 0, unit, 0, 0);
      if (this.waiting) this.lights(now / 1000, canvas.width / unit);
      this.actors = this.actors.filter((a) => (now - a.start) / 1000 < a.life);
      for (const a of this.actors) { g.save(); a.draw(g, (now - a.start) / 1000); g.restore(); }
    }

    lights(t, W) {
      const { g } = this, colors = [this.waiting, '#7a5cff', '#3bd6c6', '#ffd23f'];
      g.save();
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const x = W * (0.14 + i * 0.24), a = Math.sin(t * (0.9 + i * 0.17) + i * 1.7) * 0.5;
        const beam = g.createLinearGradient(0, 100, Math.sin(a) * 100, 100 - Math.cos(a) * 100);
        beam.addColorStop(0, `${colors[i]}66`); beam.addColorStop(1, `${colors[i]}00`);
        g.beginPath(); g.moveTo(x - 1.5, 101); g.lineTo(x + Math.sin(a - 0.13) * 130, 100 - Math.cos(a - 0.13) * 130); g.lineTo(x + Math.sin(a + 0.13) * 130, 100 - Math.cos(a + 0.13) * 130); g.lineTo(x + 1.5, 101);
        g.fillStyle = beam; g.fill();
      }
      g.restore();
      for (let i = 0; i < 7 && !this.quiet; i++) {
        const hop = Math.abs(Math.sin(t * 3.4 + i * 0.55));
        // To the left and right of the QR code.
        draw(g, 'note', i < 4 ? 8 + i * 9 : W - 8 - (6 - i) * 9, 84 - hop * 9, 8 + hop, Math.sin(t * 3.4 + i * 0.55) * 0.2, t, colors[i % 4]);
      }
    }
  }

  root.Party = Party;
})(globalThis);
