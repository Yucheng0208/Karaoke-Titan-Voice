'use strict';
// End-to-end check: runs the real app against a stand-in for youtube.com and
// measures the sound that actually leaves the stage view. Needs ffmpeg.
const { app, session } = require('electron');
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ktv-smoke-'));
app.setPath('userData', tmp);
const ktv = require('../src/main/main.js');
const clip = path.join(tmp, 'clip.webm');
// Centre 1000 Hz = vocal, left 2500 Hz and right 3700 Hz = band.
execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'testsrc=s=640x360:r=15:d=40', '-f', 'lavfi', '-i',
  'aevalsrc=0.2*sin(2*PI*1000*t)+0.2*sin(2*PI*2500*t)|0.2*sin(2*PI*1000*t)+0.2*sin(2*PI*3700*t):s=48000:d=40',
  '-c:v', 'libvpx', '-deadline', 'realtime', '-c:a', 'libopus', '-b:a', '192k', clip]);

// The "singer" holds 500 Hz: an octave below the clip's vocal, so in tune.
const voice = path.join(tmp, 'voice.wav');
execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'aevalsrc=0.3*sin(2*PI*500*t):s=48000:d=20', voice]);
app.commandLine.appendSwitch('use-fake-device-for-media-stream');
app.commandLine.appendSwitch('use-file-for-fake-audio-capture', voice);
// A queue left over from last time must be startable.
fs.writeFileSync(path.join(tmp, 'ktv.json'), JSON.stringify({ queue: [{ id: 'aaaaaaaaaaa', title: 'Saved' }] }));

const page = (url) => (url.pathname === '/watch'
  ? `<title>Song ${url.searchParams.get('v')} - YouTube</title><div id="masthead-container">MASTHEAD</div>
     <div id="movie_player"><div class="html5-video-container"><video autoplay style="width:320px;height:180px"></video></div></div>
     <script nonce="t">fetch('/clip.webm').then(r=>r.blob()).then(b=>{document.querySelector('video').src=URL.createObjectURL(b)})</script>`
  : `<title>results</title><ytd-video-renderer><a id="video-title" title="Result Song" href="/watch?v=ccccccccccc&pp=x">Result Song</a></ytd-video-renderer>`);

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(what, fn, ms = 15000) {
  for (const end = Date.now() + ms; Date.now() < end; await wait(100)) if (await fn()) return;
  throw new Error(`timed out: ${what}`);
}

app.whenReady().then(async () => {
  const yt = session.fromPartition('persist:youtube');
  yt.protocol.handle('https', (req) => {
    const url = new URL(req.url);
    if (url.pathname === '/clip.webm') return new Response(fs.readFileSync(clip), { headers: { 'content-type': 'video/webm' } });
    return new Response(`<!DOCTYPE html>${page(url)}`, { headers: {
      'content-type': 'text/html',
      'content-security-policy': "script-src 'nonce-t'; worker-src 'self'; connect-src 'self'; require-trusted-types-for 'script'",
    } });
  });
  await until('window', () => ktv.views().win && !ktv.views().win.webContents.isLoading());
  const { win, stage, search } = ktv.views();
  const ui = async (code) => {
    const r = await win.webContents.executeJavaScript(`(async()=>{try{return{ok:await (()=>{${/^[(\w]/.test(code) && !code.includes(';') ? 'return ' + code : code}})()}}catch(e){return{error:String(e)}}})()`, true);
    if (r.error) throw new Error(`${r.error} in: ${code}`);
    return r.ok;
  };
  const click = (sel) => ui(`document.querySelector(${JSON.stringify(sel)}).click()`);
  const submit = (text) => ui(`document.getElementById('query').value=${JSON.stringify(text)};document.getElementById('find').requestSubmit()`);
  const shots = process.env.SHOTS;
  const shot = async (name) => { if (shots) fs.writeFileSync(path.join(shots, name), (await win.webContents.capturePage()).toPNG()); };

  await wait(500);
  await shot('idle.png');
  assert.strictEqual(ktv.state().playlist.current, null);
  await click('#toggle');
  await until('song playing with effects', () => ktv.state().playback.effects === 'on' && ktv.state().playback.time > 0.5);
  assert.strictEqual(ktv.state().playlist.current.title, 'Song aaaaaaaaaaa');
  const box = await stage.webContents.executeJavaScript('(()=>{const r=document.querySelector("video").getBoundingClientRect();return [r.width-innerWidth,r.height-innerHeight,getComputedStyle(document.querySelector("#masthead-container")).display]})()');
  assert.deepStrictEqual(box, [0, 0, 'none'], 'player fills the stage');

  // The microphone goes through the app's own permission rule.
  await click('#mic');
  await until('microphone', () => ui("mic.live?.ctx.state === 'running'"));
  const verdict = () => ui("document.getElementById('verdict').dataset.verdict + document.getElementById('note').textContent + document.getElementById('against').textContent");
  await until('in tune with the song', async () => /^goodB4.*B5/.test(await verdict()));
  await ui('settings({key:3})');
  await until('too low after key +3', async () => /^lowB4.*D6/.test(await verdict()));
  await ui('settings({key:0})');
  await wait(2500);
  await shot('mic.png');
  await ui('ktv.command("theater")');
  await wait(1000);
  await shot('theater.png');
  const { height } = stage.getBounds();
  assert.ok(win.getContentSize()[1] - height > 90, 'pitch strip stays visible in full screen');
  await ui('ktv.command("theater")');
  await wait(500);
  await click('#mic');
  // Record the stage's sound (test only).
  session.defaultSession.setPermissionRequestHandler((_wc, _name, done) => done(true));
  session.defaultSession.setDisplayMediaRequestHandler((_req, done) => done({ video: stage.webContents.mainFrame, audio: stage.webContents.mainFrame }));
  await ui(`return (async()=>{
    const s=await navigator.mediaDevices.getDisplayMedia({video:true,audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:2}});
    const c=new AudioContext();await c.resume();const sp=c.createChannelSplitter(2);c.createMediaStreamSource(s).connect(sp);
    window.taps=[0,1].map(i=>{const a=new AnalyserNode(c,{fftSize:16384,smoothingTimeConstant:0});sp.connect(a,i);return a});window.sr=c.sampleRate})()`);
  const heard = async () => {
    await wait(1500);
    return ui(`return taps.map(a=>{const d=new Float32Array(a.frequencyBinCount);a.getFloatFrequencyData(d);
      const o={};for(const f of [1000,1189,2500,3700]){const k=Math.round(f*16384/sr);o[f]=Math.round(Math.max(...d.slice(k-3,k+4)))}return o})`);
  };
  const original = await heard();
  await click('#vocal [data-value="1"]');
  const karaoke = await heard();
  await click('#vocal [data-value="0"]');
  for (let i = 0; i < 3; i++) { await click('[data-step=key][data-by="1"]'); await wait(80); }
  const shifted = await heard();
  await click('#channel [data-value="left"]');
  await ui(`settings({key:0})`);
  const left = await heard();
  console.log({ original, karaoke, shifted, left });
  assert.ok(original[0][1000] > -40);
  assert.ok(original[0][1000] - karaoke[0][1000] > 25, 'vocal removed');
  assert.ok(Math.abs(original[0][2500] - karaoke[0][2500]) < 3, 'band kept');
  assert.ok(shifted[0][1189] > -40 && shifted[0][1000] < shifted[0][1189] - 20, 'key +3');
  assert.ok(left[1][2500] > -40 && left[1][3700] < -60, 'left channel on both sides');

  await submit('測試歌');
  await until('search page', () => ktv.state().mode === 'search' && search.webContents.getTitle() === 'results');
  assert.match(decodeURIComponent(search.webContents.getURL()), /測試歌 KTV 伴奏/);
  await search.webContents.executeJavaScript('document.querySelector("a").click()');
  await until('picked from search', () => ktv.state().playlist.queue.length === 1);
  assert.strictEqual(ktv.state().playlist.queue[0].title, 'Result Song');
  await submit('https://www.youtube.com/watch?v=bbbbbbbbbbb');
  await click('#mode [data-value=stage]');
  await wait(600);
  await shot('playing.png');
  if (shots) fs.writeFileSync(path.join(shots, 'stage.png'), (await stage.webContents.capturePage()).toPNG());

  await click('#next');
  await until('second song', () => ktv.state().playback.time > 0.5);
  await wait(1000);
  assert.strictEqual(ktv.state().playlist.current.id, 'ccccccccccc');
  assert.strictEqual(ktv.state().playlist.queue.length, 1, 'skip moves exactly one song');
  await ui('ktv.command("seek", 39.5)');
  await until('advance when a song ends', () => ktv.state().playlist.current?.id === 'bbbbbbbbbbb' && ktv.state().playback.time > 0.5);
  await ui('ktv.command("theater")');
  await wait(800);
  assert.ok(ktv.state().theater);
  await ui('ktv.command("next")');
  await wait(500);
  assert.strictEqual(ktv.state().playlist.current, null);
  assert.ok(!ktv.state().theater, 'leaves full screen when the queue is done');
  console.log('app smoke test passed');
  app.exit(0);
}).catch((e) => { console.error(e?.stack || e?.message || e, ktv.state()); app.exit(1); });
