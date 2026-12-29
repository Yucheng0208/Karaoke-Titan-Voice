'use strict';
// The guessing games: which song, or which note? Rules and scores only; the
// host passes in how to prepare and play a question.
const { parseLrc } = require('./lyrics.js');

const NOTES = ['Do', 'Re', 'Mi', 'Fa', 'So', 'La', 'Si'];
const HELPS = ['three', 'letters', 'ask'];
const MOST_PLAYERS = 60;

const plain = (s) => String(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
function shuffle(list, random = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

// One question per song, each with four other songs, by different singers if possible.
function songQuestions(pool, random) {
  const seen = new Set();
  const songs = pool.filter((s) => { const key = plain(s.title); if (!key || seen.has(key)) return false; seen.add(key); return true; });
  if (songs.length < 5) return [];
  return shuffle(songs, random).map((song) => {
    const singers = new Set([plain(song.singer || '')]);
    const others = shuffle(songs.filter((s) => s !== song), random);
    const fresh = others.filter((s) => { const key = plain(s.singer || ''); if (singers.has(key)) return false; singers.add(key); return true; });
    const wrong = [...new Set([...fresh, ...others])].slice(0, 4);
    const options = shuffle([song, ...wrong], random);
    return { song, answer: options.indexOf(song), options: options.map(({ title, singer }) => ({ title, detail: singer || '' })) };
  });
}

// A single note out of seven, or a short tune out of five.
function noteQuestions(tune, count, random = Math.random) {
  const any = () => Math.floor(random() * 7);
  const show = (notes) => ({ title: notes.map((n) => NOTES[n]).join(' '), detail: notes.map((n) => n + 1).join(' ') });
  let last = -1;
  return Array.from({ length: count }, () => {
    if (!tune) {
      let note = any();
      if (note === last) note = (note + 1 + Math.floor(random() * 6)) % 7;
      last = note;
      return { notes: [note], answer: note, options: NOTES.map((_, i) => show([i])) };
    }
    const notes = [any(), any(), any()], tunes = new Map([[notes.join(), notes]]);
    while (tunes.size < 5) {
      const other = [...notes];
      other[Math.floor(random() * 3)] = any();
      if (random() < 0.4) other[Math.floor(random() * 3)] = any();
      if (!tunes.has(other.join())) tunes.set(other.join(), other);
    }
    const options = shuffle([...tunes.values()], random);
    return { notes, answer: options.indexOf(notes), options: options.map(show) };
  });
}

// Where to start playing, and the line before it as a hint that does not give the title away.
function pickClip(text, title, random = Math.random) {
  const lines = parseLrc(text).filter((l) => l.text), name = plain(title);
  const good = lines.map((line, i) => ({ start: line.time, hint: lines[i - 1]?.text, gap: line.time - lines[i - 1]?.time }))
    .slice(Math.max(1, Math.floor(lines.length * 0.15)), Math.ceil(lines.length * 0.7))
    .filter((c) => c.gap < 15 && plain(c.hint) && !plain(c.hint).includes(name));
  if (!good.length) return null;
  const { start, hint } = good[Math.floor(random() * good.length)];
  return { start, hint };
}

// Some of the characters of a title (of a single one only that it is one), or one note of a tune.
function someLetters({ options, answer, notes }, random = Math.random) {
  const { title } = options[answer];
  const parts = notes ? title.split(' ') : [...title];
  const places = parts.map((_, i) => i).filter((i) => /[\p{L}\p{N}]/u.test(parts[i]));
  const open = new Set(shuffle(places, random).slice(0, places.length > 1 ? Math.max(1, Math.floor(places.length / 3)) : 0));
  return parts.map((p, i) => (places.includes(i) && !open.has(i) ? '○' : p)).join(notes ? ' ' : '');
}

// host: { prepare(question) -> promise of { hint } or null, play(question), stop(), changed() }
class Game {
  constructor(host, { answerMs = 20000, revealMs = 7000, prepareMs = 45000, random = Math.random } = {}) {
    Object.assign(this, { host, answerMs, revealMs, prepareMs, random, phase: 'setup', kind: 'song', error: '', players: new Map(), round: 0, rounds: 0, turn: 0 });
  }

  join(id, name) {
    if (typeof id !== 'string' || !/^[\w-]{1,40}$/.test(id)) return null;
    let player = this.players.get(id);
    if (!player) {
      if (this.players.size >= MOST_PLAYERS) return null;
      player = { score: 0, gained: 0, used: [], ...this.blank() };
      this.players.set(id, player);
      this.host.changed();
    }
    const clean = [...String(name || '').replace(/\s+/g, ' ').trim()].slice(0, 30).join('');
    if (clean) player.name = clean;
    player.seen = Date.now();
    return player;
  }

  blank() { return { choice: null, off: [], letters: '', asked: false }; }
  // Closed phones are not waited for.
  present() { return [...this.players].filter(([id, p]) => id !== 'host' && Date.now() - p.seen < 6000).map(([, p]) => p); }

  start(kind, questions, rounds) {
    this.stop();
    Object.assign(this, { kind, questions: [...questions], rounds: Math.min(rounds, questions.length), round: 0, error: '' });
    for (const p of this.players.values()) Object.assign(p, { score: 0, gained: 0, used: [], ...this.blank() });
    return this.next();
  }

  async next() {
    clearTimeout(this.timer);
    this.host.stop();
    if (this.round >= this.rounds) return this.end();
    const turn = ++this.turn;
    this.round++;
    this.phase = 'loading';
    this.question = null;
    for (const p of this.players.values()) Object.assign(p, { gained: 0, ...this.blank() });
    this.host.changed();
    for (;;) { // a song that cannot be found makes way for the next one
      const question = this.questions.shift();
      if (!question) { this.round--; return this.end(); }
      question.ready ||= this.host.prepare(question);
      const ready = await question.ready.catch(() => null);
      if (turn !== this.turn) return undefined;
      if (!ready) continue;
      Object.assign(question, ready);
      this.question = question;
      this.timer = setTimeout(() => this.failed(), this.prepareMs);
      return this.host.play(question);
    }
  }

  // The question can be heard now.
  heard() {
    if (this.phase !== 'loading' || !this.question) return;
    clearTimeout(this.timer);
    this.phase = 'listening';
    this.began = Date.now();
    this.timer = setTimeout(() => this.reveal(), this.answerMs);
    const [coming] = this.questions; // looked up meanwhile
    if (coming && this.round < this.rounds) coming.ready ||= this.host.prepare(coming);
    this.host.changed();
  }

  failed() {
    if (this.phase !== 'loading' || !this.question) return;
    this.round--;
    this.next();
  }

  answer(id, index) {
    const player = this.players.get(id);
    if (this.phase !== 'listening' || !player || player.choice !== null || !this.question.options[index] || player.off.includes(index)) return;
    player.choice = index;
    if (index === this.question.answer) {
      player.gained = Math.max(500, Math.round((1000 - (500 * (Date.now() - this.began)) / this.answerMs) / 10) * 10);
      player.score += player.gained;
    }
    const all = this.present();
    // The computer itself only counts once it has answered.
    if (all.every((p) => p.choice !== null) && (all.length || id === 'host')) this.reveal();
    else this.host.changed();
  }

  // Each help works once per game.
  help(id, kind) {
    const player = this.players.get(id);
    if (this.phase !== 'listening' || !player || player.choice !== null || !this.helps().includes(kind) || player.used.includes(kind)) return;
    player.used.push(kind);
    const { options, answer } = this.question;
    if (kind === 'three') player.off = shuffle(options.map((_, i) => i).filter((i) => i !== answer), this.random).slice(2);
    if (kind === 'letters') player.letters = someLetters(this.question, this.random);
    if (kind === 'ask') player.asked = true;
    this.host.changed();
  }

  // Letters of a single note would be the answer.
  helps() { return HELPS.filter((h) => h !== 'letters' || this.question?.notes?.length !== 1); }

  reveal() {
    if (this.phase !== 'listening') return;
    clearTimeout(this.timer);
    this.phase = 'reveal';
    this.timer = setTimeout(() => this.next(), this.revealMs);
    this.host.changed();
  }

  end() {
    this.turn++;
    clearTimeout(this.timer);
    this.phase = this.round ? 'end' : 'setup';
    if (!this.round) this.error = 'searchFailed';
    this.question = null;
    this.host.changed();
  }

  stop() {
    this.turn++;
    clearTimeout(this.timer);
    this.host.stop();
    this.phase = 'setup';
    this.question = null;
  }

  ranking(id) {
    return [...this.players].filter(([key, p]) => key !== 'host' || p.score || p.choice !== null)
      .map(([key, p]) => ({ name: p.name || '', host: key === 'host', me: key === id, score: p.score, gained: p.gained }))
      .sort((a, b) => b.score - a.score);
  }

  // What one player may know: never the answer while others can still choose.
  view(id) {
    const me = this.players.get(id) || { score: 0, used: [], ...this.blank() }, q = this.question;
    const playing = q && ['listening', 'reveal'].includes(this.phase);
    const all = [...this.players.values()];
    return {
      phase: this.phase, kind: this.kind, error: this.error, round: this.round, rounds: this.rounds,
      left: this.phase === 'listening' ? Math.max(0, this.answerMs - (Date.now() - this.began)) : 0, total: this.answerMs,
      players: this.present().length, answered: all.filter((p) => p.choice !== null).length,
      ...(playing && {
        options: q.options, hint: q.hint || '', helps: this.helps(),
        me: { choice: me.choice, score: me.score, gained: this.phase === 'reveal' ? me.gained : 0, used: me.used, off: me.off, letters: me.letters },
      }),
      ...(playing && (me.asked || this.phase === 'reveal') && { votes: q.options.map((_, i) => all.filter((p) => p !== me && p.choice === i).length) }),
      ...(this.phase === 'reveal' && { answer: q.answer }),
      ...(this.phase !== 'listening' && { ranking: this.ranking(id) }),
    };
  }
}

module.exports = { Game, NOTES, songQuestions, noteQuestions, pickClip, someLetters, plain };
