'use strict';
// Microphone -> (dry + echo + reverb) -> speakers.
const mic = {
  levels: { volume: 1, echo: 0.25, reverb: 0.35 },
  live: null,

  async start() {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, latency: 0 },
    });
    const ctx = new AudioContext({ latencyHint: 'interactive' });
    const source = ctx.createMediaStreamSource(stream);
    const lowCut = new BiquadFilterNode(ctx, { type: 'highpass', frequency: 90 });
    const volume = new GainNode(ctx, { channelCount: 1, channelCountMode: 'explicit' });
    const delay = new DelayNode(ctx, { delayTime: 0.24 });
    const feedback = new GainNode(ctx);
    const echo = new GainNode(ctx);
    const room = new ConvolverNode(ctx, { buffer: this.impulse(ctx) });
    const reverb = new GainNode(ctx);
    const limiter = new DynamicsCompressorNode(ctx, { threshold: -8, ratio: 12, attack: 0.003, release: 0.15 });
    source.connect(lowCut).connect(volume).connect(limiter).connect(ctx.destination);
    volume.connect(delay).connect(echo).connect(limiter);
    delay.connect(feedback).connect(delay);
    volume.connect(room).connect(reverb).connect(limiter);
    const analyser = new AnalyserNode(ctx, { fftSize: 4096 });
    lowCut.connect(analyser);
    this.live = { stream, ctx, analyser, volume, echo, feedback, reverb };
    this.set({});
  },

  impulse(ctx) {
    const n = Math.floor(ctx.sampleRate * 1.8);
    const buffer = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const x = buffer.getChannelData(c);
      for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    }
    return buffer;
  },

  set(patch) {
    Object.assign(this.levels, patch);
    if (!this.live) return;
    const { ctx, volume, echo, feedback, reverb } = this.live;
    const ramp = (param, v) => param.setTargetAtTime(v, ctx.currentTime, 0.02);
    ramp(volume.gain, this.levels.volume);
    ramp(echo.gain, this.levels.echo);
    ramp(feedback.gain, this.levels.echo * 0.8);
    ramp(reverb.gain, this.levels.reverb);
  },

  stop() {
    this.live?.stream.getTracks().forEach((t) => t.stop());
    this.live?.ctx.close();
    this.live = null;
  },
};
