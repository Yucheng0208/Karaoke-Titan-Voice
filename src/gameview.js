'use strict';
// One question on screen, the same on the computer and on phones.
(function (root) {
  const make = (tag, className, text) => { const el = document.createElement(tag); if (className) el.className = className; if (text) el.textContent = text; return el; };
  const icon = (name) => make('i', `fa-solid ${name}`);
  const HELP_ICONS = { three: 'fa-filter', letters: 'fa-spell-check', ask: 'fa-users' };

  class GameView {
    // act(name, value) sends "answer" with a number or "help" with its name.
    constructor(box, { t, act }) {
      Object.assign(this, { box, t, act, shown: '' });
      setInterval(() => this.tick(), 200);
    }

    show(view, extra) {
      this.view = view;
      this.ends = performance.now() + view.left;
      // Built once per step, then only touched up, so that no tap is lost.
      const key = JSON.stringify([view.phase, view.kind, view.round, view.options, view.answer, view.phase === 'listening' ? 0 : view.ranking, extra?.key]);
      if (key !== this.shown) { this.shown = key; this.build(view, extra); }
      this.touch(view);
      this.tick();
    }

    build(view, extra) {
      const { t } = this, parts = [];
      this.buttons = this.helps = this.bar = null;
      if (view.phase !== 'setup' && view.phase !== 'end') {
        const top = make('div', 'g-top');
        this.seconds = make('b', 'g-seconds');
        this.count = make('span', 'g-count');
        top.append(make('span', '', t('gameRound', { n: view.round, all: view.rounds })), this.seconds, this.count);
        this.bar = make('div', 'g-bar');
        this.bar.append(make('i'));
        parts.push(top, this.bar);
      }
      if (view.phase === 'loading') {
        const wait = make('div', 'g-wait');
        for (let i = 0; i < 5; i++) wait.append(icon('fa-music'));
        parts.push(wait, make('h2', '', t('gameNext')));
      }
      if (view.phase === 'listening') {
        if (view.kind === 'note') parts.push(make('h2', '', t(view.options.length === 7 ? 'whichNote' : 'whichTune')));
        else {
          const hint = make('div', 'g-hint');
          if (view.hint) hint.append(make('small', '', t('lineBefore')), make('p', '', view.hint));
          if (view.after) {
            const gap = make('div', 'g-gap');
            gap.append(icon('fa-music'), icon('fa-question'), icon('fa-music'));
            hint.append(gap, make('small', '', t('lineAfter')), make('p', '', view.after));
          }
          if (!view.hint) hint.append(make('p', '', t('noHint')));
          parts.push(hint);
        }
        this.letters = make('p', 'g-letters');
        parts.push(this.letters);
      }
      if (view.phase === 'reveal') {
        const { title, detail } = view.options[view.answer], right = make('div', 'g-answer');
        right.append(make('h2', '', title), make('p', '', detail));
        this.result = make('p', 'g-result');
        parts.push(right, this.result);
      }
      if (view.options) {
        const grid = make('div', `g-options${view.options.length === 7 ? ' g-notes' : ''}`);
        this.buttons = view.options.map(({ title, detail }, i) => {
          const b = make('button'), words = make('span', 'g-words');
          words.append(make('b', '', title), make('small', '', detail));
          b.append(make('span', 'g-number', view.options.length === 7 ? '' : String(i + 1)), words, make('span', 'g-votes'));
          b.addEventListener('click', () => this.act('answer', i));
          grid.append(b);
          return b;
        });
        parts.push(grid);
      }
      if (view.phase === 'listening') {
        const row = make('div', 'g-helps');
        this.helps = Object.entries(HELP_ICONS).filter(([name]) => view.helps.includes(name)).map(([name, symbol]) => {
          const b = make('button');
          b.append(icon(symbol), ` ${t(`help_${name}`)}`);
          b.addEventListener('click', () => this.act('help', name));
          b.name = name;
          row.append(b);
          return b;
        });
        parts.push(row);
      }
      if (view.phase === 'end') { const h = make('h2', 'g-end'); h.append(icon('fa-trophy'), ` ${t('gameOver')}`); parts.push(h); }
      if (['reveal', 'end'].includes(view.phase) || (view.phase === 'loading' && view.ranking.some((p) => p.score))) parts.push(this.ranks(view));
      this.box.replaceChildren(...parts, ...(extra?.after || []));
      this.box.dataset.phase = view.phase;
    }

    ranks({ ranking, phase }) {
      const list = make('ol', 'g-ranks'), mine = ranking.findIndex((p) => p.me);
      ranking.forEach((p, i) => {
        if (i >= (phase === 'end' ? 20 : 5) && i !== mine) return;
        const li = make('li', p.me ? 'me' : '');
        const place = make('span', 'g-place');
        if (i === 0 && p.score) place.append(icon('fa-crown')); else place.textContent = i + 1;
        li.append(place, make('span', 'g-name', p.host ? this.t('thisComputer') : p.name || '?'), make('em', '', phase !== 'end' && p.gained ? `+${p.gained}` : ''), make('b', '', String(p.score)));
        list.append(li);
      });
      return list;
    }

    touch(view) {
      const { me, votes } = view;
      if (this.count) this.count.textContent = view.phase === 'listening' ? this.t('gameAnswered', { n: view.answered }) : '';
      this.buttons?.forEach((b, i) => {
        const over = view.phase === 'reveal';
        b.disabled = over || me.choice !== null || me.off.includes(i);
        b.classList.toggle('chosen', me.choice === i);
        b.classList.toggle('off', me.off.includes(i));
        b.classList.toggle('right', over && view.answer === i);
        b.classList.toggle('wrong', over && me.choice === i && view.answer !== i);
        b.setAttribute('aria-pressed', me.choice === i);
        const box = b.querySelector('.g-votes');
        box.textContent = votes?.[i] || '';
        if (votes?.[i]) box.prepend(icon('fa-user'), ' ');
      });
      this.helps?.forEach((b) => { b.disabled = me.choice !== null || me.used.includes(b.name); });
      if (view.phase === 'listening') { this.letters.textContent = me.letters; this.letters.hidden = !me.letters; }
      if (view.phase === 'reveal') {
        this.result.textContent = me.choice === null ? '' : me.gained ? `${this.t('correct')} +${me.gained}` : this.t('incorrect');
        this.result.className = `g-result ${me.gained ? 'good' : 'bad'}`;
      }
    }

    tick() {
      if (!this.bar) return;
      const left = this.view.phase === 'listening' ? Math.max(0, this.ends - performance.now()) : 0;
      this.seconds.textContent = left ? Math.ceil(left / 1000) : '';
      this.bar.firstElementChild.style.width = `${(left / this.view.total) * 100}%`;
      this.bar.classList.toggle('hurry', left < 5000);
    }
  }
  root.GameView = GameView;
})(globalThis);
