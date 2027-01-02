'use strict';
// End-to-end check of the web version in a real browser, with a stand-in for
// YouTube's player. Needs ffmpeg and playwright.
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { chromium } = require('playwright');

const data = fs.mkdtempSync(path.join(os.tmpdir(), 'ktv-web-'));
process.env.KTV_DATA = data;
const songs = path.join(data, 'KTV', 'Songs');
fs.mkdirSync(songs, { recursive: true });
fs.mkdirSync(path.join(data, 'state'));
fs.writeFileSync(path.join(data, 'KTV', 'marquee.txt'), '歡迎光臨\n');
fs.writeFileSync(path.join(data, 'state', 'ktv.json'), JSON.stringify({ settings: { vocalRemoval: 0, autoApplause: false } }));
execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'mandelbrot=s=320x180', '-frames:v', '1', path.join(data, 'KTV', 'warm 1.png')]);
execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'testsrc=s=640x360:r=30:d=40', '-f', 'lavfi', '-i', 'aevalsrc=0.2*sin(2*PI*1000*t)+0.2*sin(2*PI*2500*t)|0.2*sin(2*PI*1000*t)+0.2*sin(2*PI*3700*t):s=48000:d=40',
  '-c:v', 'libvpx', '-deadline', 'realtime', '-cpu-used', '8', '-c:a', 'libopus', path.join(songs, '小明 - 我的歌.webm')]);
fs.writeFileSync(path.join(songs, '小明 - 我的歌.lrc'), '[00:01.00]第一句歌詞\n[00:12.00]第二句歌詞');

const { start } = require('../src/web/server.js');
const PLAYER = `window.YT = { Player: class {
  constructor(id, o) { this.t = 0; this.rate = 1; this.data = o; window.stub = this;
    document.getElementById(id).textContent = 'PLAYER';
    setTimeout(() => { o.events.onReady(); if (o.videoId[0] === 'x') o.events.onError({ data: 150 }); }, 50); }
  playVideo() { if (this.on) return; this.on = Date.now(); this.data.events.onStateChange({ data: 1 }); }
  pauseVideo() { this.t = this.getCurrentTime(); this.on = 0; this.data.events.onStateChange({ data: 2 }); }
  getCurrentTime() { return this.t + (this.on ? (Date.now() - this.on) / 1000 : 0); }
  getDuration() { return 60; } seekTo(t) { this.t = t; if (this.on) this.on = Date.now(); if (t > 59) { this.data.events.onStateChange({ data: 0 }); } }
  setPlaybackRate() {} getVideoData() { return { title: '影片的歌' }; }
} }; onYouTubeIframeAPIReady();`;

(async () => {
  const { main, port } = await start({ port: Number(process.env.PORT || 18080) });
  const state = () => main.state();
  let page;
  const shot = async (name) => { if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, name) }); };
  const until = async (what, fn, ms = 15000) => {
    for (const end = Date.now() + ms; Date.now() < end; await new Promise((r) => setTimeout(r, 50))) if (await fn()) return;
    await shot('web-failed.png');
    throw new Error(`timed out: ${what} ${JSON.stringify([state().playlist, state().playback, state().results?.songs.length])}`);
  };
  const url = `http://localhost:${port}`;
  assert.strictEqual((await fetch(`${url}/src/main/main.js`)).status, 404);
  assert.strictEqual((await fetch(`${url}/songs/..%2F..%2Fstate%2Fktv.json`)).status, 404);
  assert.strictEqual((await fetch(url, { headers: { origin: 'https://evil.example' } })).status, 403);

  const browser = await chromium.launch({ args: ['--autoplay-policy=document-user-activation-required'] });
  const context = await browser.newContext({ locale: 'zh-TW', viewport: { width: 1360, height: 860 } });
  await context.route('https://www.youtube.com/iframe_api', (r) => r.fulfill({ contentType: 'text/javascript', body: PLAYER }));
  await context.route('https://i.ytimg.com/**', (r) => r.fulfill({ status: 404 }));
  page = await context.newPage();
  const problems = [];
  process.on('exit', (code) => { if (code) console.log(problems); });
  page.on('pageerror', (e) => problems.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/404|ERR_/.test(m.text())) problems.push(m.text()); });
  await page.goto(url);
  await page.click('#webStart button');
  await page.evaluate(() => document.querySelector('#terms .terms').scrollTo(0, 1e6));
  await page.click('#agree');
  await until('title', async () => (await page.title()) === '歌神上聲');
  await until('warm-up picture', () => page.evaluate(() => document.querySelector('#warm img')?.naturalWidth === 320));
  await until('QR code', () => page.isVisible('#scan img'));
  await page.waitForTimeout(2800);
  await shot('web-idle.png');

  // A file of one's own: sound through the processor, picture held back, lyrics.
  await page.fill('#query', '我的歌');
  await page.click('#find button');
  await until('own song found', () => state().results?.songs.some((s) => s.file));
  await page.click('#results button');
  await until('own song playing', () => state().playback.effects === 'on' && state().playback.time > 2, 20000);
  if (!process.env.KTV_NO_AI) {
    await page.click('#vocal [data-value="1"]');
    await until('AI separation in use', () => state().playback.ai, 25000);
  }
  await shot('web-own.png');
  await page.click('#toggle');
  await until('paused', () => state().playback.paused);
  const at = state().playback.time;
  await page.click('#toggle');
  await until('going on', () => state().playback.time > at + 0.5);

  // On small screens every button can be read, with the rest under "More" and without.
  const wide = page.viewportSize();
  assert.strictEqual(state().panel, 'songs', 'a panel to leave');
  for (const size of [{ width: 412, height: 915 }, { width: 853, height: 394 }, { width: 960, height: 540 }]) {
    await page.setViewportSize(size);
    for (const open of [true, false]) {
      await page.click('#more');
      await until('no panel in the way', () => state().panel === null);
      await page.waitForTimeout(150);
      const pale = await page.evaluate(() => {
        const light = (c) => { const [r, g, b] = c.match(/[\d.]+/g).map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
        const behind = (el) => { for (let at = el; at; at = at.parentElement) { const c = getComputedStyle(at).backgroundColor; if (!/, 0\)|transparent/.test(c)) return c; } return 'rgb(0, 0, 0)'; };
        return [...document.querySelectorAll('footer button')].filter((b) => b.offsetParent && !b.disabled && b.id !== 'scan').filter((b) => {
          const [a, c] = [light(getComputedStyle(b).color), light(behind(b))].sort((x, y) => y - x);
          return (a + 0.05) / (c + 0.05) < 4.5;
        }).map((b) => b.textContent);
      });
      assert.deepStrictEqual(pale, [], `${size.width} x ${size.height}, more ${open}`);
      assert.strictEqual(await page.evaluate(() => document.querySelector('[data-panel=settings]').offsetHeight > 0), open);
    }
  }
  await page.setViewportSize(wide);

  // A YouTube video: played by YouTube's own player, with the lyrics on top.
  await page.fill('#query', 'https://youtu.be/dQw4w9WgXcQ');
  await page.click('#find button');
  await until('queued', () => state().playlist.queue.length === 1);
  await page.click('[data-do=next]');
  await until('video playing', () => state().playlist.current?.id === 'dQw4w9WgXcQ' && state().playback.time > 1);
  assert.strictEqual(state().playlist.current.title, '影片的歌');
  await page.evaluate(() => ktv.command('lyrics', { text: '[00:00.50]影片歌詞第一句\n[00:09.00]影片歌詞第二句' }));
  await page.waitForTimeout(1200);
  await shot('web-youtube.png');
  await page.evaluate(() => ktv.command('seek', 59.5));
  await until('next after the end', () => !state().playlist.current);
  await page.evaluate(() => ktv.command('submit', 'https://youtu.be/xxxxxxxxxxx'));
  await until('told when a video refuses', async () => (await page.textContent('#status')).length > 3);

  // Phones and the game work the same.
  const phone = (p, body) => fetch(`${state().qr.url}/api/${p}`, { method: body ? 'POST' : 'GET', headers: { 'x-ktv': '1', 'x-pin': state().qr.pin }, body: body && JSON.stringify(body) });
  assert.strictEqual((await phone('add', { file: '小明 - 我的歌.webm', title: '我的歌', by: '小華' })).status, 200);
  await page.click('#gameToggle');
  await until('game', () => state().game);
  await page.click('.g-group button:has-text("猜音符")');
  await page.click('#gameStart');
  await until('notes', async () => (await (await phone('game', { player: 'p', name: '小華' })).json()).phase === 'listening');
  await page.waitForTimeout(300);
  await shot('web-game.png');
  await page.click('#gameToggle');

  // A second page takes over.
  // A phone wears its own colours, keeps them, and can follow the computer again.
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, ignoreHTTPSErrors: true, locale: 'zh-TW' }), hand = await mobile.newPage();
  const worn = () => hand.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());
  await hand.goto(`${state().qr.url}/#${state().qr.pin}${encodeURIComponent('小美')}|${encodeURIComponent('#5b3fd6,#f6f3ff')}`);
  await until('colours carried over', async () => (await worn()) === '#f6f3ff');
  await hand.click('#colorsOpen');
  if (process.env.SHOTS) await hand.screenshot({ path: path.join(process.env.SHOTS, 'phone-light.png') });
  await hand.click('#colors .preset:nth-of-type(5)');
  const chosen = await worn();
  await hand.reload();
  await until('colours kept', async () => (await worn()) === chosen && chosen !== '#f6f3ff');
  await hand.click('#colorsOpen');
  if (process.env.SHOTS) await hand.screenshot({ path: path.join(process.env.SHOTS, 'phone-colors.png') });
  await hand.fill('#colors input >> nth=1', '#101820');
  assert.strictEqual(await worn(), '#101820');
  await hand.click('#colors .shared');
  assert.strictEqual(await worn(), state().settings.background);
  await hand.setViewportSize({ width: 320, height: 600 });
  assert.ok(await hand.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'fits a small phone');
  if (process.env.SHOTS) await hand.screenshot({ path: path.join(process.env.SHOTS, 'phone-small.png') });
  await mobile.close();
  const second = await context.newPage();
  await second.goto(url);
  await until('taken over', () => page.isVisible('#webStart'));
  await until('second page', async () => (await second.title()) === '歌神上聲');
  assert.deepStrictEqual(problems, []);
  console.log('web smoke test passed');
  await browser.close();
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
