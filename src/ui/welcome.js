'use strict';
// The music at the start: as long as the notice waits to be accepted, or only its opening.
const welcome = {
  state: 'new', // 'new' | 'playing' | 'over'
  INTRO: 5.6, AGAIN: 9.4, // seconds: the opening, and the bar from which it goes round

  // Called with every state of the app.
  run(waiting) {
    if ($('webStart')) return; // a browser plays nothing before the first press
    if (this.state === 'new' && !state.settings.opening) { // switched off
      this.state = 'over';
      $('splash')?.remove();
    }
    if (this.state === 'new') {
      this.state = 'playing';
      this.waiting = waiting;
      cheer.sound('welcome', { ...loudness(), volume: loudness().volume * 0.8 });
      this.el = cheer.sounds.welcome;
      this.el.addEventListener('ended', () => { if (this.state !== 'playing') return; this.el.currentTime = this.AGAIN; this.el.play().catch(() => {}); });
      if (!waiting) this.timer = setTimeout(() => this.stop(), this.INTRO * 1000);
    }
    // Accepted: it makes room. And a song is never played over.
    if (this.state === 'playing' && ((this.waiting && !waiting) || state.current)) this.stop();
  },

  stop(seconds = 1.8) {
    if (this.state !== 'playing') return;
    this.state = 'over';
    clearTimeout(this.timer);
    const from = this.el.volume, began = performance.now();
    const fade = setInterval(() => {
      const left = 1 - (performance.now() - began) / 1000 / seconds;
      if (left > 0) this.el.volume = from * left; else { clearInterval(fade); this.el.pause(); }
    }, 40);
  },
};
