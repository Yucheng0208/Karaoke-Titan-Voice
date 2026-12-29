'use strict';
// Applause: a room of people clapping, each at their own pace, plus the host's line.
const cheer = {
  ctx: null,

  room(ctx, seconds = 5) {
    const rate = ctx.sampleRate;
    const buffer = ctx.createBuffer(2, rate * seconds, rate);
    const [l, r] = [buffer.getChannelData(0), buffer.getChannelData(1)];
    for (let person = 0; person < 60; person++) {
      const pan = Math.random(), level = 0.05 + Math.random() * 0.1, pace = 0.17 + Math.random() * 0.12;
      const tone = 0.25 + Math.random() * 0.5; // darker or brighter hands
      for (let at = Math.random() * 0.5; at < seconds; at += pace * (0.85 + Math.random() * 0.3)) {
        const fade = Math.min(1, at * 2, (seconds - at) / 1.8);
        let low = 0, slow = 0;
        for (let i = 0, o = Math.floor(at * rate); i < rate * 0.03 && o + i < l.length; i++) {
          low += tone * (Math.random() * 2 - 1 - low);
          slow += 0.08 * (low - slow);
          const v = (low - slow) * level * fade * Math.exp(-i / (rate * 0.006));
          l[o + i] += v * (1 - pan * 0.7);
          r[o + i] += v * (0.3 + pan * 0.7);
        }
      }
    }
    return buffer;
  },

  play({ output, volume, language }) {
    this.ctx ||= new AudioContext();
    useOutput(this.ctx, output);
    this.buffer ||= this.room(this.ctx);
    const source = new AudioBufferSourceNode(this.ctx, { buffer: this.buffer });
    source.connect(new GainNode(this.ctx, { gain: volume * 1.6 })).connect(this.ctx.destination);
    source.start();
    const voice = speechSynthesis.getVoices().find((v) => v.lang.replace('_', '-').startsWith(language));
    if (!voice) return;
    const line = new SpeechSynthesisUtterance(i18n.translate(language, 'applauseBanner'));
    line.voice = voice;
    line.lang = voice.lang;
    speechSynthesis.speak(line);
  },
};
speechSynthesis.getVoices(); // starts loading the list
