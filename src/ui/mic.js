'use strict';
// Microphone -> tone -> (dry + echo + reverb) -> the chosen headphones or speakers.
const mic = {
  live: null,
  levels: null,

  async start(levels) {
    const inputs = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput');
    const chosen = levels.input && inputs.find((d) => d.label === levels.input);
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        ...(chosen ? { deviceId: { exact: chosen.deviceId } } : {}),
        echoCancellation: false, noiseSuppression: false, autoGainControl: false, latency: 0,
      },
    });
    const ctx = new AudioContext({ latencyHint: 'interactive' });
    const source = ctx.createMediaStreamSource(stream);
    const lowCut = new BiquadFilterNode(ctx, { type: 'highpass', frequency: 90 });
    const bass = new BiquadFilterNode(ctx, { type: 'lowshelf', frequency: 250 });
    const treble = new BiquadFilterNode(ctx, { type: 'highshelf', frequency: 4000 });
    const volume = new GainNode(ctx, { channelCount: 1, channelCountMode: 'explicit' });
    const delay = new DelayNode(ctx, { delayTime: levels.echoTime, maxDelayTime: 1 });
    const feedback = new GainNode(ctx, { gain: 0 });
    const echo = new GainNode(ctx, { gain: 0 });
    const room = new ConvolverNode(ctx, { buffer: this.impulse(ctx) });
    const reverb = new GainNode(ctx, { gain: 0 });
    const limiter = new DynamicsCompressorNode(ctx, { threshold: -8, ratio: 12, attack: 0.003, release: 0.15 });
    const analyser = new AnalyserNode(ctx, { fftSize: 4096 });
    source.connect(lowCut).connect(bass).connect(treble).connect(volume).connect(limiter).connect(ctx.destination);
    volume.connect(delay).connect(echo).connect(limiter);
    delay.connect(feedback).connect(delay);
    volume.connect(room).connect(reverb).connect(limiter);
    lowCut.connect(analyser);
    this.live = { stream, ctx, analyser, bass, treble, volume, delay, echo, feedback, reverb, input: levels.input };
    this.set(levels);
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

  set(levels) {
    this.levels = levels;
    if (!this.live) return;
    const { ctx, bass, treble, volume, delay, echo, feedback, reverb } = this.live;
    const ramp = (param, v, time = 0.02) => param.setTargetAtTime(v, ctx.currentTime, time);
    ramp(volume.gain, levels.micVolume);
    ramp(bass.gain, levels.micBass);
    ramp(treble.gain, levels.micTreble);
    ramp(delay.delayTime, levels.echoTime, 0.1);
    ramp(echo.gain, levels.echo);
    ramp(feedback.gain, levels.echo * 0.8);
    ramp(reverb.gain, levels.reverb);
    useOutput(ctx, levels.output);
  },

  stop() {
    this.live?.stream.getTracks().forEach((t) => t.stop());
    this.live?.ctx.close();
    this.live = null;
  },
};

// Sends a context's sound to the output with this name ('' = system default).
async function useOutput(ctx, label) {
  if ((ctx.outputLabel ?? '') === label) return;
  ctx.outputLabel = label;
  try {
    const device = label && (await navigator.mediaDevices.enumerateDevices()).find((d) => d.kind === 'audiooutput' && d.label === label);
    await ctx.setSinkId(device ? device.deviceId : '');
  } catch (e) { console.error('Output device:', e); }
}
