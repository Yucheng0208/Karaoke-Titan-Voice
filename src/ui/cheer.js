'use strict';
// Applause (a recording, see README for its sources) plus the host's line.
const cheer = {
  sound: new Audio('applause.mp3'),

  play({ output, volume, language }) {
    useOutput(this.sound, output);
    this.sound.volume = Math.min(1, volume);
    this.sound.currentTime = 0;
    this.sound.play().catch((e) => console.error('Applause:', e));
    speechSynthesis.cancel();
    const voice = speechSynthesis.getVoices().find((v) => v.lang.replace('_', '-').startsWith(language));
    if (!voice) return;
    const line = new SpeechSynthesisUtterance(i18n.translate(language, 'applauseBanner'));
    line.voice = voice;
    line.lang = voice.lang;
    speechSynthesis.speak(line);
  },
};
speechSynthesis.getVoices(); // starts loading the list
