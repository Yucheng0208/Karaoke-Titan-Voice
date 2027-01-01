'use strict';
// Voices (this computer's microphone and phones) -> tone -> dry + echo + reverb
// -> the chosen headphones or speakers.
const mic = {
  live: null,   // the effects, while any voice is connected
  own: null,    // this computer's microphone: { stream, input }
  levels: null,

  async start() {
    const { input } = this.levels;
    const inputs = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'audioinput');
    const chosen = input && inputs.find((d) => d.label === input);
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        ...(chosen ? { deviceId: { exact: chosen.deviceId } } : {}),
        echoCancellation: false, noiseSuppression: false, autoGainControl: false, latency: 0,
      },
    });
    this.own = { stream, input };
    this.add(stream);
  },

  stop() {
    if (!this.own) return;
    this.own.stream.getTracks().forEach((t) => t.stop());
    this.remove(this.own.stream);
    this.own = null;
  },

  add(stream) {
    this.live ||= this.build();
    const { ctx, lowCut, voices } = this.live;
    const source = ctx.createMediaStreamSource(stream);
    source.connect(lowCut);
    voices.set(stream, source);
  },

  remove(stream) {
    const source = this.live?.voices.get(stream);
    if (!source) return;
    source.disconnect();
    this.live.voices.delete(stream);
    if (this.live.voices.size) return;
    pitchLane.stop();
    this.live.ctx.close();
    this.live = null;
  },

  build() {
    const ctx = new AudioContext({ latencyHint: 'interactive' });
    const lowCut = new BiquadFilterNode(ctx, { type: 'highpass', frequency: 90 });
    const bass = new BiquadFilterNode(ctx, { type: 'lowshelf', frequency: 250 });
    const treble = new BiquadFilterNode(ctx, { type: 'highshelf', frequency: 4000 });
    // Less boxy and closer, without any delay.
    const body = new BiquadFilterNode(ctx, { type: 'peaking', frequency: 320, Q: 0.9 });
    const presence = new BiquadFilterNode(ctx, { type: 'peaking', frequency: 3500, Q: 0.8 });
    const volume = new GainNode(ctx, { channelCount: 1, channelCountMode: 'explicit' });
    const delay = new DelayNode(ctx, { delayTime: this.levels.echoTime, maxDelayTime: 1 });
    const feedback = new GainNode(ctx, { gain: 0 });
    const echo = new GainNode(ctx, { gain: 0 });
    const room = new ConvolverNode(ctx, { buffer: this.impulse(ctx) });
    const reverb = new GainNode(ctx, { gain: 0 });
    const limiter = new DynamicsCompressorNode(ctx, { threshold: -8, ratio: 12, attack: 0.003, release: 0.15 });
    const analyser = new AnalyserNode(ctx, { fftSize: 4096 });
    lowCut.connect(body).connect(presence).connect(bass).connect(treble).connect(volume).connect(limiter).connect(ctx.destination);
    volume.connect(delay).connect(echo).connect(limiter);
    delay.connect(feedback).connect(delay);
    volume.connect(room).connect(reverb).connect(limiter);
    lowCut.connect(analyser);
    this.live = { ctx, lowCut, voices: new Map(), analyser, body, presence, bass, treble, volume, delay, echo, feedback, reverb };
    this.set(this.levels);
    pitchLane.start(this.live);
    return this.live;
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
    const { ctx, body, presence, bass, treble, volume, delay, echo, feedback, reverb } = this.live;
    const ramp = (param, v, time = 0.02) => param.setTargetAtTime(v, ctx.currentTime, time);
    ramp(volume.gain, levels.micVolume);
    ramp(body.gain, levels.evenSound ? -2 : 0);
    ramp(presence.gain, levels.evenSound ? 2.5 : 0);
    ramp(bass.gain, levels.micBass);
    ramp(treble.gain, levels.micTreble);
    ramp(delay.delayTime, levels.echoTime, 0.1);
    ramp(echo.gain, levels.echo);
    ramp(feedback.gain, levels.echo * 0.8);
    ramp(reverb.gain, levels.reverb);
    useOutput(ctx, levels.output);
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
