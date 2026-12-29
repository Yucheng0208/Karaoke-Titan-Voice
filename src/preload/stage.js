'use strict';
// Runs in the YouTube watch page: fills the view with the player and routes
// its audio through the karaoke processor.
const { ipcRenderer } = require('electron');

const CSS = `
  html, body { overflow: hidden !important; background: #000 !important; }
  #masthead-container, #secondary, #below, #comments, #guide, tp-yt-app-drawer, ytd-mini-guide-renderer,
  .ytp-endscreen-content, .ytp-ce-element, .ytp-fullscreen-button, .ytp-size-button, .ytp-miniplayer-button
    { display: none !important; }
  #movie_player { position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important;
    z-index: 2147483000 !important; background: #000 !important; }
  #movie_player .html5-video-container { width: 100% !important; height: 100% !important; }
  #movie_player video { left: 0 !important; top: 0 !important; width: 100vw !important; height: 100vh !important;
    object-fit: contain !important; }
`;

const currentId = () => new URLSearchParams(location.search).get('v');
const pageId = currentId(); // the song this page was opened for

let settings = null;
let video = null;
let audio = null;       // { ctx, node, gain } once the worklet is ready
let effects = 'loading'; // 'loading' | 'on' | 'unavailable'
const wired = new WeakSet();

const audioReady = (async () => {
  if (location.pathname !== '/watch') return;
  const ctx = new AudioContext({ latencyHint: 'playback' });
  await ctx.audioWorklet.addModule('ktv://app/ktv-processor.js');
  const node = new AudioWorkletNode(ctx, 'ktv-processor', {
    outputChannelCount: [2], channelCount: 2, channelCountMode: 'explicit',
  });
  const gain = new GainNode(ctx);
  node.connect(gain).connect(ctx.destination);
  node.port.onmessage = (e) => { if (video && !video.paused) ipcRenderer.send('stage:pitch', adShowing() ? null : e.data); };
  audio = { ctx, node, gain };
  apply();
})().catch((e) => { effects = 'unavailable'; console.error('KTV audio:', e); });

function apply() {
  if (!settings) return;
  if (video && video.playbackRate !== settings.tempo) {
    video.preservesPitch = true;
    video.playbackRate = settings.tempo;
  }
  if (audio) {
    const { vocalRemoval, channel, key, volume } = settings;
    audio.node.port.postMessage({ vocalRemoval, channel, key });
    audio.gain.gain.setTargetAtTime(volume, audio.ctx.currentTime, 0.03);
  }
}

async function wire(el) {
  await audioReady;
  if (!audio || wired.has(el)) return;
  // A cross-origin file would come out silent, so leave it untouched.
  if (!el.currentSrc.startsWith('blob:')) { effects = 'unavailable'; return; }
  wired.add(el);
  audio.ctx.createMediaElementSource(el).connect(audio.node);
  if (audio.ctx.state === 'suspended') await audio.ctx.resume();
  effects = 'on';
  report();
}

const adShowing = () => Boolean(document.querySelector('#movie_player.ad-showing'));

function report(extra) {
  if (!video) return;
  ipcRenderer.send('stage:status', {
    pageId,
    id: currentId(),
    title: document.title.replace(/^\(\d+\)\s*/, '').replace(/ - YouTube$/, '').replace(/^YouTube$/, ''),
    time: video.currentTime,
    duration: Number.isFinite(video.duration) ? video.duration : 0,
    paused: video.paused,
    ad: adShowing(),
    effects,
    ...extra,
  });
}

// Media events do not bubble, but they can be captured on the document.
const isMain = (el) => el instanceof HTMLVideoElement && (el.closest('#movie_player') || !document.querySelector('#movie_player'));
document.addEventListener('playing', (e) => {
  if (!isMain(e.target)) return;
  video = e.target;
  wire(video);
  apply();
  report();
}, true);
document.addEventListener('ratechange', (e) => { if (e.target === video) apply(); }, true);
document.addEventListener('pause', (e) => { if (e.target === video) report(); }, true);
document.addEventListener('ended', (e) => {
  if (e.target === video && !adShowing()) report({ ended: true });
}, true);
setInterval(report, 500);

ipcRenderer.on('stage:command', (_e, name, value) => {
  if (name === 'settings') { settings = value; apply(); } else if (name === 'captions') document.querySelector('.ytp-subtitles-button')?.click();
  else if (!video) return;
  else if (name === 'toggle') { if (video.paused) video.play(); else video.pause(); } else if (name === 'seek' && !adShowing()) {
    video.currentTime = value;
    video.play();
  }
});

window.addEventListener('DOMContentLoaded', () => {
  if (location.pathname !== '/watch') return;
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.append(style);
});
ipcRenderer.send('stage:ready');
