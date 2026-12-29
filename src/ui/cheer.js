'use strict';
// Recorded sounds (see README for their sources) plus the host's voice.
const cheer = {
  sounds: {},

  sound(name, { output, volume }) {
    const el = this.sounds[name] ||= new Audio(`sounds/${name}.mp3`);
    useOutput(el, output);
    el.volume = Math.min(1, volume);
    el.currentTime = 0;
    el.play().catch((e) => console.error('Sound:', e));
  },

  say(text, language) {
    speechSynthesis.cancel();
    const voice = speechSynthesis.getVoices().find((v) => v.lang.replace('_', '-').startsWith(language));
    if (!voice) return;
    const line = new SpeechSynthesisUtterance(text);
    line.voice = voice;
    line.lang = voice.lang;
    speechSynthesis.speak(line);
  },
};
speechSynthesis.getVoices(); // starts loading the list
