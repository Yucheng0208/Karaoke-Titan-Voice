'use strict';
// In the song's frame: stands in for Electron's ipcRenderer, and for YouTube
// makes its embedded player look like a media element.
(function () {
  const bridge = parent.stageBridge.of(Number(frameElement.dataset.n)), heard = {};
  // The vocal separation, as the message port that stage.js expects.
  const port = { postMessage: (block) => bridge.sound(block), onmessage: null };
  window.fromAi = (data) => port.onmessage?.({ data });
  window.fromApp = (channel, args) => heard[channel]?.({ ports: [port] }, ...args);
  window.require = () => ({ ipcRenderer: { on: (channel, fn) => { heard[channel] = fn; }, send: bridge.send } });
  for (const type of ['pointermove', 'keydown', 'pointerdown']) window.addEventListener(type, bridge.moved);
  if (globalThis.ktvWeb !== 'youtube') return;

  const id = location.pathname.split('/').pop();
  const media = window.youtubeMedia = {
    id, failed: false, ended: false, videoWidth: 0, videoHeight: 0, readyState: 4, preservesPitch: true,
    at: 0, since: 0, rate: 1, state: -1, player: null, title: '',
    // The player tells its time only now and then.
    get currentTime() {
      if (!this.player) return 0;
      const t = this.player.getCurrentTime() || 0, now = performance.now();
      if (t !== this.at) { this.at = t; this.since = now; }
      return t + (this.paused ? 0 : Math.min(0.5, (now - this.since) / 1000) * this.rate);
    },
    set currentTime(t) { this.player?.seekTo(t, true); },
    get duration() { return this.player?.getDuration() || 0; },
    get paused() { return this.state !== 1 && this.state !== 3; },
    get playbackRate() { return this.rate; },
    set playbackRate(rate) { this.rate = rate; this.player?.setPlaybackRate(rate); },
    silence(on) { if (!this.player || on === this.silent) return; this.silent = on; if (on) this.player.mute(); else this.player.unMute?.(); },
    play() { this.player?.playVideo(); },
    pause() { this.player?.pauseVideo(); },
  };
  const tell = (type) => window.dispatchEvent(new CustomEvent('youtube', { detail: type }));
  const fail = () => { media.failed = true; tell('failed'); };
  window.onYouTubeIframeAPIReady = () => {
    // A cached player can be ready before the page that it goes into.
    if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', window.onYouTubeIframeAPIReady, { once: true }); return; }
    const player = new YT.Player('player', {
      videoId: id, width: '100%', height: '100%',
      playerVars: { autoplay: 1, controls: 0, disablekb: 1, fs: 0, rel: 0, iv_load_policy: 3, playsinline: 1, origin: location.origin },
      events: {
        onReady: () => { media.player = player; media.silent = bridge.silent(); if (media.silent) player.mute(); player.playVideo(); },
        onError: fail,
        onStateChange: ({ data }) => {
          media.player = player;
          media.state = data;
          media.ended = data === 0;
          media.title = player.getVideoData?.().title || media.title;
          tell(data === 1 ? 'playing' : data === 0 ? 'ended' : 'change');
        },
      },
    });
  };
  const script = document.createElement('script');
  script.src = 'https://www.youtube.com/iframe_api';
  script.onerror = fail;
  document.head.append(script);
})();
