'use strict';
// The wheel of fortune: who sings, or in which order. Uses $, make, t, state, party, cheer and loudness from ui.js.
const WHEEL_MOST = 50;
const wheelPick = { by: 'people', people: 8, names: '', order: false, rest: true, ...(() => { try { return JSON.parse(localStorage.getItem('wheel')) || {}; } catch { return {}; } })() };
const wheel = {
  turn: 0, spinning: false, drawn: [], chosen: null, run: 0,

  keep() { try { localStorage.setItem('wheel', JSON.stringify(wheelPick)); } catch { /* only for next time */ } },
  everyone() {
    if (wheelPick.by === 'people') return Array.from({ length: wheelPick.people }, (_, i) => t('wheelNumber', { n: i + 1 }));
    return wheelPick.names.split(/[\n,，、;；]+/).map((n) => [...n.trim()].slice(0, 20).join('')).filter(Boolean).slice(0, WHEEL_MOST);
  },
  // Places on the wheel; two people may have the same name.
  left() {
    const gone = wheelPick.order || wheelPick.rest ? [...this.drawn] : [];
    return this.everyone().filter((name) => { const i = gone.indexOf(name); if (i < 0) return true; gone.splice(i, 1); return false; });
  },

  reset() { this.run++; this.spinning = false; this.drawn = []; this.chosen = null; },

  async spin() {
    if (this.spinning) return;
    if (this.everyone().length < 2) { $('wheelNote').textContent = t('wheelFew'); return; }
    if (!this.left().length) this.drawn = []; // everybody had a turn
    if (wheelPick.order) this.drawn = [];
    const run = ++this.run;
    this.chosen = null;
    this.spinning = true;
    for (let round = 0; ; round++) {
      const places = this.left();
      // The last one needs no spin. The first is exciting, the others go faster.
      const name = places.length === 1 && round ? places[0] : await this.roll(places, round ? Math.max(0.5, Math.min(1.5, 18 / places.length)) : 4.6, run);
      if (run !== this.run) return;
      this.drawn.push(name);
      if (!wheelPick.order) { this.crown(name); break; }
      this.list();
      if (!this.left().length) { this.chosen = { done: true }; this.cheer(); break; }
      await new Promise((r) => setTimeout(r, 350));
      if (run !== this.run) return;
    }
    this.spinning = false;
    this.show();
  },

  // Turns until the pointer at the top is somewhere on the place of the winner.
  roll(places, seconds, run) {
    const n = places.length, one = (Math.PI * 2) / n, winner = Math.floor(Math.random() * n);
    const from = this.turn % (Math.PI * 2), rest = Math.PI * 2 - (winner + 0.5 + (Math.random() - 0.5) * 0.8) * one;
    const to = rest + Math.PI * 2 * Math.ceil(seconds * 1.4 + 1), began = performance.now();
    this.update();
    return new Promise((resolve) => {
      let last = null;
      const step = () => {
        if (run !== this.run) return resolve(null);
        const p = Math.min(1, (performance.now() - began) / 1000 / seconds);
        this.turn = from + (to - from) * (1 - (1 - p) ** 3);
        const at = Math.floor(this.turn / one);
        if (at !== last) { last = at; this.tick(); }
        this.draw(places, p === 1 ? winner : -1);
        if (p < 1) requestAnimationFrame(step); else resolve(places[winner]);
      };
      step();
    });
  },

  tick() {
    const now = performance.now();
    if (now - (this.ticked || 0) < 45) return;
    this.ticked = now;
    this.sound ||= new AudioContext();
    this.sound.resume();
    useOutput(this.sound, state.settings.output);
    const at = this.sound.currentTime, o = new OscillatorNode(this.sound, { type: 'triangle', frequency: 1500 }), g = new GainNode(this.sound, { gain: Math.min(1, loudness().volume) * 0.3 });
    o.frequency.exponentialRampToValueAtTime(500, at + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0005, at + 0.05);
    o.connect(g).connect(this.sound.destination);
    o.start(at);
    o.stop(at + 0.06);
  },

  cheer() { party.play('cheer'); cheer.sound('trophy', loudness()); },
  crown(name) {
    this.chosen = { name };
    const disc = $('wheelDisc').getBoundingClientRect(), all = $('wheel').getBoundingClientRect();
    party.play('descend', (disc.left + disc.width / 2 - all.left) / all.width);
    this.cheer();
  },

  draw(places, lit = -1) {
    const canvas = $('wheelDisc');
    if (!canvas) return;
    const size = Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio || 1)), g = canvas.getContext('2d'), n = places.length;
    if (!size) return;
    if (canvas.width !== size) canvas.width = canvas.height = size;
    const colors = ['#ff5d8f', '#ffd23f', '#3bd6c6', '#7a7dff', '#ff9f45', '#8be04e'], one = (Math.PI * 2) / (n || 1);
    g.setTransform(size / 2, 0, 0, size / 2, size / 2, size / 2);
    g.clearRect(-1, -1, 2, 2);
    const disc = (r, fill) => { g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); };
    disc(0.97, '#ffc83d');
    disc(0.925, '#2b1a4a');
    g.save();
    g.rotate(this.turn - Math.PI / 2);
    places.forEach((name, i) => {
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 0.9, i * one, (i + 1) * one); g.closePath();
      // The last must not look like the first beside it.
      g.fillStyle = i === n - 1 && n % 6 === 1 && n > 1 ? '#c78bff' : colors[i % 6];
      g.globalAlpha = lit < 0 || lit === i ? 1 : 0.35;
      g.fill();
      if (n > 1) { g.strokeStyle = '#ffffffaa'; g.lineWidth = 0.008; g.stroke(); }
      g.save();
      g.rotate((i + 0.5) * one);
      let font = Math.min(0.13, one * 0.55);
      g.font = `700 ${font}px sans-serif`;
      const wide = g.measureText(name).width;
      if (wide > 0.58) { font *= 0.58 / wide; g.font = `700 ${font}px sans-serif`; }
      Object.assign(g, { fillStyle: '#1b1030', textAlign: 'right', textBaseline: 'middle' });
      g.fillText(name, 0.85, 0);
      g.restore();
    });
    g.restore();
    g.globalAlpha = 1;
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * 0.947, Math.sin(a) * 0.947, 0.014, 0, Math.PI * 2); g.fillStyle = (i + Math.floor(this.turn * 3)) % 2 ? '#ffffff' : '#c2185b'; g.fill(); }
    disc(0.17, '#ffc83d');
    disc(0.145, '#2b1a4a');
    g.fillStyle = '#ffc83d';
    g.fill(new Path2D('M-.09 .05L-.1-.05-.045 0 0-.075 .045 0 .1-.05 .09 .05Z'));
    g.fillStyle = '#fff';
    g.strokeStyle = '#2b1a4a';
    g.lineWidth = 0.02;
    const pointer = new Path2D('M-.07-1H.07L0-.83Z');
    g.fill(pointer);
    g.stroke(pointer);
  },

  list() {
    $('wheelDrawn')?.replaceChildren(...this.drawn.map((name) => make('li', name)));
    if ($('wheelDrawn')) $('wheelDrawn').scrollTop = 1e6;
  },

  // Only what changes, so that nobody is interrupted while typing.
  update() {
    if (!$('wheelGo')) return;
    const places = this.left();
    $('wheelGo').disabled = this.spinning;
    $('wheelGo').lastChild.textContent = ` ${t(this.drawn.length ? 'wheelAgain' : 'wheelSpin')}`;
    $('wheelReset').hidden = !this.drawn.length;
    $('wheelNote').textContent = this.everyone().length < 2 ? t('wheelFew') : this.chosen?.done ? '' : t('wheelLeft', { n: places.length });
    $('wheelDrawn').hidden = Boolean(this.chosen?.done);
    for (const el of document.querySelectorAll('#wheelSetup button, #wheelSetup input, #wheelSetup textarea')) el.disabled = this.spinning;
    const god = $('wheelGod');
    god.hidden = !this.chosen;
    god.classList.toggle('order', Boolean(this.chosen?.done));
    if (this.chosen?.done) { // everybody at a glance
      const list = make('ol');
      list.append(...this.drawn.map((name) => make('li', name)));
      god.replaceChildren(make('small', t('wheelDone')), list);
    } else if (this.chosen) god.replaceChildren(make('small', t('wheelTitle')), make('b', this.chosen.name));
    this.list();
    if (!this.spinning && !this.chosen) this.draw(places.length ? places : this.everyone());
  },

  show() {
    const open = Boolean(state.wheel);
    document.body.classList.toggle('wheeling', open);
    $('wheel').hidden = !open;
    if (!open) { if ($('wheel').firstChild) { this.reset(); $('wheel').replaceChildren(); } return; }
    const names = [...new Set([...state.queue, state.current].map((s) => s?.by).filter(Boolean))];
    const key = JSON.stringify([state.language, names, wheelPick.by, wheelPick.order, wheelPick.rest]);
    if (!$('wheelGo') || this.key !== key) { this.key = key; this.build(names); }
    this.update();
  },

  build(names) {
    const typing = document.activeElement?.closest('#wheel input, #wheel textarea')?.id;
    const redo = (patch) => { Object.assign(wheelPick, patch); this.keep(); this.reset(); this.show(); };
    const icon = (name) => make('i', '', { className: `fa-solid ${name}` });
    const group = (label, name, choices, ...more) => {
      const box = make('div', '', { className: 'g-group', role: 'group' }), row = make('div', '', { className: 'row' });
      box.setAttribute('aria-label', label);
      row.append(...choices.map(([value, text, symbol]) => {
        const b = make('button', text, { ariaPressed: String(wheelPick[name] === value) });
        b.prepend(icon(symbol), ' ');
        b.addEventListener('click', () => redo({ [name]: value }));
        return b;
      }));
      box.append(make('h3', label), row, ...more);
      return box;
    };
    const changed = (patch) => { Object.assign(wheelPick, patch); this.keep(); this.reset(); this.update(); };
    const entry = [];
    if (wheelPick.by === 'people') {
      const count = make('input', '', { type: 'number', id: 'wheelPeople', min: 2, max: WHEEL_MOST, value: wheelPick.people });
      count.setAttribute('aria-label', t('wheelPeople'));
      count.addEventListener('input', () => { if (count.value) changed({ people: Math.min(WHEEL_MOST, Math.max(2, Math.round(Number(count.value)) || 2)) }); });
      count.addEventListener('change', () => { count.value = wheelPick.people; });
      entry.push(count);
    } else {
      const list = make('textarea', '', { id: 'wheelNames', rows: 5, value: wheelPick.names, placeholder: t('wheelNamesHint'), maxLength: 2000, spellcheck: false });
      list.setAttribute('aria-label', t('wheelNames'));
      list.addEventListener('input', () => changed({ names: list.value }));
      entry.push(list);
      const fresh = names.filter((n) => !this.everyone().includes(n));
      if (fresh.length) {
        const b = make('button', t('wheelQueue'));
        b.prepend(icon('fa-user-plus'), ' ');
        b.addEventListener('click', () => redo({ names: [wheelPick.names.trim(), ...fresh].filter(Boolean).join('\n') }));
        entry.push(b);
      }
    }
    const setup = make('div', '', { id: 'wheelSetup' });
    setup.append(group(t('wheelWho'), 'by', [['people', t('wheelPeople'), 'fa-users'], ['names', t('wheelNames'), 'fa-pen']], ...entry),
      group(t('wheelWhat'), 'order', [[false, t('wheelOne'), 'fa-microphone'], [true, t('wheelOrder'), 'fa-list-ol']]));
    if (!wheelPick.order) {
      const label = make('label', '', { className: 'check' }), box = make('input', '', { type: 'checkbox', checked: wheelPick.rest });
      box.addEventListener('change', () => redo({ rest: box.checked }));
      label.append(box, make('span', t('wheelRest')));
      setup.append(label);
    }
    const title = make('h2', ` ${t('wheelTitle')}`), go = make('button', ' ', { id: 'wheelGo', className: 'primary g-start' }), again = make('button', ` ${t('wheelReset')}`, { id: 'wheelReset' }), close = make('button', ` ${t('wheelClose')}`, { id: 'wheelClose' });
    title.prepend(icon('fa-crown'));
    go.prepend(icon('fa-rotate'));
    again.prepend(icon('fa-rotate-left'));
    close.prepend(icon('fa-right-from-bracket'));
    go.addEventListener('click', () => { this.spin(); this.update(); });
    again.addEventListener('click', () => { this.reset(); this.show(); });
    close.addEventListener('click', () => ktv.command('wheel'));
    const side = make('div', '', { id: 'wheelSide' }), row = make('div', '', { className: 'row' }), disc = make('div', '', { id: 'wheelBox' });
    row.append(go, again, close);
    side.append(title, setup, row, make('p', '', { id: 'wheelNote', role: 'status' }), make('ol', '', { id: 'wheelDrawn' }));
    disc.append(make('canvas', '', { id: 'wheelDisc' }), make('div', '', { id: 'wheelGod', role: 'status' }));
    $('wheel').replaceChildren(disc, side);
    if (typing) $(typing)?.focus();
  },
};
new ResizeObserver(() => { if (state?.wheel && !wheel.spinning && $('wheelGo')) wheel.draw(wheel.left().length ? wheel.left() : wheel.everyone()); }).observe($('wheel'));
