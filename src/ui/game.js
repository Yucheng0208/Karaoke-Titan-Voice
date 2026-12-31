'use strict';
// The game screen on the computer: what to play, then the questions. Uses $, make, t and state from ui.js.
const gamePick = { kind: 'song', language: 'zh', era: 'all', singer: '', rounds: 5, tune: false };
const gameView = new GameView($('gamePage'), { t, act: (name, value) => ktv.command('gameAct', { name, value }) });

function gameSetup(game) {
  const redraw = () => { gameView.shown = ''; showGame(); };
  const group = (label, name, choices) => {
    const box = make('div', '', { className: 'g-group', role: 'group' }), row = make('div', '', { className: 'row' });
    box.setAttribute('aria-label', label);
    row.append(...choices.map(([value, text, icon]) => {
      const b = make('button', text, { ariaPressed: String(gamePick[name] === value) });
      if (icon) b.prepend(make('i', '', { className: `fa-solid ${icon}` }), ' ');
      b.addEventListener('click', () => { gamePick[name] = value; if (name === 'language') gamePick.era = 'all'; redraw(); });
      return b;
    }));
    box.append(make('h3', label), row);
    return box;
  };
  const parts = [make('h2', t('game')), group(t('gameKind'), 'kind', [['song', t('guessSong'), 'fa-headphones'], ['lyrics', t('guessLyrics'), 'fa-align-center'], ['note', t('guessNote'), 'fa-music']])];
  if (gamePick.kind !== 'note') {
    const singer = make('input', '', { type: 'text', id: 'gameSinger', value: gamePick.singer, placeholder: t('gameSinger'), maxLength: 60 });
    singer.setAttribute('aria-label', t('gameSinger'));
    singer.addEventListener('input', () => { gamePick.singer = singer.value; });
    singer.addEventListener('keydown', (e) => { if (e.key === 'Enter') startGame(); });
    const eras = game.choices.find((c) => c.code === gamePick.language)?.eras || [];
    parts.push(group(t('language'), 'language', [...game.choices.map((c) => [c.code, c.name]), ['own', t('mySongs')]]));
    if (eras.length) parts.push(group(t('gameEra'), 'era', [['all', t('gameAll')], ...eras.map((e) => [e, e === 'now' ? t('gameNow') : t('gameBest', { n: Number(e) < 50 ? `20${e}` : `19${e}` })])]));
    const box = make('div', '', { className: 'g-group' });
    box.append(make('h3', t('gameOr')), singer);
    parts.push(box);
  } else parts.push(group(t('gameLevel'), 'tune', [[false, t('oneNote')], [true, t('shortTune')]]));
  const length = group(t('gameLength'), 'rounds', [5, 10, 15, 20].map((n) => [n, String(n)]));
  const own = make('input', '', { type: 'number', id: 'gameRounds', min: 1, max: 50, placeholder: '1–50', value: [5, 10, 15, 20].includes(gamePick.rounds) ? '' : gamePick.rounds });
  own.setAttribute('aria-label', `${t('gameLength')} 1–50`);
  own.addEventListener('input', () => {
    gamePick.rounds = Math.min(50, Math.max(1, Math.round(Number(own.value)) || 5));
    for (const b of length.querySelectorAll('button')) b.setAttribute('aria-pressed', !own.value && b.textContent === '5');
  });
  own.addEventListener('change', () => { if (own.value) own.value = gamePick.rounds; });
  own.addEventListener('keydown', (e) => { if (e.key === 'Enter') startGame(); });
  length.lastElementChild.append(own);
  parts.push(length);
  const start = make('button', t('gameStart'), { className: 'primary g-start', id: 'gameStart', disabled: game.busy });
  start.prepend(make('i', '', { className: 'fa-solid fa-play' }), ' ');
  start.addEventListener('click', startGame);
  const people = make('div', '', { className: 'g-people' });
  people.append(...game.names.map((name) => make('span', name || '?')));
  parts.push(start, make('p', game.busy ? '…' : game.error ? t(game.error) : '', { className: 'g-result bad', role: 'status' }), make('p', t('gameJoin')), people);
  return parts;
}
function startGame() { ktv.command('gameStart', { ...gamePick, singer: gamePick.kind !== 'note' ? gamePick.singer.trim() : '' }); }

function showGame() {
  const { game } = state;
  document.body.classList.toggle('gaming', Boolean(game));
  $('game').hidden = !game;
  if (!game) { gameView.shown = ''; return; }
  if (game.phase === 'setup') {
    const key = JSON.stringify([game.names, game.busy, game.error, state.language]);
    if (gameView.shown === key) return;
    const typing = document.activeElement?.closest('#gameSinger, #gameRounds')?.id;
    gameView.bar = null;
    $('gamePage').dataset.phase = 'setup';
    $('gamePage').replaceChildren(...gameSetup(game));
    $(typing)?.focus();
    if (typing === 'gameSinger') $(typing)?.setSelectionRange(99, 99);
    gameView.shown = key;
    return;
  }
  const again = make('button', t('gameAgain'), { className: 'primary g-start' });
  again.addEventListener('click', () => ktv.command('gameAgain'));
  gameView.show(game, { key: state.language, after: game.phase === 'end' ? [again] : [] });
}
document.addEventListener('keydown', (e) => {
  if (state?.game?.phase === 'listening' && /^[1-7]$/.test(e.key) && !e.repeat) ktv.command('gameAct', { name: 'answer', value: Number(e.key) - 1 });
});

// Do as a reference, then the notes to guess; all of it twice.
let synth;
ktv.onGameNotes((notes) => {
  synth ||= new AudioContext();
  synth.resume();
  useOutput(synth, state.settings.output);
  const loud = Math.min(1, loudness().volume) * 0.35;
  const play = (note, at, length) => {
    const f = 261.63 * 2 ** ([0, 2, 4, 5, 7, 9, 11][note] / 12);
    for (const [times, level] of [[1, 1], [2, 0.35], [3, 0.16], [4, 0.07]]) { // a soft piano
      const o = new OscillatorNode(synth, { frequency: f * times }), g = new GainNode(synth, { gain: 0 });
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(loud * level, at + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0005, at + length * (times > 1 ? 0.7 : 1));
      o.connect(g).connect(synth.destination);
      o.start(at);
      o.stop(at + length + 0.05);
    }
  };
  for (const from of [0.15, 5.5]) {
    play(0, synth.currentTime + from, 1);
    notes.forEach((n, i) => play(n, synth.currentTime + from + 1.5 + i * 0.7, 1.4));
  }
});
