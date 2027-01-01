'use strict';
// Installs the (debuggable) app on the connected device or emulator and uses it
// in several screen sizes, through the WebView's own debugger. Needs adb and ffmpeg.
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const WebSocket = require('ws');

const APP = 'io.github.yucheng0208.ktv', shots = process.env.SHOTS || '';
const adb = (...args) => execFileSync('adb', args, { encoding: 'utf8', maxBuffer: 1e8 }).trim();
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (name) => { if (shots) fs.writeFileSync(path.join(shots, `${name}.png`), execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 1e8 })); };
async function until(what, fn, ms = 30000) {
  for (const end = Date.now() + ms; Date.now() < end; await wait(250)) { const v = await Promise.resolve().then(fn).catch(() => null); if (v) return v; }
  console.log(adb('shell', 'dumpsys window | grep -E "mCurrentFocus|mFocusedApp"; dumpsys activity activities | grep -E "ResumedActivity"'));
  throw new Error(`timed out: ${what}`);
}

// What the page answers.
async function connect(site = 'http://localhost:', stands) {
  const pid = adb('shell', 'pidof', APP);
  adb('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${pid}`);
  const pages = await (await fetch('http://127.0.0.1:9333/json')).json();
  const page = pages.find((p) => p.type === 'page' && p.url.startsWith(site));
  if (!page) return null;
  const socket = new WebSocket(page.webSocketDebuggerUrl, { perMessageDeflate: false }), waiting = new Map();
  await new Promise((done, fail) => { socket.on('open', done).on('error', fail); });
  socket.on('message', (m) => { const { id, result, method, params } = JSON.parse(m); waiting.get(id)?.(result); if (method === 'Fetch.requestPaused') stands(params); });
  let turn = 0;
  const call = (method, params) => new Promise((done) => { waiting.set(++turn, done); socket.send(JSON.stringify({ id: turn, method, params })); });
  const ask = (expression) => call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
  return Object.assign(async (expression) => {
    const r = await Promise.race([ask(expression), wait(10000).then(() => ({ exceptionDetails: 'no answer' }))]);
    if (r.exceptionDetails) throw new Error(`${expression}: ${JSON.stringify(r.exceptionDetails).slice(0, 300)}`);
    return r.result.value;
  }, { call });
}

(async () => {
  if (shots) fs.mkdirSync(shots, { recursive: true });
  adb('install', '-r', '-g', process.argv[2]);
  adb('logcat', '-c');
  // Android explains full screen once, in a window that would take the back button.
  adb('shell', 'settings', 'put', 'secure', 'immersive_mode_confirmations', 'confirmed');
  const songs = `/sdcard/Android/data/${APP}/files/KTV/Songs`, clip = path.join(os.tmpdir(), 'clip.webm');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc=s=640x360:r=24:d=60', '-f', 'lavfi', '-i', 'sine=440:d=60', '-c:v', 'libvpx', '-deadline', 'realtime', '-cpu-used', '8', '-c:a', 'libopus', clip]);
  // One pixel a dp all along: a page keeps the density that it was opened with.
  adb('shell', 'wm', 'size', '412x915');
  adb('shell', 'wm', 'density', '160');
  await wait(2500);
  adb('shell', 'am', 'start', '-W', '-n', `${APP}/.MainActivity`);
  const page = await until('the page', connect, 90000);
  await until('the interface', () => page("typeof state !== 'undefined' && Boolean(state)"));
  await wait(4500);
  shot('notice');
  assert.strictEqual(await page("document.getElementById('webStart') === null && welcome.state"), 'playing', 'music without a press');
  await page("document.querySelector('#terms .terms').scrollTo(0, 1e6)");
  await until('may agree', () => page("!document.getElementById('agree').disabled"));
  await page("document.getElementById('agree').click()");
  await until('agreed', () => page('state.terms === null'));

  // A song of the user's own plays, with its sound through the app.
  adb('push', clip, '/data/local/tmp/song.webm');
  adb('shell', `mkdir -p ${songs} && cp /data/local/tmp/song.webm '${songs}/Tester - Song.webm'`);
  await page("ktv.command('submit', 'Tester')");
  await until('the song is found', () => page("(state.results?.songs || []).some((s) => s.file)"));
  await page("ktv.command('add', state.results.songs.find((s) => s.file))");
  await until('it plays', () => page('state.playback?.time > 2'), 30000);
  await page("ktv.command('settings', { clock: true })");

  const sizes = { phone: ['412x915', 0], 'phone-wide': ['412x915', 1], tablet: ['800x1280', 1], 'tablet-tall': ['800x1280', 0], car: ['1024x600', 0], 'car-wide': ['1280x480', 0] };
  adb('shell', 'settings', 'put', 'system', 'accelerometer_rotation', '0');
  for (const [name, [size, turned]] of Object.entries(sizes)) {
    adb('shell', 'wm', 'size', size);
    adb('shell', 'settings', 'put', 'system', 'user_rotation', String(turned));
    await wait(2500);
    await page("ktv.command('panel', null)");
    await wait(700);
    shot(name);
    const fits = await page(`(() => { const d = document.documentElement, box = (s) => document.querySelector(s).getBoundingClientRect();
      return { wide: d.scrollWidth <= innerWidth, slot: box('#slot').height > innerHeight * 0.3, seek: box('#seek').width >= 90, footer: Math.round(box('footer').bottom) <= innerHeight + 1, size: [innerWidth, innerHeight] }; })()`);
    console.log(name, JSON.stringify(fits));
    assert.ok(fits.wide && fits.slot && fits.seek && fits.footer, name);
    // No status bar and no navigation bar: the app has the whole screen.
    const [short, long] = size.split('x').map(Number).sort((x, y) => x - y);
    assert.ok(Math.abs(Math.min(...fits.size) - short) < 3 && Math.abs(Math.max(...fits.size) - long) < 3, `${name} fills the screen: ${fits.size} of ${short} x ${long}`);
    await page("ktv.command('panel', 'settings')");
    await until('settings', () => page("!document.getElementById('settings').hidden"));
    await wait(400);
    shot(`${name}-settings`);
    adb('shell', 'input', 'keyevent', 'BACK');
    await until('back closes them', () => page('state.panel === null'), 15000).catch(async (error) => {
      console.log(adb('shell', 'dumpsys input_method | grep -m3 -E "mInputShown|mServedView|mIsInputViewShown"'), await page("JSON.stringify([document.activeElement.id, state.panel, state.terms, state.closing, document.visibilityState, document.hasFocus()])"));
      throw error;
    });
  }
  assert.ok(await page('state.playback.time > 4'), 'the song went on through it all');

  // A television's remote control: the arrows choose, the middle presses.
  adb('shell', 'wm', 'size', '960x540');
  await wait(2500);
  const chosen = () => page("(document.activeElement.id || document.activeElement.dataset.panel || '')");
  await page('document.activeElement.blur()');
  // After touches, Android takes the first press for itself.
  await until('something is chosen', async () => { adb('shell', 'input', 'keyevent', 'DPAD_DOWN'); await wait(700); return await chosen() === 'songs'; }).catch(async (error) => {
    shot('remote');
    console.log('chosen:', await page("[document.activeElement.outerHTML.slice(0, 120), document.hasFocus(), state.panel, innerWidth, innerHeight].join(' | ')"));
    throw error;
  });
  for (let i = 0; i < 8 && await chosen() !== 'more'; i++) { adb('shell', 'input', 'keyevent', 'DPAD_RIGHT'); await wait(300); }
  assert.strictEqual(await chosen(), 'more');
  adb('shell', 'input', 'keyevent', 'DPAD_CENTER');
  await until('the rest opens', () => page("document.body.classList.contains('more') && document.querySelector('[data-panel=settings]').offsetHeight > 0"));
  shot('television');
  adb('shell', 'input', 'keyevent', 'DPAD_CENTER');
  await until('and closes', () => page("!document.body.classList.contains('more')"));

  // YouTube's page in the view over the picture. What the real one does here is only
  // told, since YouTube refuses many data centres; the rest is tried with a stand-in.
  adb('shell', 'wm', 'size', '412x915');
  await page("ktv.command('submit', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ')");
  await until('the song waits', () => page('state.queue.length > 0'));
  await page("ktv.command('next')");
  let stands = () => {};
  const youtube = await until("YouTube's page", () => connect('https://www.youtube.com/watch', (p) => stands(p)), 30000);
  await wait(12000);
  console.log('the real page:', await page('JSON.stringify([state.playback, state.notice])'), await youtube("document.title + ' | ' + window.ytInitialPlayerResponse?.playabilityStatus?.status").catch((e) => e.message));
  console.log('its sound:', await youtube("JSON.stringify([...document.querySelectorAll('video')].map((v) => [v.currentSrc.slice(0, 60), v.crossOrigin, v.readyState]))"), adb('logcat', '-d', '-s', 'KTV-stage'));
  const real = await page('state.playback');
  if (real?.time > 1 && !real.ad) assert.strictEqual(real.effects, 'on', 'the real page lets its sound be taken over');
  if (real?.effects === 'on' && !real.paused) await until('the real song goes on', () => page('state.playback.time > 2'), 60000);
  shot('youtube');
  // YouTube may change the page in the meantime: measured once it stands.
  const real0 = await until("the size of YouTube's page", () => youtube('(() => { const r = [...document.documentElement.children].find((e) => getComputedStyle(e).zIndex === "2147483647").getBoundingClientRect(); return r.width && [r.width, visualViewport.width, innerWidth, document.documentElement.scrollWidth, location.href]; })()'));
  console.log('the cover, what is seen, the page:', real0);
  assert.ok(Math.abs(real0[0] - real0[1]) <= 1, "the picture is as large as what is seen of YouTube's page");
  const html = '<!DOCTYPE html><title>Song - YouTube</title><div id="movie_player"><video autoplay></video></div><div style="width:106vw;height:1px"></div><script nonce="t">fetch("/clip.webm").then((r) => r.blob()).then((b) => { document.querySelector("video").src = URL.createObjectURL(b); })</script>';
  stands = ({ requestId, request }) => {
    if (request.url.endsWith('/ktv-processor.js')) { youtube.call('Fetch.continueRequest', { requestId }); return; }
    const { pathname } = new URL(request.url), file = { '/watch': Buffer.from(html), '/clip.webm': fs.readFileSync(clip) }[pathname];
    youtube.call('Fetch.fulfillRequest', { requestId, responseCode: file ? 200 : 404, body: (file || Buffer.alloc(0)).toString('base64'), responseHeaders: [
      { name: 'content-type', value: pathname === '/watch' ? 'text/html; charset=utf-8' : 'video/webm' },
      { name: 'content-security-policy', value: "require-trusted-types-for 'script'" }, { name: 'content-security-policy', value: "script-src 'nonce-t' 'strict-dynamic'" }, { name: 'content-security-policy', value: "script-src 'self' 'unsafe-inline' https://www.youtube.com" }] });
  };
  await youtube.call('Fetch.enable', { patterns: [{ urlPattern: 'https://www.youtube.com/*' }] });
  await youtube.call('Page.reload', {});
  await until('its sound is taken over', () => page("state.playback?.effects === 'on' && state.playback.time > 2"), 40000);
  await page("ktv.command('settings', { key: 2, vocalRemoval: 1 })");
  await wait(2000);
  const before = await page('state.playback.time');
  const from = Date.now();
  await until('it goes on with another key', async () => await page('state.playback.time') > before + 4, 40000);
  console.log('four seconds of it took', (Date.now() - from) / 1000);
  shot('youtube-stand-in');
  // The song's view covers the place that the page keeps for it, whatever the density says.
  const covers = () => youtube('(() => { const r = [...document.documentElement.children].find((e) => getComputedStyle(e).zIndex === "2147483647").getBoundingClientRect(); return [r.left, r.top, r.width - visualViewport.width, r.height - visualViewport.height, innerWidth - visualViewport.width].map(Math.round); })()');
  const places = async () => [await page("(() => { const r = document.querySelector('#slot').getBoundingClientRect(); return { slot: [r.width, r.height], seen: [visualViewport.width, visualViewport.scale, innerWidth, devicePixelRatio] }; })()"),
    await youtube('({ slot: [visualViewport.width, visualViewport.height], seen: [visualViewport.width, visualViewport.scale, innerWidth, devicePixelRatio, screen.width] })')];
  for (const [density, turned] of [[160, 0], [170, 0], [170, 1], [160, 0]]) {
    adb('shell', 'wm', 'density', String(density));
    adb('shell', 'settings', 'put', 'system', 'user_rotation', String(turned));
    await wait(3000);
    const [own, song] = await places();
    console.log(`density ${density}, turned ${turned}:`, JSON.stringify([own, song]));
    shot(`place-${density}-${turned}`);
    // Each of the two pages has its own idea of a pixel: compared on the screen.
    const pixels = (turned ? 915 : 412) / own.seen[0];
    for (const i of [0, 1]) assert.ok(Math.abs(own.slot[i] * pixels - song.slot[i] * song.seen[3]) < 5, 'the song fills its place');
    const cover = await covers();
    console.log('over the page, and how much wider the page is:', cover);
    assert.ok(cover.slice(0, 4).every((n) => Math.abs(n) <= 1), 'the picture is as large as what is seen');
  }
  const at = await page("(() => { const r = document.querySelector('#slot').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2].map((n) => Math.round(n * devicePixelRatio)); })()");
  adb('shell', 'input', 'tap', ...at.map(String));
  await wait(1500);
  assert.strictEqual(await page('state.playback.paused'), false, 'a tap on the picture does nothing');
  await page("ktv.command('toggle')");
  await until('paused', () => page('state.playback.paused'));

  // Phones reach their page; the screen itself is only for this app.
  adb('forward', 'tcp:9334', 'tcp:8686');
  assert.strictEqual((await fetch('http://127.0.0.1:9334/')).status, 200);
  console.log('address for phones:', await page('state.qr && state.qr.url'));
  const own = await page('location.port');
  adb('forward', 'tcp:9335', `tcp:${own}`);
  assert.strictEqual((await fetch('http://127.0.0.1:9335/')).status, 401);
  console.log('android smoke test passed');
  process.exit(0);
})().catch((e) => {
  console.error(e);
  try { shot('failed'); console.log(adb('logcat', '-d', '-s', 'KTV', 'KTV-page', 'KTV-stage', 'AndroidRuntime', 'DEBUG', 'libc').slice(-6000)); } catch { /* no device */ }
  process.exit(1);
});
