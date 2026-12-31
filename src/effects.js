'use strict';
// Party effects, by kind: which recording plays with each, and whether its name
// is shown. party.js draws them.
(function (root) {
  const KINDS = {
    cheers: {
      icon: 'fa-champagne-glasses',
      effects: {
        cheer: { icon: 'fa-star', sound: 'cheer' },
        encore: { icon: 'fa-repeat', sound: 'cheer', shout: 'fxEncore' },
        like: { icon: 'fa-thumbs-up', sound: 'like' },
        kiss: { icon: 'fa-face-kiss-wink-heart', sound: 'kiss' },
        hearts: { icon: 'fa-heart' },
      },
    },
    instruments: {
      icon: 'fa-music',
      effects: {
        drum: { icon: 'fa-drum', sound: 'drum' },
        cymbal: { icon: 'fa-record-vinyl', sound: 'cymbal' },
        tambourine: { icon: 'fa-drum-steelpan', sound: 'tambourine' },
        woodfish: { icon: 'fa-fish', sound: 'woodfish' },
        horn: { icon: 'fa-bullhorn', sound: 'horn' },
        whistle: { icon: 'fa-ship', sound: 'whistle' },
      },
    },
    funny: {
      icon: 'fa-face-laugh-squint',
      effects: {
        laugh: { icon: 'fa-face-laugh-squint', sound: 'laugh' },
        boo: { icon: 'fa-thumbs-down', sound: 'boo' },
        crickets: { icon: 'fa-bug', sound: 'crickets' },
        rooster: { icon: 'fa-crow', sound: 'rooster' },
        money: { icon: 'fa-money-bill-wave', sound: 'money' },
      },
    },
    show: {
      icon: 'fa-wand-magic-sparkles',
      effects: {
        fireworks: { icon: 'fa-burst', sound: 'fireworks' },
        disco: { icon: 'fa-compact-disc', sound: 'disco' },
        bubbles: { icon: 'fa-soap', sound: 'bubbles' },
        tornado: { icon: 'fa-tornado', sound: 'tornado' },
        thunder: { icon: 'fa-cloud-bolt', sound: 'thunder' },
        train: { icon: 'fa-train', sound: 'train' },
      },
    },
  };
  const EFFECTS = Object.assign({}, ...Object.values(KINDS).map((k) => k.effects));
  const label = (prefix, name) => `${prefix}${name[0].toUpperCase()}${name.slice(1)}`;

  // Fills `box` with a tab for each kind and the buttons of the chosen one.
  function effectButtons(box, t, play) {
    const button = (icon, text, act) => {
      const b = document.createElement('button'), i = document.createElement('i'), span = document.createElement('span');
      b.type = 'button';
      i.className = `fa-solid ${icon}`;
      span.textContent = text;
      b.append(i, span);
      b.addEventListener('click', act);
      return b;
    };
    const show = (kind) => {
      box.dataset.kind = kind;
      for (const el of box.querySelectorAll('[data-of]')) el.hidden = el.dataset.of !== kind;
      for (const el of box.querySelectorAll('[data-tab]')) el.setAttribute('aria-pressed', el.dataset.tab === kind);
    };
    const tabs = document.createElement('div');
    tabs.className = 'kinds';
    box.replaceChildren(tabs);
    for (const [kind, { icon, effects }] of Object.entries(KINDS)) {
      const tab = button(icon, t(label('kind', kind)), () => show(kind));
      tab.dataset.tab = kind;
      tabs.append(tab);
      for (const [name, e] of Object.entries(effects)) {
        const b = button(e.icon, t(label('fx', name)), () => play(name));
        Object.assign(b.dataset, { of: kind, fx: name });
        box.append(b);
      }
    }
    show(box.dataset.kind || 'cheers');
  }

  if (typeof module !== 'undefined') module.exports = { EFFECTS, KINDS };
  else Object.assign(root, { EFFECTS, effectButtons });
})(globalThis);
