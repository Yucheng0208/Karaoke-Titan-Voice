'use strict';
// Recorded sounds (see README for their sources).
const cheer = {
  sounds: {},

  sound(name, { output, volume }) {
    const el = this.sounds[name] ||= new Audio(`sounds/${name}.mp3`);
    useOutput(el, output);
    el.volume = Math.min(1, volume);
    el.currentTime = 0;
    el.play().catch((e) => console.error('Sound:', e));
  },
};
