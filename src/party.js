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
  const HEART_SMALL = 'M0 .1C-.15 .005-.12-.095-.053-.095-.02-.095 0-.072 0-.048 0-.072 .02-.095 .053-.095 .12-.095 .15 .005 0 .1Z';
  const DRUM_HITS = [0.04, 0.46]; // seconds, as in the recording
  const SCALE = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'], KEYS = ['#ff5d8f', '#ff8a3c', '#ffd23f', '#7be03d', '#3bd6c6', '#4aa8ff', '#b06bff'];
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
    woodfish(g, t = 0) { // lacquered, with a slit for a mouth and a mallet that strikes at 0.04
      const near = Math.max(0, 1 - Math.abs(t - 0.04) / 0.16);
      shape(g, 'M-.5 .36C-.56 .5 .56 .5 .5 .36 .4 .28-.4 .28-.5 .36Z', '#d99a1f'); shape(g, 'M-.42 .36C-.4 .42 .4 .42 .42 .36Z', '#ffd98a');
      arc(g, -0.3, -0.24, 0.13, 1.9, 6.1, 0.09, '#7d1420'); arc(g, -0.3, -0.24, 0.13, 1.9, 6.1, 0.045, '#ffc83d'); // the handle, a curled tail
      shape(g, 'M-.46 .12C-.46-.16-.24-.33 .04-.31 .32-.29 .48-.1 .46 .13 .44 .32 .24 .39 0 .39-.26 .39-.46 .33-.46 .12Z', '#7d1420');
      shape(g, 'M-.42 .11C-.42-.13-.22-.29 .04-.27 .29-.25 .44-.09 .42 .12 .4 .29 .22 .35 0 .35-.24 .35-.42 .3-.42 .11Z', '#d3283a');
      for (const [x, y] of [[-0.2, -0.07], [-0.06, -0.12], [-0.13, 0.03], [-0.27, 0.04]]) arc(g, x, y, 0.075, -1.2, 1.2, 0.022, '#ffc83d');
      dot(g, 0.2, -0.1, 0.075, '#ffc83d'); dot(g, 0.2, -0.1, 0.05, '#ffffff'); dot(g, 0.215, -0.095, 0.028, '#2b0a10');
      line(g, 0.065, '#2b0a10', [-0.08, 0.19], [0.18, 0.17], [0.43, 0.1]); dot(g, -0.08, 0.19, 0.055, '#2b0a10');
      oval(g, 0.02, -0.21, 0.13, 0.03, 0.03, '#ffffff66');
      g.save(); g.translate(0.62, -0.66); g.rotate(0.3 - 0.55 * near); line(g, 0.045, '#a5672f', [0, 0], [-0.4, 0.3]); oval(g, -0.42, 0.32, 0.12, 0.085, -0.64, '#ffe2a8'); g.restore();
    },
    train(g, t = 0) { // a steam engine and two coaches, heading right
      for (let i = 0; i < 9; i++) { const p = (t * 1.1 + i / 9) % 1; g.save(); g.globalAlpha *= 0.8 * (1 - p); dot(g, 0.86 - p * 1.3, -0.5 - p * 0.45, 0.07 + p * 0.16, '#ffffff'); g.restore(); }
      for (const [x, c] of [[-1.9, '#3b8bd0'], [-0.95, '#e09a2f']]) {
        g.fillStyle = '#2b2140'; g.fillRect(x - 0.05, 0.2, 1, 0.05); g.beginPath(); g.roundRect(x, -0.3, 0.86, 0.5, 0.05); g.fillStyle = c; g.fill();
        g.fillStyle = '#fff3dc'; for (let k = 0; k < 3; k++) g.fillRect(x + 0.08 + k * 0.26, -0.2, 0.18, 0.18);
        for (const k of [0.18, 0.68]) SHAPES.wheel(g, x + k, 0.27, 0.11, t);
      }
      shape(g, 'M.02-.42H.4V.2H.02Z', '#b3202c'); shape(g, 'M-.03-.48H.45V-.41H-.03Z', '#2b2140'); shape(g, 'M.1-.32H.32V-.1H.1Z', '#bfe6ff');
      shape(g, 'M.4-.18H.98C1.06-.18 1.06 .2 .98 .2H.4Z', '#d92f45'); shape(g, 'M.56-.18H.61V.2H.56ZM.76-.18H.81V.2H.76Z', '#ffd23f');
      shape(g, 'M.8-.18L.76-.44H.96L.92-.18Z', '#2b2140'); arc(g, 0.6, -0.18, 0.08, Math.PI, TAU, 0.05, '#ffd23f'); dot(g, 1.03, -0.05, 0.055, '#fff6c8');
      shape(g, 'M0 .18H1.06L1.2 .36H1V.26H0Z', '#2b2140');
      for (const x of [0.2, 0.52, 0.82]) SHAPES.wheel(g, x, 0.25, 0.135, t);
      const a = t * 10; line(g, 0.04, '#d8d8e4', ...[0.2, 0.52, 0.82].map((x) => [x + Math.cos(a) * 0.07, 0.25 + Math.sin(a) * 0.07]));
    },
    wheel(g, x, y, r, t) {
      dot(g, x, y, r, '#2b2140'); dot(g, x, y, r * 0.75, '#8d8fa8'); dot(g, x, y, r * 0.55, '#3a3052');
      for (let i = 0; i < 3; i++) { const a = t * 10 + (i / 3) * Math.PI, c = Math.cos(a) * r * 0.7, s = Math.sin(a) * r * 0.7; line(g, r * 0.14, '#8d8fa8', [x - c, y - s], [x + c, y + s]); }
    },
    lips(g, t = 0, color = '#e5264f') { // the mark of a kiss
      shape(g, 'M-.5 0C-.36-.12-.24-.31-.12-.31-.05-.31-.03-.25 0-.25 .03-.25 .05-.31 .12-.31 .24-.31 .36-.12 .5 0 .3-.04 .14-.05 0-.02-.14-.05-.3-.04-.5 0Z', color);
      shape(g, 'M-.47 .045C-.3 .02-.12 .015 0 .045 .12 .015 .3 .02 .47 .045 .34 .23 .18 .32 0 .32-.18 .32-.34 .23-.47 .045Z', color);
      for (const x of [-0.27, -0.16, -0.06, 0.05, 0.15, 0.26]) { line(g, 0.014, '#ffffff66', [x * 0.95, -0.1], [x * 0.8, -0.2]); line(g, 0.014, '#ffffff66', [x * 0.95, 0.1], [x * 0.8, 0.24 - Math.abs(x) * 0.25]); }
    },
    bill(g, t, color = '#4fae6a') {
      g.beginPath(); g.roundRect(-0.5, -0.24, 1, 0.48, 0.04); g.fillStyle = '#e9ffe9'; g.fill();
      g.beginPath(); g.roundRect(-0.46, -0.2, 0.92, 0.4, 0.03); g.fillStyle = color; g.fill();
      dot(g, 0, 0, 0.15, '#e9ffe9'); shape(g, HEART_SMALL, color); for (const x of [-0.34, 0.34]) dot(g, x, 0, 0.05, '#e9ffe9');
    },
    ship(g, t = 0) { // a steamer, letting off steam
      for (let i = 0; i < 7; i++) {
        const s = (t * 0.75 + i / 7) % 1;
        if (t * 0.75 + i / 7 < 1) continue;
        g.save(); g.globalAlpha *= 0.85 * (1 - s); dot(g, 0.02 - s * 0.35, -0.42 - s * 0.55, 0.06 + s * 0.13, '#ffffff'); g.restore();
      }
      shape(g, 'M-.1-.4H.14V-.1H-.1Z', '#e5384f'); shape(g, 'M-.1-.36H.14V-.28H-.1Z', '#ffffff'); shape(g, 'M-.12-.44H.16V-.38H-.12Z', '#2b2140');
      shape(g, 'M-.34-.14H.34V.1H-.34Z', '#fff3dc'); shape(g, 'M-.38-.16H.38V-.11H-.38Z', '#d9801a');
      for (let i = 0; i < 4; i++) { dot(g, -0.24 + i * 0.16, 0, 0.05, '#2b6ea8'); dot(g, -0.255 + i * 0.16, -0.015, 0.018, '#ffffffcc'); }
      shape(g, 'M-.56 .08H.6L.44 .38H-.42Z', '#28406e'); shape(g, 'M-.56 .08H.6L.565 .145H-.53Z', '#ffffff'); shape(g, 'M-.455 .3H.485L.44 .38H-.42Z', '#d92f45');
    },
    thumb(g, t = 0, color = '#3b8bff') { // thumbs up on a round badge
      dot(g, 0, 0, 0.5, '#ffffff'); dot(g, 0, 0, 0.45, color);
      const d = 'M-.09-.03C-.02-.08 .02-.17 .03-.27 .04-.35 .16-.33 .16-.21 .16-.15 .14-.1 .12-.05H.24C.31-.05 .33 .03 .28 .07 .32 .11 .3 .17 .26 .18 .28 .23 .25 .28 .2 .28 .2 .32 .17 .34 .12 .34H.02C-.03 .34-.06 .31-.09 .29Z';
      shape(g, d, '#ffffff'); g.beginPath(); g.roundRect(-0.27, -0.04, 0.14, 0.36, 0.03); g.fillStyle = '#ffffff'; g.fill();
    },
    keys(g, pressed = -1) { // a grand piano's keys, one of them down
      g.beginPath(); g.roundRect(-0.72, -0.3, 1.44, 0.2, 0.05); g.fillStyle = '#2b1a24'; g.fill(); g.fillStyle = '#d99a1f'; g.fillRect(-0.72, -0.12, 1.44, 0.025);
      for (let i = 0; i < 7; i++) {
const down = i === pressed, x = -0.7 + i * 0.2;
        g.beginPath(); g.roundRect(x + 0.006, -0.1, 0.188, down ? 0.53 : 0.5, [0, 0, 0.03, 0.03]); g.fillStyle = down ? KEYS[i] : '#fffaf0'; g.fill();
        if (!down) { g.fillStyle = '#c9c0b0'; g.fillRect(x + 0.006, 0.375, 0.188, 0.025); }
      }
      for (const i of [1, 2, 4, 5, 6]) { g.beginPath(); g.roundRect(-0.7 + i * 0.2 - 0.055, -0.1, 0.11, 0.3, [0, 0, 0.02, 0.02]); g.fillStyle = '#1b1017'; g.fill(); g.fillStyle = '#54424c'; g.fillRect(-0.7 + i * 0.2 - 0.035, -0.1, 0.07, 0.25); }
    },
    guitar(g, t = 0) {
      const shake = Math.sin(t * 90) * 0.006 * Math.max(0, 2 - t);
      shape(g, 'M-.05-.02H.05V-.62H-.05Z', '#6b3d20'); for (let i = 0; i < 6; i++) { g.fillStyle = '#e8d6b0'; g.fillRect(-0.05, -0.58 + i * 0.085, 0.1, 0.01); }
      shape(g, 'M-.06-.6H.06L.085-.8H-.085Z', '#8a4a22'); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) dot(g, s * 0.1, -0.65 - i * 0.055, 0.022, '#ffe2a8');
      const body = 'M0-.13C.13-.16 .24-.1 .22 .03 .2 .12 .32 .16 .32 .32 .32 .5 .16 .56 0 .56S-.32 .5-.32 .32C-.32 .16-.2 .12-.22 .03-.24-.1-.13-.16 0-.13Z';
      shape(g, body, '#8a4a22'); g.save(); g.translate(0, 0.016); g.scale(0.92, 0.94); shape(g, body, '#e8963c'); g.restore();
      dot(g, 0, 0.13, 0.1, '#ffd98a'); dot(g, 0, 0.13, 0.08, '#3a1f10'); g.fillStyle = '#6b3d20'; g.fillRect(-0.11, 0.38, 0.22, 0.035);
      for (let i = 0; i < 6; i++) line(g, 0.007, '#fff6e5', [-0.035 + i * 0.014, -0.62], [-0.035 + i * 0.014 + shake * (i % 2 ? 1 : -1), 0.13], [-0.045 + i * 0.018, 0.39]);
    },
    bell(g) { // a hand bell
      dot(g, 0, 0.36, 0.085, '#b97a12'); shape(g, 'M0-.34C-.24-.34-.25-.06-.28 .12-.3 .22-.4 .26-.4 .33H.4C.4 .26 .3 .22 .28 .12 .25-.06 .24-.34 0-.34Z', '#ffd23f');
      shape(g, 'M.06-.33C.2-.3 .2-.06 .23 .12 .25 .22 .32 .26 .33 .33H.4C.4 .26 .3 .22 .28 .12 .25-.06 .24-.34 .06-.33Z', '#d99a1f'); g.beginPath(); g.roundRect(-0.42, 0.29, 0.84, 0.07, 0.035); g.fillStyle = '#e8ad27'; g.fill();
      arc(g, 0, -0.4, 0.07, 0, TAU, 0.045, '#d99a1f'); line(g, 0.04, '#fff3b8', [-0.14, -0.18], [-0.18, 0.1]);
    },
    gong(g, t = 0) {
      const swing = Math.sin(t * 7) * 0.05 * Math.exp(-t * 0.8), near = Math.max(0, 1 - Math.abs(t - 0.03) / 0.25);
      for (const x of [-0.56, 0.56]) { line(g, 0.07, '#8f1d2c', [x, -0.56], [x, 0.56]); line(g, 0.07, '#8f1d2c', [x - 0.12, 0.57], [x + 0.12, 0.57]); }
      line(g, 0.08, '#c62f3f', [-0.68, -0.56], [0.68, -0.56]); for (const s of [-1, 1]) dot(g, s * 0.7, -0.56, 0.055, '#ffc83d');
      g.save(); g.translate(0, -0.54); g.rotate(swing); g.translate(0, 0.54); for (const s of [-1, 1]) line(g, 0.02, '#ffe2a8', [s * 0.2, -0.54], [s * 0.2, -0.33]);
      dot(g, 0, 0.02, 0.42, '#a86a10'); dot(g, 0, 0.02, 0.39, '#e8ad27'); arc(g, 0, 0.02, 0.3, 0, TAU, 0.018, '#b97a12'); arc(g, 0, 0.02, 0.21, 0, TAU, 0.014, '#b97a12'); dot(g, 0, 0.02, 0.12, '#ffd970'); oval(g, -0.15, -0.16, 0.12, 0.05, -0.7, '#ffffff66'); g.restore();
      g.save(); g.translate(0.62, 0.42); g.rotate(-0.35 - near * 0.5); line(g, 0.045, '#a5672f', [0, 0], [-0.3, -0.3]); oval(g, -0.33, -0.33, 0.1, 0.075, 0.78, '#e5384f'); g.restore();
    },
    cup(g) {
      for (const s of [-1, 1]) arc(g, s * 0.3, -0.2, 0.14, s > 0 ? -1.7 : 1.4, s > 0 ? 1.75 : 4.85, 0.055, '#d99a1f');
      shape(g, 'M-.32-.42H.32C.32-.08 .2 .1 .06 .14V.28H-.06V.14C-.2 .1-.32-.08-.32-.42Z', '#ffc83d'); shape(g, 'M.14-.42H.32C.32-.08 .2 .1 .06 .14V.28H0V.14C.1 .05 .15-.1 .14-.42Z', '#e0a020');
      oval(g, 0, -0.42, 0.32, 0.055, 0, '#fff0b0'); oval(g, 0, -0.41, 0.27, 0.035, 0, '#a86a10'); shape(g, 'M-.18 .28H.18L.22 .36H-.22Z', '#d99a1f'); shape(g, 'M-.26 .36H.26V.48H-.26Z', '#5a2c1a');
      shape(g, 'M0-.3L.045-.19 .16-.18 .07-.1 .1 .01 0-.05-.1 .01-.07-.1-.16-.18-.045-.19Z', '#fff6c8'); line(g, 0.03, '#ffffff99', [-0.24, -0.33], [-0.2, -0.12]);
    },
    crown(g) {
      shape(g, 'M-.42 .26L-.5-.2-.24 .02 0-.34 .24 .02 .5-.2 .42 .26Z', '#ffc83d'); shape(g, 'M0-.34L.24 .02 .5-.2 .42 .26H0Z', '#f0b02c'); g.beginPath(); g.roundRect(-0.43, 0.2, 0.86, 0.13, 0.04); g.fillStyle = '#e09a1f'; g.fill();
      for (const [x, y, c] of [[-0.5, -0.22, '#ff5d8f'], [0, -0.37, '#3bd6c6'], [0.5, -0.22, '#ff5d8f']]) { dot(g, x, y, 0.06, c); dot(g, x - 0.018, y - 0.018, 0.018, '#ffffffcc'); }
      for (const [x, c] of [[-0.26, '#7a7dff'], [0, '#e5384f'], [0.26, '#7a7dff']]) oval(g, x, 0.265, 0.05, 0.035, 0, c);
    },
    ghost(g, t = 0) {
      const w = (i) => 0.38 + Math.sin(t * 7 + i * 1.5) * 0.035;
      g.beginPath(); g.moveTo(-0.33, 0.36); g.bezierCurveTo(-0.36, -0.1, -0.34, -0.46, 0, -0.46); g.bezierCurveTo(0.34, -0.46, 0.36, -0.1, 0.33, 0.36);
      for (let i = 0; i < 4; i++) g.quadraticCurveTo(0.33 - (i + 0.5) * 0.165, i % 2 ? w(i) + 0.14 : w(i) - 0.12, 0.33 - (i + 1) * 0.165, i === 3 ? 0.36 : w(i));
      g.fillStyle = '#f3f0ff'; g.fill(); for (const s of [-1, 1]) { oval(g, s * 0.37, 0 + Math.sin(t * 5) * 0.03, 0.1, 0.055, s * -0.6, '#f3f0ff'); oval(g, s * 0.12, -0.17, 0.05, 0.075, 0, '#241a3c'); dot(g, s * 0.12 + 0.015, -0.2, 0.018, '#ffffff'); oval(g, s * 0.21, -0.05, 0.045, 0.025, 0, '#ffb3cf'); }
      oval(g, 0, 0, 0.065, 0.06 + Math.abs(Math.sin(t * 6)) * 0.045, 0, '#241a3c'); oval(g, 0, 0.045, 0.035, 0.022, 0, '#ff6f91');
    },
    cushion(g, t = 0) { // a whoopee cushion, giving way
      const press = Math.min(1, t * 9), flap = Math.sin(t * 70) * 0.05 * (t < 1.1 ? 1 : 0);
      g.save(); g.scale(1 + press * 0.08, 1 - press * 0.28 * Math.min(1, 0.4 + t)); oval(g, 0, 0.05, 0.42, 0.36, 0, '#a8283c'); oval(g, 0, 0.02, 0.4, 0.33, 0, '#ff7a8f'); oval(g, -0.14, -0.12, 0.13, 0.06, -0.5, '#ffffff66'); for (const s of [-1, 1]) { arc(g, s * 0.13, 0.03, 0.045, Math.PI, TAU, 0.025, '#7d1420'); } arc(g, 0, 0.1, 0.08, 0.2, Math.PI - 0.2, 0.025, '#7d1420'); g.restore();
      shape(g, `M.34-.04L.58-${(0.12 + flap).toFixed(3)}V${(0.16 - flap).toFixed(3)}L.34 .12Z`, '#d9485f');
    },
    rocket(g, t = 0) {
      for (const [w, h, c] of [[0.15, 0.42, '#ff7a2f'], [0.1, 0.3, '#ffd23f'], [0.05, 0.17, '#ffffff']]) shape(g, `M${-w} .3Q0 ${(0.3 + h * (1.5 + 0.35 * Math.sin(t * 50 + w * 40))).toFixed(3)} ${w} .3Z`, c);
      for (const s of [-1, 1]) { g.save(); g.scale(s, 1); shape(g, 'M.14 .04C.3 .1 .32 .24 .3 .4L.14 .28Z', '#d92f45'); g.restore(); }
      shape(g, 'M0-.56C.16-.42 .2-.2 .18 .02L.13 .3H-.13L-.18 .02C-.2-.2-.16-.42 0-.56Z', '#f4f2fb'); shape(g, 'M.05-.5C.16-.4 .2-.2 .18 .02L.13 .3H.06C.12 .05 .13-.25 .05-.5Z', '#c9c6dc'); shape(g, 'M0-.56C.08-.49 .13-.41 .155-.31H-.155C-.13-.41-.08-.49 0-.56Z', '#d92f45');
      dot(g, 0, -0.12, 0.095, '#8d8fa8'); dot(g, 0, -0.12, 0.07, '#5fc8ff'); dot(g, -0.022, -0.142, 0.02, '#ffffffcc'); shape(g, 'M-.1 .3H.1L.08 .35H-.08Z', '#54516b');
    },
    flake(g, t, color = '#ffffff') { for (let i = 0; i < 6; i++) { g.save(); g.rotate((i / 6) * TAU); line(g, 0.06, color, [0, 0], [0, -0.48]); line(g, 0.05, color, [-0.13, -0.42], [0, -0.28], [0.13, -0.42]); g.restore(); } },
    saucer(g, t = 0) {
      oval(g, 0, -0.1, 0.24, 0.24, 0, '#8be9ff99'); dot(g, 0, -0.14, 0.12, '#8be04e'); for (const s of [-1, 1]) { oval(g, s * 0.05, -0.16, 0.035, 0.05, s * 0.4, '#16331a'); line(g, 0.018, '#8be04e', [s * 0.05, -0.24], [s * 0.09, -0.31]); dot(g, s * 0.09, -0.32, 0.022, '#8be04e'); } arc(g, 0, -0.1, 0.035, 0.2, Math.PI - 0.2, 0.014, '#16331a');
      oval(g, 0, 0.05, 0.56, 0.15, 0, '#6f7396'); oval(g, 0, 0.02, 0.54, 0.12, 0, '#c9cbe0'); oval(g, 0, -0.01, 0.27, 0.05, 0, '#9a9dbb');
      for (let i = 0; i < 7; i++) dot(g, -0.42 + i * 0.14, 0.07 + 0.035 * (1 - ((i - 3) / 3) ** 2), 0.03, (i + Math.floor(t * 8)) % 2 ? '#ffd23f' : '#ff5d8f');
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
    woodfish: (W) => [{ life: 1.1, draw(g, t) {
      const seen = fadeOut(t, 1.1, 0.3), x = W / 2;
      if (t > 0.04) for (let i = 0; i < 3; i++) { const s = t - 0.04 - i * 0.1; if (s > 0) { g.globalAlpha = seen * Math.max(0, 0.7 - s); arc(g, x, 82, 14 + s * 38, -2.6, -0.54, 0.6, '#ffd98a'); } }
      g.globalAlpha = seen; draw(g, 'woodfish', x, 82, 24, 0, t);
    } }],
    whistle: (W) => [{ life: 3.4, draw(g, t) {
      g.globalAlpha = Math.min(1, t * 6, fadeOut(t, 3.4, 0.5));
      const x = W * 0.16 + t * W * 0.12;
      draw(g, 'ship', x, 80 + Math.sin(t * 3) * 1.2, 30, Math.sin(t * 3 + 1) * 0.04, t);
      for (let row = 0; row < 2; row++) { g.beginPath(); g.moveTo(-5, 105); for (let k = -5; k <= W + 5; k += 3) g.lineTo(k, 91 + row * 4 + Math.sin(k * 0.22 + t * (row ? -3 : 4)) * 1.3); g.lineTo(W + 5, 105); g.closePath(); g.fillStyle = row ? '#1f5f9ecc' : '#3b8bd0aa'; g.fill(); }
    } }],
    tornado: (W) => {
      const bits = Array.from({ length: 34 }, () => ({ h: rand(0, 1), a: rand(0, TAU), v: rand(5, 9), c: pick(BRIGHT), s: rand(0.5, 1.3) }));
      return [{ life: 3.8, draw(g, t) {
        const seen = Math.min(1, t * 3, fadeOut(t, 3.8, 0.7)), x = W * (0.12 + 0.76 * (t / 3.8));
        // Height 0 is the ground; the funnel sways more the higher it gets.
        const at = (h) => [x + Math.sin(t * 2.6 + h * 3) * 7 * h, 97 - h * 80], wide = (h) => 2 + 22 * h ** 1.5;
        const bit = (p, front) => { const h = (p.h + t * 0.25) % 1, a = p.a + t * p.v; if (Math.sin(a) > 0 !== front) return; const [cx, cy] = at(h); g.save(); g.globalAlpha = seen; g.translate(cx + Math.cos(a) * (wide(h) + 3), cy + Math.sin(a) * wide(h) * 0.22); g.rotate(a * 2); g.fillStyle = p.c; g.fillRect(-p.s, -p.s / 2, p.s * 2, p.s); g.restore(); };
        for (const p of bits) bit(p, false);
        for (let i = 0; i <= 26; i++) {
          const h = i / 26, [cx, cy] = at(h), r = wide(h), turn = t * 9 + i * 0.7;
          g.globalAlpha = seen * 0.5; oval(g, cx, cy, r, r * 0.22 + 0.8, 0, i % 2 ? '#8d93b8' : '#a9afd0');
          g.globalAlpha = seen * 0.9; g.beginPath(); g.ellipse(cx, cy, r, r * 0.22 + 0.8, 0, turn, turn + 2.2); Object.assign(g, { lineWidth: 0.7, strokeStyle: '#eef0ff', lineCap: 'round' }); g.stroke();
        }
        g.globalAlpha = seen * 0.6; for (let i = 0; i < 6; i++) oval(g, x + Math.sin(t * 7 + i * 1.1) * 9, 97 - (i % 2) * 2, 4, 1.8, 0, '#b9a58a');
        for (const p of bits) bit(p, true);
      } }];
    },
    like: (W) => Array.from({ length: 16 }, () => { // like the hearts
      const x = rand(5, W - 5), start = rand(0, 1.2), size = rand(6, 11), sway = rand(0, 6), c = pick(['#3b8bff', '#5aa2ff', '#7a5cff', '#ff4d7d']);
      return { life: 4.4, draw(g, now) { const t = now - start; if (t < 0) return; g.globalAlpha = fadeOut(t, 3.2, 1); draw(g, 'thumb', x + Math.sin(t * 2 + sway) * 3, 104 - t * 27, size * (1 + 0.08 * Math.sin(t * 9)), Math.sin(t * 2 + sway) * 0.2, t, c); } };
    }),
    train: (W) => [{ life: 4, draw(g, t) {
      g.globalAlpha = Math.min(1, t * 5, fadeOut(t, 4, 0.3)); g.fillStyle = '#5b5470'; g.fillRect(0, 97.4, W, 0.9);
      for (let x = 1; x < W; x += 5) { g.fillStyle = '#8a5a34'; g.fillRect(x, 98.3, 2.6, 1.4); }
      g.globalAlpha = 1; draw(g, 'train', -34 + (W + 100) * (t / 4), 86 + Math.abs(Math.sin(t * 13)) * 0.4, 29, 0, t);
    } }],
    // Two soft flashes only: fast flicker can hurt people with epilepsy.
    thunder: (W) => {
      const bolts = [0, 0.75].map((start) => { const pts = [[rand(W * 0.2, W * 0.8), 17]]; while (pts.at(-1)[1] < 92) pts.push([pts.at(-1)[0] + rand(-8, 8), pts.at(-1)[1] + rand(6, 12)]); const k = 3, twig = [pts[k]]; for (let i = 0; i < 3; i++) twig.push([twig.at(-1)[0] + rand(3, 8), twig.at(-1)[1] + rand(4, 8)]); return { start, pts, twig }; });
      const puffs = Array.from({ length: 16 }, (_, i) => ({ x: (i / 15) * W, y: rand(1, 11), r: rand(9, 15) }));
      return [{ life: 3, draw(g, t) {
        const seen = Math.min(1, t * 8, fadeOut(t, 3, 0.8));
        for (const { start } of bolts) if (t > start) { g.globalAlpha = 0.3 * Math.max(0, 1 - (t - start) / 0.35); g.fillStyle = '#dfe6ff'; g.fillRect(0, 0, W, 100); }
        for (const { start, pts, twig } of bolts) if (t > start && t < start + 0.6) { g.globalAlpha = 1 - (t - start) / 0.6; for (const [w, c] of [[3.4, '#8fa6ff66'], [1.3, '#ffffff']]) { line(g, w, c, ...pts); line(g, w * 0.6, c, ...twig); } }
        for (const [d, c] of [[0, '#4a4f6e'], [-3, '#6d7396']]) for (const p of puffs) { g.globalAlpha = seen; oval(g, p.x + Math.sin(t + p.r) * 1.5, p.y + d, p.r, p.r * 0.72, 0, c); }
      } }];
    },
    kiss: (W) => Array.from({ length: 15 }, (_, i) => {
      const mark = i < 5, start = mark ? i * 0.3 : rand(0, 1.4), x = mark ? W * (0.15 + 0.175 * i) + rand(-4, 4) : rand(4, W - 4), y = rand(22, 74), size = mark ? rand(17, 25) : rand(5, 8), turn = rand(-0.5, 0.5), sway = rand(0, 6), c = pick(['#e5264f', '#ff3d77', '#c9184a']);
      return { life: 4, draw(g, now) {
        const t = now - start;
        if (t < 0) return;
        if (mark) { g.globalAlpha = Math.min(0.92, fadeOut(now, 3.6, 0.8)); draw(g, 'lips', x, y, size * (1 + 0.7 * Math.exp(-t * 14)), turn, t, c); } else { g.globalAlpha = fadeOut(t, 2.6, 0.8); draw(g, 'heart', x + Math.sin(t * 2 + sway) * 3, 104 - t * 33, size, Math.sin(t * 2 + sway) * 0.2, t, c); }
      } };
    }),
    disco: (W) => {
      const spots = Array.from({ length: 70 }, () => ({ a: rand(0, TAU), y: rand(4, 98), v: rand(0.35, 0.6), r: rand(1.2, 3), c: pick(BRIGHT) }));
      return [{ life: 5, draw(g, t) {
        const seen = Math.min(1, t * 2.5, fadeOut(t, 5, 0.7)), x = W / 2, y = 24 - 48 * (1 - Math.min(1, t / 0.55)) ** 2 - 45 * Math.max(0, t - 4.4) / 0.6, R = 13;
        g.save(); g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 6; i++) {
          const a = Math.PI / 2 + Math.sin(t * 0.9 + i * 1.05) * 1.35, len = 130, c = BRIGHT[i], beam = g.createLinearGradient(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len);
          beam.addColorStop(0, `${c}55`); beam.addColorStop(1, `${c}00`); g.globalAlpha = seen; g.fillStyle = beam;
          g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a - 0.07) * len, y + Math.sin(a - 0.07) * len); g.lineTo(x + Math.cos(a + 0.07) * len, y + Math.sin(a + 0.07) * len); g.fill();
        }
        for (const s of spots) { const a = s.a + t * s.v, depth = Math.cos(a); if (depth < 0) continue; g.globalAlpha = seen * depth * 0.75; oval(g, W / 2 + Math.sin(a) * W * 0.55, s.y, s.r * (0.4 + depth * 0.6), s.r, 0, s.c); }
        g.restore();
        g.globalAlpha = seen; line(g, 0.5, '#c9cbe0', [x, -30], [x, y - R]); dot(g, x, y, R, '#4a4d70');
        for (let row = 0; row < 9; row++) {
          const lat = ((row + 0.5) / 9 - 0.5) * Math.PI, ry = Math.sin(lat) * R, rr = Math.cos(lat) * R, n = Math.max(6, Math.round(24 * Math.cos(lat)));
          for (let k = 0; k < n; k++) {
            const a = (k / n) * TAU + t * 0.9, z = Math.cos(a);
            if (z < 0.08) continue;
            const shine = Math.sin(k * 7.3 + row * 3.1 + Math.floor(t * 4) * (1 + (k % 3))) * 0.5 + 0.5, w = (TAU / n) * rr * z * 0.84, h = (Math.PI / 9) * R * Math.cos(lat) * 0.5 + 1.2;
            g.fillStyle = shine > 0.9 ? '#ffffff' : shine > 0.72 ? BRIGHT[(k + row) % 6] : `hsl(232 26% ${36 + shine * 38}%)`;
            g.fillRect(x + Math.sin(a) * rr - w / 2, y + ry - h / 2, w, h);
          }
        }
        const glow = 2.5 + Math.sin(t * 5); for (const [dx, dy] of [[-5, -6], [6, 3]]) { line(g, 0.35, '#ffffff', [x + dx - glow, y + dy], [x + dx + glow, y + dy]); line(g, 0.35, '#ffffff', [x + dx, y + dy - glow], [x + dx, y + dy + glow]); }
      } }];
    },
    money: (W) => Array.from({ length: 34 }, () => {
      const x = rand(0, W), start = rand(0, 1.7), v = rand(34, 52), size = rand(11, 16), sway = rand(0, 6), spin = rand(2, 4.5), c = pick(['#4fae6a', '#3f9b6a', '#5cb85c']);
      return { life: 4.8, draw(g, now) { const t = now - start; if (t < 0) return; g.globalAlpha = fadeOut(now, 4.8, 0.5); g.translate(x + Math.sin(t * 1.9 + sway) * 7, -10 + t * v); g.rotate(Math.sin(t * 1.9 + sway) * 0.6); g.scale(1, Math.cos(t * spin + sway) || 0.01); draw(g, 'bill', 0, 0, size, 0, t, c); } };
    }),
    bubbles: (W) => Array.from({ length: 32 }, () => {
      const x = rand(2, W - 2), start = rand(0, 1.8), r = rand(2, 6.5), v = rand(18, 34), sway = rand(0, 6), pop = rand(1.7, 3.3), tint = rand(0, 360);
      return { life: 5.2, draw(g, now) {
        const t = now - start;
        if (t < 0 || t > pop + 0.18) return;
        const at = Math.min(t, pop), cx = x + Math.sin(at * 1.6 + sway) * 4, cy = 104 - at * v;
        if (t > pop) { g.globalAlpha = 1 - (t - pop) / 0.18; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, d = r * (1 + (t - pop) * 4); dot(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 0.35, '#ffffff'); } return; }
        const film = g.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.2, cx, cy, r);
        film.addColorStop(0, '#ffffff10'); film.addColorStop(0.75, `hsla(${tint},90%,75%,.18)`); film.addColorStop(1, `hsla(${tint + 70},90%,75%,.75)`);
        oval(g, cx, cy, r * (1 + 0.04 * Math.sin(t * 9)), r * (1 - 0.04 * Math.sin(t * 9)), 0, film);
        oval(g, cx - r * 0.38, cy - r * 0.45, r * 0.24, r * 0.13, -0.7, '#ffffffdd'); dot(g, cx + r * 0.42, cy + r * 0.45, r * 0.07, '#ffffffaa');
      } };
    }),
    piano: (W, note = 0) => [{ life: 1.9, draw(g, t) { // one key, and its name
      const seen = Math.min(1, t * 14, fadeOut(t, 1.9, 0.5)), key = note % 7, c = KEYS[key];
      g.globalAlpha = seen; draw(g, 'keys', W / 2, 78, 34, 0, t < 0.9 ? key : -1);
      const x = W / 2 + (-0.6 + key * 0.2) * 34, y = 52 - 16 * (1 - Math.exp(-t * 3)) - (note > 6 ? 5 : 0), pop = Math.min(1, t * 9) * (1 + 0.35 * Math.exp(-t * 7));
      draw(g, 'note', x - 7, y, 10 * pop, Math.sin(t * 5) * 0.2, t, c);
      g.save(); g.translate(x + 1, y + 1); g.scale(pop, pop); Object.assign(g, { font: '900 11px "Arial Rounded MT Bold", "Arial Black", sans-serif', textAlign: 'left', textBaseline: 'middle', lineJoin: 'round', lineWidth: 1.8, strokeStyle: '#1b1030', fillStyle: c }); g.strokeText(SCALE[key], 0, 0); g.fillText(SCALE[key], 0, 0); g.restore();
    } }],
    guitar: (W) => [{ life: 2.6, draw(g, t) {
      const seen = Math.min(1, t * 10, fadeOut(t, 2.6, 0.5)), hit = Math.min(...[0.03, 0.46, 0.69, 0.92].map((at) => (t > at ? t - at : 9)));
      g.globalAlpha = seen; draw(g, 'guitar', W / 2, 70, 44 * (1 + 0.06 * Math.exp(-hit * 9)), 0.75 + Math.sin(t * 7) * 0.05, t);
      for (let i = 0; i < 6; i++) { const s = t - [0.03, 0.46, 0.69, 0.92, 1.05, 1.2][i], a = -0.5 - i * 0.42; if (s > 0) { g.globalAlpha = seen * Math.max(0, 1 - s * 0.7); draw(g, 'note', W / 2 + Math.cos(a) * (20 + s * 24), 72 + Math.sin(a) * (20 + s * 24), 8, Math.sin(s * 8) * 0.3, t, BRIGHT[i]); } }
    } }],
    bell: (W) => [{ life: 2.4, draw(g, t) {
      const seen = Math.min(1, t * 10, fadeOut(t, 2.4, 0.5));
      [0.03, 0.5].forEach((at, i) => { const s = t - at, x = W / 2 + (i ? 17 : -17), turn = s > 0 ? Math.sin(s * 15) * 0.5 * Math.exp(-s * 1.8) : 0; g.globalAlpha = seen; draw(g, 'bell', x, 76, 26, turn, t); if (s > 0) for (const side of [-1, 1]) for (let k = 0; k < 2; k++) { g.globalAlpha = seen * Math.max(0, 1 - s * 1.2); arc(g, x, 76, 17 + k * 4 + s * 6, side > 0 ? -0.5 : Math.PI - 0.5, side > 0 ? 0.5 : Math.PI + 0.5, 0.8, '#ffd23f'); } });
    } }],
    gong: (W) => [{ life: 3, draw(g, t) {
      const seen = Math.min(1, t * 12, fadeOut(t, 3, 0.8));
      for (let i = 0; i < 4; i++) { const s = t - 0.03 - i * 0.22; if (s > 0) { g.globalAlpha = seen * Math.max(0, 0.7 - s * 0.45); arc(g, W / 2, 73, 15 + s * 34, 0, TAU, 1, '#ffd23f'); } }
      g.globalAlpha = seen; draw(g, 'gong', W / 2, 73, 36, 0, t);
    } }],
    trophy: (W) => {
      const bits = Array.from({ length: 26 }, () => ({ a: rand(0, TAU), v: rand(18, 46), c: pick(BRIGHT), s: rand(0.8, 1.7) }));
      return [{ life: 3.4, draw(g, t) {
        const seen = Math.min(1, t * 6, fadeOut(t, 3.4, 0.6)), up = 1 - (1 - Math.min(1, t / 0.55)) ** 3, y = 128 - up * 62;
        g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = seen * 0.45 * up; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + t * 0.4; g.beginPath(); g.moveTo(W / 2, y); g.lineTo(W / 2 + Math.cos(a - 0.09) * 70, y + Math.sin(a - 0.09) * 70); g.lineTo(W / 2 + Math.cos(a + 0.09) * 70, y + Math.sin(a + 0.09) * 70); const ray = g.createRadialGradient(W / 2, y, 8, W / 2, y, 60); ray.addColorStop(0, '#ffd23faa'); ray.addColorStop(1, '#ffd23f00'); g.fillStyle = ray; g.fill(); } g.restore();
        if (t > 1.17) for (const b of bits) { const s = t - 1.17; g.save(); g.globalAlpha = seen; g.translate(W / 2 + Math.cos(b.a) * b.v * s * 1.3, y - 12 + Math.sin(b.a) * b.v * s + 14 * s * s); g.rotate(s * 6 + b.a); g.fillStyle = b.c; g.fillRect(-b.s, -b.s / 2, b.s * 2, b.s); g.restore(); }
        g.globalAlpha = seen; draw(g, 'cup', W / 2, y, 42 * (t > 1.17 ? 1 + 0.15 * Math.exp(-(t - 1.17) * 6) : 1), Math.sin(t * 3) * 0.05, t);
      } }];
    },
    flowers: (W) => { // a bouquet, and petals around it
      const petals = Array.from({ length: 26 }, () => [rand(0, W), rand(0, 1.4), rand(20, 34), rand(0, 6), rand(1.3, 2.4), pick(['#ff7ab8', '#ffd0e4', '#ff5d8f', '#ffffff'])]);
      const rose = (g, x, y, r, c, dark) => {
        for (let k = 0; k < 6; k++) dot(g, x + Math.cos((k / 6) * TAU) * r * 0.52, y + Math.sin((k / 6) * TAU) * r * 0.52, r * 0.62, c);
        dot(g, x, y, r * 0.66, c);
        for (const [k, a] of [[0.72, 0.4], [0.46, 2.4], [0.2, 4.6]]) arc(g, x, y, r * k, a, a + 4.1, r * 0.11, dark);
      };
      return [{ life: 3.8, draw(g, t) {
        const seen = Math.min(1, t * 6, fadeOut(t, 3.8, 0.7)), up = 1 - (1 - Math.min(1, t / 0.6)) ** 3, x = W / 2, y = 140 - up * 72;
        for (const [px, at, v, sway, r, c] of petals) { const s = t - at; if (s > 0) { g.globalAlpha = seen * 0.95; oval(g, px + Math.sin(s * 2 + sway) * 5, -4 + s * v, r, r * 0.55, s * 2 + sway, c); } }
        g.save(); g.globalAlpha = seen; g.translate(x, y + 24); g.rotate(Math.sin(t * 2.6) * 0.07); g.translate(-x, -y - 24);
        for (const [dx, a] of [[-15, -0.9], [15, 0.9], [-8, -0.45], [8, 0.45]]) oval(g, x + dx, y - 9, 3.2, 9, a, '#3f9b6a');
        g.beginPath(); g.moveTo(x - 17, y - 3); g.lineTo(x + 17, y - 3); g.lineTo(x + 4, y + 25); g.lineTo(x - 4, y + 25); g.closePath(); g.fillStyle = '#fff3da'; g.fill();
        g.beginPath(); g.moveTo(x - 17, y - 3); g.lineTo(x + 3, y + 1); g.lineTo(x + 4, y + 25); g.lineTo(x - 4, y + 25); g.closePath(); g.fillStyle = '#f3dcb4'; g.fill();
        for (const [dx, dy, c, dark] of [[-7, -17, '#ffd0e4', '#e58ab4'], [7, -17, '#ff5d8f', '#b92d5c'], [-14, -8, '#ff5d8f', '#b92d5c'], [14, -8, '#ffd0e4', '#e58ab4'], [0, -8, '#e8315f', '#98173c']]) rose(g, x + dx, y + dy, 7, c, dark);
        for (const s of [-1, 1]) { oval(g, x + s * 4.6, y + 15, 4.8, 2.3, s * 0.35, '#ff4fd0'); line(g, 1.5, '#ff4fd0', [x, y + 15], [x + s * 4, y + 23]); } dot(g, x, y + 15, 1.8, '#c42a9c');
        g.restore();
      } }];
    },
    toast: (W) => { // two mugs meet
      const drops = Array.from({ length: 22 }, () => [rand(-2.7, -0.45), rand(22, 48), rand(0.7, 1.7)]);
      const mug = (g, x, y, side, turn, t) => {
        g.save(); g.translate(x, y); g.scale(side, 1); g.rotate(turn);
        g.beginPath(); g.ellipse(-12, 2, 7, 9, 0, 0, TAU); g.lineWidth = 3.4; g.strokeStyle = '#e8f4ff'; g.stroke();
        g.beginPath(); g.roundRect(-11, -14, 22, 31, 3); g.fillStyle = '#dff0ff'; g.fill();
        g.beginPath(); g.roundRect(-9, -11, 18, 25.5, 2); g.fillStyle = '#ffb52e'; g.fill();
        for (let k = 0; k < 7; k++) { const p = (t * 0.55 + k * 0.29) % 1; dot(g, -7 + ((k * 5) % 14), 13 - p * 22, 0.75, '#fff0b8'); }
        for (const dx of [-4.5, 1.5]) line(g, 1.5, '#ffd98a', [dx, -5], [dx, 11]);
        for (const [dx, dy, r] of [[-8, -13, 4.4], [-2.5, -15.5, 5.2], [3.5, -15, 5], [8.5, -13, 4.2], [0, -12, 4.6]]) dot(g, dx, dy, r, '#ffffff');
        g.restore();
      };
      return [{ life: 2.8, draw(g, t) {
        const seen = Math.min(1, t * 7, fadeOut(t, 2.8, 0.6)), x = W / 2, hit = t - 0.45, apart = hit < 0 ? 46 * (1 - (t / 0.45) ** 2) : Math.min(7, hit * 16) * Math.exp(-hit * 1.2);
        g.globalAlpha = seen;
        for (const s of [-1, 1]) mug(g, x + s * (13.5 + apart), 64, -s, 0.16 - apart * 0.004, t);
        if (hit < 0) return;
        for (const [a, v, r] of drops) { g.globalAlpha = seen * Math.max(0, 1 - hit * 0.75); dot(g, x + Math.cos(a) * v * hit, 47 + Math.sin(a) * v * hit + 42 * hit * hit, r, r > 1.2 ? '#ffffff' : '#ffd23f'); }
        const r = 6 + hit * 34; for (let k = 0; k < 9; k++) { const a = Math.PI + (k / 8) * Math.PI; g.globalAlpha = seen * Math.max(0, 1 - hit * 2.4); line(g, 1, '#ffd23f', [x + Math.cos(a) * r, 44 + Math.sin(a) * r], [x + Math.cos(a) * (r + 7), 44 + Math.sin(a) * (r + 7)]); }
      } }];
    },
    lights: (W) => { // a hall full of light sticks, swaying together
      const colours = ['#ff4fd0', '#4aa8ff', '#8be04e', '#ffd23f', '#a46bff', '#ff7a45'];
      const crowd = [0, 1, 2].flatMap((row) => Array.from({ length: Math.round(W / 9) }, (_, i) => ({ x: (i + 0.5 + (row % 2) / 2) * 9 + rand(-1.5, 1.5), y: 78 + row * 10 + rand(-2, 2), size: 0.8 + row * 0.15, late: rand(0, 0.35), c: pick(colours) })));
      return [{ life: 5.5, draw(g, t) {
        const seen = Math.min(1, t * 2.5, fadeOut(t, 5.5, 0.9)), up = (1 - Math.min(1, t / 0.6)) ** 2 * 40;
        for (const { x, y, size, late, c } of crowd) {
          const a = Math.sin((t - late) * 3.4) * 0.5, sx = Math.sin(a), sy = -Math.cos(a), at = (d) => [x + sx * d * size, y + up + sy * d * size];
          g.globalAlpha = seen; line(g, 2.2 * size, '#2b2540', at(-3), at(4));
          g.globalAlpha = seen * 0.28; line(g, 6.5 * size, c, at(6), at(19));
          g.globalAlpha = seen; line(g, 3 * size, c, at(6), at(19)); line(g, 1.1 * size, '#ffffff', at(7), at(18));
        }
      } }];
    },
    fail: (W) => [{ life: 3.3, draw(g, t) { // rain from a cloud of one's own, and a falling line
      const seen = Math.min(1, t * 5, fadeOut(t, 3.3, 0.6)), x = W / 2;
      for (let i = 0; i < 12; i++) { const p = (t * 1.3 + i * 0.37) % 1; g.globalAlpha = seen * (1 - p * 0.5); line(g, 0.8, '#5fc8ff', [x - 15 + ((i * 7) % 31), 44 + p * 42], [x - 15.6 + ((i * 7) % 31), 48 + p * 42]); }
      g.globalAlpha = seen; for (const [dx, dy, r] of [[-11, 2, 7], [0, -2, 10], [11, 2, 7.5], [0, 4, 9]]) dot(g, x + dx, 38 + dy, r, '#6d7396');
      for (const s of [-1, 1]) { line(g, 1, '#241a3c', [x + s * 6.5, 34 + Math.sin(t * 2)], [x + s * 2.6, 36 + Math.sin(t * 2)]); dot(g, x + s * 4.5, 39, 1.1, '#241a3c'); } arc(g, x, 46, 3, Math.PI + 0.3, TAU - 0.3, 0.9, '#241a3c');
      [0.03, 0.48, 0.93, 1.38].forEach((at, i) => { const s = t - at; if (s > 0) { g.globalAlpha = seen; draw(g, 'note', x + 24 + i * 9, 32 + i * 10 + s * 2, 9, 0.25 + Math.sin(t * (i === 3 ? 30 : 4)) * 0.15, t, '#8fa6ff'); } });
    } }],
    ghost: (W) => Array.from({ length: 5 }, (_, i) => {
      const from = i % 2 ? 1 : -1, y = rand(22, 70), size = i ? rand(13, 20) : 32, start = i * 0.18, sway = rand(0, 6);
      return { life: 3.6, draw(g, now) { const t = now - start; if (t < 0) return; g.globalAlpha = Math.min(0.9, t * 2, fadeOut(now, 3.6, 0.8)); const x = i ? W / 2 + from * (W * 0.55 - t * W * 0.3) : W / 2 + Math.sin(t * 1.5) * 9; draw(g, 'ghost', x, (i ? y : 62) + Math.sin(t * 3 + sway) * 4, size * (i ? 1 : 1 + 0.25 * Math.exp(-t * 3)), Math.sin(t * 2 + sway) * 0.15, t + sway); } };
    }),
    fart: (W) => [{ life: 2.3, draw(g, t) {
      const seen = Math.min(1, t * 12, fadeOut(t, 2.3, 0.5)), x = W / 2 - 14;
      for (let i = 0; i < 14; i++) { const s = t - i * 0.075; if (s > 0) { g.globalAlpha = seen * Math.max(0, 0.75 - s * 0.45); dot(g, x + 19 + s * 24 + Math.sin(i * 9) * 3, 82 - s * (6 + (i % 5) * 4) + Math.sin(i * 5) * 3, 2.5 + s * 5, i % 2 ? '#b7c96a' : '#9fb356'); } }
      g.globalAlpha = seen; draw(g, 'cushion', x, 82, 32, t < 1.1 ? Math.sin(t * 60) * 0.03 : 0, t);
    } }],
    rocket: (W) => {
      const smoke = Array.from({ length: 30 }, (_, i) => ({ at: i * 0.07, dx: rand(-9, 9), r: rand(3, 7) })), stars = Array.from({ length: 24 }, () => [rand(0, W), rand(0, 90), rand(0.25, 0.7), rand(0, 6)]);
      return [{ life: 3.4, draw(g, t) {
        const seen = fadeOut(t, 3.4, 0.6), y = (s) => 84 - 8 * s - 40 * Math.max(0, s - 0.55) ** 2, x = W / 2 + (t < 0.7 ? Math.sin(t * 70) * 0.5 : 0);
        for (const [sx, sy, r, p] of stars) { g.globalAlpha = seen * Math.min(1, t) * (0.5 + 0.5 * Math.sin(t * 5 + p)); dot(g, sx, sy, r, '#ffffff'); }
        for (const p of smoke) { const s = t - p.at; if (s > 0) { g.globalAlpha = seen * Math.max(0, 0.8 - s * 0.35); dot(g, W / 2 + p.dx * (0.4 + s * 1.6), Math.min(98, y(p.at) + 18) + s * 3, p.r * (0.6 + s), p.r > 5 ? '#d8d4e6' : '#ffffff'); } }
        g.globalAlpha = 1; draw(g, 'rocket', x, y(t), 34, 0, t);
      } }];
    },
    snow: (W) => Array.from({ length: 70 }, (_, i) => {
      const x = rand(0, W), start = rand(0, 2), v = rand(16, 32), big = i % 3 === 0, size = big ? rand(4, 7.5) : rand(0.6, 1.4), sway = rand(0, 6), c = pick(['#ffffff', '#d6ecff', '#bfe0ff']);
      return { life: 6, draw(g, now) { const t = now - start; if (t < 0) return; g.globalAlpha = 0.9 * fadeOut(now, 6, 1); const px = x + Math.sin(t * 1.3 + sway) * 5, py = -6 + t * v; if (big) draw(g, 'flake', px, py, size, t * 0.8 + sway, t, c); else dot(g, px, py, size, c); } };
    }),
    ufo: (W) => [{ life: 3.6, draw(g, t) { // it takes a microphone along
      const come = Math.min(1, t / 0.7), go = Math.max(0, t - 2.9) / 0.7, x = -20 + (W / 2 + 20) * (1 - (1 - come) ** 3) + go * go * W, y = 30 + Math.sin(t * 4) * 1.5 - go * go * 40, lift = Math.min(1, Math.max(0, t - 1) / 1.7);
      if (t > 0.8 && !go) { const beam = g.createLinearGradient(0, y, 0, 98); beam.addColorStop(0, '#a8ffdccc'); beam.addColorStop(1, '#a8ffdc22'); g.globalAlpha = Math.min(1, (t - 0.8) * 5) * (0.75 + 0.1 * Math.sin(t * 25)); g.beginPath(); g.moveTo(x - 7, y + 4); g.lineTo(x + 7, y + 4); g.lineTo(x + 20, 98); g.lineTo(x - 20, 98); g.fillStyle = beam; g.fill(); }
      if (!go) { g.save(); g.globalAlpha = Math.min(1, t * 3); g.translate(W / 2, 90 - lift * 52); g.rotate(lift * 7); const s = 1 - lift * 0.55; g.scale(s, s); line(g, 3, '#54516b', [0, 0], [0, 9]); dot(g, 0, -4, 4.4, '#c9cbe0'); g.fillStyle = '#54516b'; g.fillRect(-4.4, -2, 8.8, 1.6); oval(g, -1.5, -6, 1.3, 0.8, -0.6, '#ffffff'); g.restore(); }
      g.globalAlpha = 1; draw(g, 'saucer', x, y, 36, Math.sin(t * 4) * 0.06 + go * 0.3, t);
    } }],
    // Festivals, on their day only.
    newYear: (W) => [...EFFECTS.fireworks(W), ...EFFECTS.cheer(W)],
    lunarEve: (W) => EFFECTS.lunarNewYear(W),
    christmas: (W) => EFFECTS.snow(W).concat({ life: 6, draw(g, t) { // a tree with lights
      const seen = Math.min(1, t * 2, fadeOut(t, 6, 0.9)), x = W / 2;
      g.globalAlpha = seen; g.fillStyle = '#7a4a2b'; g.fillRect(x - 3, 84, 6, 12);
      for (const [y, w, c] of [[86, 27, '#1f7a4d'], [70, 21, '#27915c'], [55, 15, '#33a86c']]) { g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y + 5, x + w, y); g.lineTo(x, y - 25); g.closePath(); g.fillStyle = c; g.fill(); }
      [[-14, 81], [0, 84], [14, 81], [-20, 84], [20, 84], [-9, 66], [8, 68], [0, 60], [-6, 50], [6, 52], [0, 42]].forEach(([dx, y], i) => { const on = 0.5 + 0.5 * Math.sin(t * 4 + i * 1.9); g.globalAlpha = seen * 0.35 * on; dot(g, x + dx, y, 3.6, BRIGHT[i % 6]); g.globalAlpha = seen * (0.45 + 0.55 * on); dot(g, x + dx, y, 1.5, BRIGHT[i % 6]); });
      g.globalAlpha = seen; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, r = k % 2 ? 2.4 : 5.6; g.lineTo(x + Math.cos(a) * r, 29 + Math.sin(a) * r); } g.closePath(); g.fillStyle = '#ffd23f'; g.fill();
    } }),
    lunarNewYear: (W) => { // lanterns, firecrackers and red envelopes' gold
      const coins = Array.from({ length: 30 }, () => [rand(0, W), rand(0, 4.5), rand(24, 38), rand(0, 6), rand(2, 3.4)]);
      const pops = Array.from({ length: 70 }, (_, i) => ({ at: 0.6 + i * 0.085, side: i % 2 ? 1 : -1, bits: Array.from({ length: 7 }, () => [rand(0, TAU), rand(8, 24), pick(['#ffd23f', '#ff5d5d', '#ffffff'])]) }));
      const lantern = (g, x, y, r, t, k) => {
        line(g, 0.5, '#ffd23f', [x, 0], [x, y - r]);
        g.save(); g.translate(x, y); g.rotate(Math.sin(t * 1.7 + k) * 0.09);
        g.save(); g.globalAlpha *= 0.25; dot(g, 0, 0, r * 1.5, '#ff6a3c'); g.restore();
        oval(g, 0, 0, r * 1.15, r, 0, '#d8232a'); oval(g, 0, 0, r * 0.72, r, 0, '#ee3a35'); oval(g, 0, 0, r * 0.28, r, 0, '#ff6b4a');
        g.fillStyle = '#ffd23f'; g.fillRect(-r * 0.5, -r * 1.12, r, r * 0.22); g.fillRect(-r * 0.5, r * 0.9, r, r * 0.22);
        for (const dx of [-0.25, 0, 0.25]) line(g, r * 0.08, '#ffd23f', [dx * r, r * 1.1], [dx * r + Math.sin(t * 3 + k) * r * 0.1, r * 1.9]);
        g.restore();
      };
      return [{ life: 9, draw(g, t) {
        const seen = Math.min(1, t * 2, fadeOut(t, 9, 1));
        for (const [x, at, v, sway, r] of coins) { const s = t - at; if (s > 0) { const turn = Math.abs(Math.cos(s * 4 + sway)); g.globalAlpha = seen; oval(g, x, -5 + s * v, r * Math.max(0.2, turn), r, 0, '#e8a91c'); oval(g, x, -5 + s * v, r * 0.72 * Math.max(0.15, turn), r * 0.72, 0, '#ffd75a'); } }
        g.globalAlpha = seen; const drop = (1 - Math.min(1, t / 0.7)) ** 3 * 40;
        [[0.24, 20, 8], [0.38, 13, 6], [0.62, 13, 6], [0.76, 20, 8]].forEach(([at, y, r], k) => lantern(g, W * at, y - drop, r, t, k));
        // Two strings that burn up from below.
        for (const s of [-1, 1]) {
          const x = W / 2 + s * W * 0.43, left = Math.max(0, 1 - Math.max(0, t - 0.6) / 6), n = Math.ceil(left * 22);
          g.globalAlpha = seen; line(g, 0.6, '#c98a2b', [x, 0], [x, 6 + left * 72 - drop]);
          for (let k = 0; k < n; k++) for (const side of [-1, 1]) { g.save(); g.translate(x, 8 + k * 3.3 - drop); g.rotate(side * 0.95); g.fillStyle = k % 2 ? '#d8232a' : '#ee3a35'; g.fillRect(-1, 0.3, 2, 5.4); g.fillStyle = '#ffd23f'; g.fillRect(-1, 4.7, 2, 1); g.restore(); }
        }
        g.globalCompositeOperation = 'lighter';
        for (const { at, side, bits } of pops) { const s = t - at; if (s < 0 || s > 0.5 || at > 6.6) continue; const x = W / 2 + side * W * 0.43, y = 8 + Math.max(0, 1 - (at - 0.6) / 6) * 72; g.globalAlpha = seen * (1 - s / 0.5); dot(g, x, y, 5 * (1 - s), '#ffb14a'); for (const [a, v, c] of bits) line(g, 0.6, c, [x + Math.cos(a) * v * s, y + Math.sin(a) * v * s], [x + Math.cos(a) * v * s * 1.35, y + Math.sin(a) * v * s * 1.35]); }
      } }];
    },
    midAutumn: (W) => { // the full moon with its rabbit, clouds and sky lanterns
      const stars = Array.from({ length: 40 }, () => [rand(0, W), rand(0, 70), rand(0.2, 0.6), rand(0, 6)]);
      const sky = Array.from({ length: 9 }, (_, i) => [W * ((i + 0.5) / 9) + rand(-5, 5), rand(0, 2.5), rand(9, 14), rand(2.6, 4.4), rand(0, 6)]);
      const cloud = (g, x, y, s) => { for (const [dx, dy, r] of [[-13, 1, 5], [-6, -2, 7], [3, -3, 8], [11, 0, 6], [0, 3, 7]]) dot(g, x + dx * s, y + dy * s, r * s, '#d9def5'); };
      return [{ life: 9, draw(g, t) {
        const seen = Math.min(1, t * 1.5, fadeOut(t, 9, 1)), up = 1 - (1 - Math.min(1, t / 1.6)) ** 3, x = W / 2, y = 120 - up * 74, R = 27;
        for (const [sx, sy, r, p] of stars) { g.globalAlpha = seen * (0.4 + 0.6 * Math.abs(Math.sin(t * 2 + p))); dot(g, sx, sy, r, '#ffffff'); }
        const glow = g.createRadialGradient(x, y, R * 0.8, x, y, R * 1.65); glow.addColorStop(0, '#ffe9a866'); glow.addColorStop(1, '#ffe9a800'); g.globalAlpha = seen; g.fillStyle = glow; g.fillRect(x - R * 2, y - R * 2, R * 4, R * 4);
        dot(g, x, y, R, '#ffeeb5'); for (const [dx, dy, r] of [[-14, -10, 4.5], [13, -13, 3], [17, 4, 4], [-17, 8, 3]]) dot(g, x + dx, y + dy, r, '#f6dc92');
        // The rabbit, pounding.
        const pound = Math.abs(Math.sin(t * 4)), c = '#c79a4b', by = y + 10;
        oval(g, x - 3, by, 7.5, 6, 0.25, c); dot(g, x + 3.5, by - 8, 4.6, c); oval(g, x + 1, by - 16, 1.5, 5.4, -0.22, c); oval(g, x + 4.8, by - 16, 1.5, 5.4, 0.12, c); dot(g, x - 10.5, by + 1, 2.2, c); dot(g, x + 5, by - 8.6, 0.7, '#fff6da');
        line(g, 2.2, c, [x + 2, by - 2], [x + 9, by - 6 - pound * 3]); line(g, 1.6, '#a87a32', [x + 10, by + 4 - pound * 3], [x + 10, by - 11 - pound * 3]); oval(g, x + 10, by + 3 - pound * 3, 2, 2.8, 0, '#a87a32');
        g.beginPath(); g.moveTo(x + 5.5, by + 4); g.lineTo(x + 14.5, by + 4); g.lineTo(x + 13, by + 10); g.lineTo(x + 7, by + 10); g.closePath(); g.fillStyle = '#a87a32'; g.fill();
        g.globalAlpha = seen * 0.5; cloud(g, x - 34 + t * 2.4, y + 17, 1); cloud(g, x + 36 - t * 2, y + 8, 0.8); cloud(g, x - 6 + t * 1.6, y + 28, 0.7);
        for (const [lx, at, v, r, p] of sky) { const s = t - at; if (s < 0) continue; const px = lx + Math.sin(s * 1.2 + p) * 2, py = 104 - s * v; g.globalAlpha = seen * 0.3; dot(g, px, py, r * 2, '#ff9a3c'); g.globalAlpha = seen; g.beginPath(); g.moveTo(px - r * 0.75, py + r); g.lineTo(px - r, py - r * 0.6); g.quadraticCurveTo(px, py - r * 1.7, px + r, py - r * 0.6); g.lineTo(px + r * 0.75, py + r); g.closePath(); g.fillStyle = '#ff9f45'; g.fill(); oval(g, px, py + r * 0.7, r * 0.4, r * 0.55, 0, '#fff3b0'); }
      } }];
    },
    descend: (W, at = 0.5) => [{ life: 5, draw(g, t) { // the one whom the wheel chose
      const seen = Math.min(1, t * 2.5, fadeOut(t, 5, 0.8)), x = W * at, down = 1 - (1 - Math.min(1, t / 1.3)) ** 3, y = -18 + down * 42;
      g.save(); g.globalCompositeOperation = 'lighter'; for (let i = -2; i <= 2; i++) { const beam = g.createLinearGradient(0, 0, 0, 100); beam.addColorStop(0, '#fff3b0aa'); beam.addColorStop(1, '#ffd23f00'); g.globalAlpha = seen * (0.45 + 0.15 * Math.sin(t * 3 + i * 2)); g.beginPath(); g.moveTo(x + i * 2 - 2, -4); g.lineTo(x + i * 2 + 2, -4); g.lineTo(x + i * 17 + 12, 104); g.lineTo(x + i * 17 - 12, 104); g.fillStyle = beam; g.fill(); } g.restore();
      g.globalAlpha = seen; for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { g.save(); g.translate(x + s * 10, y + 2); g.scale(s, 1); g.rotate(-0.75 + k * 0.28 + Math.sin(t * 6) * 0.14); oval(g, 9, 0, 10 - k * 1.1, 2.3, 0, k % 2 ? '#e9e6ff' : '#ffffff'); g.restore(); }
      draw(g, 'crown', x, y, 24, Math.sin(t * 2) * 0.05, t);
      for (let i = 0; i < 16; i++) { const p = (t * 0.45 + i / 16) % 1, a = i * 2.4, sx = x + Math.cos(a) * (10 + p * 26), sy = y + p * 62, r = 1.8 * Math.sin(p * Math.PI); g.globalAlpha = seen * Math.sin(p * Math.PI); line(g, 0.4, '#fff6c8', [sx - r, sy], [sx + r, sy]); line(g, 0.4, '#fff6c8', [sx, sy - r], [sx, sy + r]); }
    } }],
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

    play(name, ...rest) {
      const { clientWidth, clientHeight } = this.canvas;
      if (!clientHeight || !Object.hasOwn(EFFECTS, name)) return;
      const start = performance.now();
      this.actors.push(...EFFECTS[name]((clientWidth / clientHeight) * 100, ...rest).map((a) => ({ ...a, start })));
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
