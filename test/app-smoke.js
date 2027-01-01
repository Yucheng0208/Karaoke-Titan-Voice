'use strict';
// End-to-end check: runs the real app against a stand-in for youtube.com and
// measures the sound that actually leaves the stage view. Needs ffmpeg.
//   KTV_NO_AI=1  checks sound, queue, pitch and phone requests with plain tones
//   KTV_GAME=1   with it, checks the guessing games instead
//   otherwise    checks that the AI separation takes over; SONG=<file> uses real music
const { app, screen, session, BrowserWindow } = require('electron');
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ktv-smoke-'));
app.setPath('userData', tmp);
app.setPath('videos', tmp);
fs.mkdirSync(path.join(tmp, 'KTV'));
fs.writeFileSync(path.join(tmp, 'KTV', 'marquee.txt'), '\uFEFF歡迎光臨\r\n\r\n今晚盡情唱\n');
process.env.KTV_TEST_UPDATE = '1';
const installer = Buffer.from('new version');
const ktv = require('../src/main/main.js');
const clip = path.join(tmp, 'clip.webm');
// Centre 1000 Hz = vocal, left 2500 Hz and right 3700 Hz = band.
const sound = process.env.SONG ? ['-t', '26', '-i', process.env.SONG] : ['-f', 'lavfi', '-i',
  'aevalsrc=0.2*sin(2*PI*1000*t)+0.2*sin(2*PI*2500*t)|0.2*sin(2*PI*1000*t)+0.2*sin(2*PI*3700*t):s=48000:d=40'];
execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'testsrc=s=640x360:r=30:d=40', ...sound,
  '-map', '0:v', '-map', '1:a', '-shortest', '-c:v', 'libvpx', '-deadline', 'realtime', '-cpu-used', '8', '-c:a', 'libopus', '-b:a', '192k', clip]);
// The "singer" holds 500 Hz: an octave below the clip's vocal.
const voice = path.join(tmp, 'voice.wav');
execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'aevalsrc=0.3*sin(2*PI*500*t):s=48000:d=20', voice]);
app.commandLine.appendSwitch('use-fake-device-for-media-stream');
app.commandLine.appendSwitch('use-file-for-fake-audio-capture', voice);
// A queue left over from last time must be startable. The notice was accepted then, and still shows at every start.
require('../src/about.js');
const KTV_TERMS = globalThis.about.version;
fs.writeFileSync(path.join(tmp, 'ktv.json'), JSON.stringify({
  queue: [{ id: 'aaaaaaaaaaa', title: 'Saved', channel: 'Someone' }], settings: { vocalRemoval: 0, language: 'zh-TW', lyricsLayout: 'center', terms: KTV_TERMS, ...(process.env.KTV_GAME && { termsQuiet: KTV_TERMS, autoUpdate: false, opening: false }) }, // the layout as an old version left it
}));

const watch = (url) => `<title>Song ${url.searchParams.get('v')} - YouTube</title>
  <div id="movie_player"><video autoplay style="width:320px;height:180px"></video><button style="position:fixed;bottom:0">YT-CONTROL</button></div>
  <div class="ytp-caption-window-container"></div>
  <script nonce="t">const p = document.getElementById('movie_player'); p.asked = [];
  p.getPlayerResponse = () => ({ captions: { playerCaptionsTracklistRenderer: { captionTracks: [{ languageCode: 'ko', name: { simpleText: '한국어' } }, { languageCode: 'zh-TW', name: { simpleText: '中文' }, kind: 'asr' }] } } });
  p.setPlaybackQualityRange = (from) => { p.quality = from; };
  p.loadModule = () => {}; p.unloadModule = () => { p.asked.push(null); document.querySelector('.ytp-caption-window-container').replaceChildren(); };
  p.setOption = (_m, _o, track) => { if (!track.languageCode) return; p.asked.push(track); const line = document.createElement('span'); line.className = 'caption-visual-line'; line.textContent = track.languageCode === 'zh-TW' ? '我们听见简体' : 'YouTube ' + track.languageCode; document.querySelector('.ytp-caption-window-container').replaceChildren(line); };
  if (location.search.includes('eeeeeeeeeee')) document.querySelector('video').src = 'https://media.youtube.com/clip.webm'; // cannot go through the karaoke sound
  else fetch('/clip.webm').then(r=>r.blob()).then(b=>{document.querySelector('video').src=URL.createObjectURL(b)})</script>`;
const video = (videoId, title, badge) => ({ videoRenderer: { videoId, title: { runs: [{ text: title }] }, ownerText: { runs: [{ text: '頻道' }] }, lengthText: { simpleText: '4:00' }, ...(badge ? { ownerBadges: [{ x: 'BADGE_STYLE_TYPE_VERIFIED_ARTIST' }] } : {}) } });
const results = `<script>var ytInitialData = ${JSON.stringify([video('ddddddddddd', '測試歌 翻唱'), video('ccccccccccc', '測試歌 Official Music Video', true)])};</script>`;

// Electron would wait for somebody to close its error window.
process.on('uncaughtException', (error) => { console.error(error); process.exit(1); });

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(what, fn, ms = 15000) {
  for (const end = Date.now() + ms; Date.now() < end; await wait(50)) if (await fn()) return;
  throw new Error(`timed out: ${what}`);
}

app.whenReady().then(async () => {
  session.fromPartition('persist:youtube').protocol.handle('https', (req) => {
    const url = new URL(req.url);
    if (url.pathname === '/clip.webm') return new Response(fs.readFileSync(clip), { headers: { 'content-type': 'video/webm' } });
    if (url.hostname === 'music.example') return new Response(`<body style="margin:0"><video src="/clip.webm" style="width:400px"></video>
      <button id="begin" style="position:fixed;left:0;top:0;width:100px;height:60px" onclick="document.querySelector('video').play()">play</button>
      <button id="ad" style="position:fixed;left:200px;top:250px;width:300px;height:100px" onclick="window.ads = (window.ads || 0) + 1">AD</button></body>`, { headers: { 'content-type': 'text/html' } });
    if (url.pathname === '/oembed') return Response.json({ title: 'Looked up' });
    // As over a slow network: the page's first part comes well before the rest.
    const page = url.pathname !== '/watch' ? results : new ReadableStream({ async start(c) {
      const send = (text) => c.enqueue(new TextEncoder().encode(text));
      send(`<!DOCTYPE html><html><body><a href="/watch?v=zzzzzzzzzzz" style="position:fixed;inset:0">YT-LINK</a>
        <script nonce="t">window.reached = []; window.keys = 0; setTimeout(() => { window.early = document.elementFromPoint(20, innerHeight - 8).tagName; }, 400);
        addEventListener('click', (e) => reached.push(e.target.id || e.target.tagName)); addEventListener('keydown', () => keys++);</script>${' '.repeat(2000)}`);
      await wait(800);
      send(watch(url));
      c.close();
    } });
    return new Response(page, { headers: {
      'content-type': 'text/html; charset=utf-8',
      'content-security-policy': "script-src 'nonce-t'; worker-src 'self'; connect-src 'self'; require-trusted-types-for 'script'",
    } });
  });
  let lyricLookups = 0;
  session.defaultSession.protocol.handle('https', (req) => {
    if (new URL(req.url).hostname === 'api.github.com') {
      const name = 'KTV-99.0.0-linux-amd64.deb', digest = `sha256:${require('node:crypto').createHash('sha256').update(installer).digest('hex')}`;
      return Response.json({ tag_name: 'v99.0.0', assets: [{ name, size: installer.length, digest, browser_download_url: `https://github.com/${name}` }] });
    }
    if (new URL(req.url).hostname === 'github.com') return new Response(installer);
    if (new URL(req.url).hostname === 'open.spotify.com') {
      const trackList = ['測試歌', '測試歌 (Live)', '別的歌'].map((title) => ({ title, subtitle: '頻道', duration: 240000 }));
      return new Response(`<script id="__NEXT_DATA__" type="application/json">${JSON.stringify({ entity: { name: '派對歌單', trackList } })}</script>`);
    }
    if (new URL(req.url).hostname !== 'lrclib.net') return new Response(null, { status: 404 });
    lyricLookups++;
    return Response.json([
      { trackName: 'Another one', artistName: 'Someone', duration: 40, syncedLyrics: '[00:01.00]別首歌\n[00:09.00]不該出現' },
      { trackName: 'Song', artistName: 'Someone', duration: 41, syncedLyrics: '[00:01.00]男：第一句歌詞\n[00:09.00]女：第二句歌詞比較長一點\n[00:20.00]合：第三句歌詞' },
      { trackName: 'Song', artistName: 'Someone', duration: 41, syncedLyrics: '[00:01.00]the first line\n[00:09.00]and then the second' },
    ]);
  });
  await until('window', () => ktv.views().win && !ktv.views().win.webContents.isLoading());
  const { win } = ktv.views();
  let { stage } = ktv.views();
  for (const wc of [win.webContents, stage.webContents]) wc.on('console-message', (e) => { if (e.level === 'error') console.log('page:', e.message); });
  const ui = async (code) => {
    const r = await win.webContents.executeJavaScript(`(async()=>{try{return{ok:await (()=>{${/^[[(\w]/.test(code) && !code.includes(';') ? 'return ' + code : code}})()}}catch(e){return{error:String(e)}}})()`, true);
    if (r.error) throw new Error(`${r.error} in: ${code}`);
    return r.ok;
  };
  const click = (sel) => ui(`document.querySelector(${JSON.stringify(sel)}).click()`);
  const submit = (text) => ui(`document.getElementById('query').value=${JSON.stringify(text)};document.getElementById('find').requestSubmit()`);
  const shot = async (name) => {
    if (process.env.SHOTS) execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'x11grab', '-i', process.env.DISPLAY, '-frames:v', '1', path.join(process.env.SHOTS, name)]);
  };
  const { state } = ktv;
  win.setPosition(0, 0);

  await wait(900);
  await shot('splash.png');
  await wait(2200);
  assert.strictEqual(win.getTitle(), '歌神上聲');
  assert.strictEqual(state().settings.lyricsLayout, 'sides');
  await until('QR code', () => state().qr);
  await until('splash gone', () => ui("document.getElementById('splash') === null"));
  if (process.env.KTV_GAME) assert.ok(await ui("(welcome.state === 'over' && !cheer.sounds.welcome)"), 'no opening when switched off');
  if (process.env.KTV_GAME) assert.ok(await ui("document.getElementById('terms').hidden && !document.querySelector('main').inert"), 'no notice after the shortcut at the last start');
  else {
    // Before the terms are accepted nothing plays, not even from a phone.
    assert.ok(await ui("document.querySelector('main').inert && !document.getElementById('terms').hidden"), 'terms are shown');
    await shot('terms.png');
    await until('music while the notice waits', () => ui("(welcome.state === 'playing' && !welcome.el.paused && welcome.el.currentTime > 1)"));
    await ui("ktv.command('toggle')");
    const refused = await fetch(`${state().qr.url}/api/add`, { method: 'POST', headers: { 'x-ktv': '1', 'x-pin': state().qr.pin }, body: JSON.stringify({ id: 'bbbbbbbbbbb', title: 'x' }) });
    assert.ok(!refused.ok, 'phones wait too');
    await wait(300);
    assert.deepStrictEqual([state().playlist.current, state().playlist.queue.length], [null, 1]);
    // The button works once the notice was read to its end.
    assert.ok(await ui("document.getElementById('agree').disabled"), 'not before reading');
    await click('#agree');
    await wait(200);
    assert.ok(await ui("(document.getElementById('terms').hidden === false)"), 'still asked');
    await ui("document.querySelector('#terms .terms').scrollTo(0, 1e6)");
    await until('may agree', () => ui("(document.getElementById('agree').disabled === false)"));
    await shot('terms-read.png');
    await click('#agree');
    // The festival of the day, on whatever day this runs.
    const day = new Date().toDateString();
    if (new Date().getMonth() === 0 && new Date().getDate() === 1) await until(`wishes on ${day}`, () => ui("(document.getElementById('wish').textContent.includes(String(new Date().getFullYear())))"));
    await ui('settings({ festivals: false })');
    await until('none when switched off', () => ui("(document.getElementById('wish').hidden)"));
    await until('the music makes room', () => ui("(welcome.state === 'over' && welcome.el.paused)"), 4000);
  await until('terms accepted', () => ui("document.getElementById('terms').hidden && !document.querySelector('main').inert"));
    // They can be read again at any time, without accepting them anew.
    const hit = (modifiers, keyCode) => { win.webContents.sendInputEvent({ type: 'keyDown', keyCode, modifiers }); win.webContents.sendInputEvent({ type: 'keyUp', keyCode, modifiers }); };
    await click('[data-do=terms]');
    await until('terms to read', () => ui("(document.getElementById('terms').hidden === false && document.getElementById('agree').hidden && document.getElementById('termsClose').hidden === false)"));
    await shot('terms-again.png');
    hit([], 'Escape');
    await until('terms closed', () => state().terms === null);
    // Without the notice at the next starts, and with it again.
    await click('[data-do=terms]');
    await until('reading', () => ui("(document.getElementById('terms').hidden === false)"));
    hit(['control'], 'Escape');
    await until('quiet', () => state().terms === null && state().settings.termsQuiet === state().settings.terms);
    await click('[data-do=terms]');
    await until('reading', () => ui("(document.getElementById('terms').hidden === false)"));
    hit(['control', 'shift'], 'D');
    await until('asked again', () => state().terms === null && state().settings.termsQuiet === 0);
  }
  await shot('idle.png');
  assert.strictEqual(state().playlist.current, null);
  const running = () => ui("document.getElementById('marquee').textContent");
  const lines = new Set(); // they take turns
  if (!process.env.KTV_GAME) await until('both lines', async () => lines.add(await running()).has('歡迎光臨') && lines.has('今晚盡情唱'), 30000);
  if (process.env.KTV_NO_AI) {
    // Files dropped into the folder show up by themselves.
    execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'mandelbrot=s=640x360', '-frames:v', '1', path.join(tmp, 'KTV', 'warm.png')]);
    await until('warm-up picture', () => ui("document.querySelector('#warm img')?.naturalWidth === 640"), 6000);
    await shot('warm.png');
  }

  const phone = (p, body) => fetch(`${state().qr.url}/api/${p}`, { method: body ? 'POST' : 'GET', headers: { 'x-ktv': '1', 'x-pin': state().qr.pin }, body: body && JSON.stringify(body) });

  if (process.env.KTV_GAME) {
    const songs = path.join(tmp, 'KTV', 'Songs');
    await click('#toggle');
    await until('a song playing', () => state().playback.time > 0.5);
    // By hand: offered, then fetched, but not installed in the middle of a song.
    assert.strictEqual(state().update.phase, 'idle', 'not looked for when switched off');
    await ui("ktv.command('checkUpdate')");
    await until('update offered', () => state().update.phase === 'available');
    await click('#update');
    await until('update downloaded', () => state().update.phase === 'ready');
    // The guessing games: a mode of its own, played here and on phones.
    for (const [i, name] of ['紅', '橙', '黃', '綠', '藍'].entries()) {
      execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', `sine=frequency=${300 + i * 90}:duration=60`, path.join(songs, `歌手${i} - ${name}.wav`)]);
      fs.writeFileSync(path.join(songs, `歌手${i} - ${name}.lrc`), Array.from({ length: 12 }, (_, k) => `[00:${String(k * 4 + 10)}.00]歌詞第${k}行`).join('\n'));
    }
    await click('#gameToggle');
    await until('game mode', () => state().game && !state().playlist.current && !stage.getVisible());
    assert.strictEqual(state().playlist.queue.length, 1, 'the song waits in the queue');
    await wait(400);
    await shot('game-setup.png');
    const guest = async (act) => (await phone('game', { player: 'p1', name: '小明', act })).json();
    assert.strictEqual((await (await phone('state')).json()).game, true);
    assert.strictEqual((await guest()).phase, 'setup');
    const press = (text) => ui(`[...document.querySelectorAll('#gamePage button')].find((b) => b.textContent.trim() === ${JSON.stringify(text)}).click()`);
    await press('我的歌曲');
    await click('#gameStart');
    await until('question heard', async () => (await guest()).phase === 'listening', 25000);
    const asked = await guest();
    assert.strictEqual(asked.options.length, 5);
    assert.match(asked.hint, /歌詞第/);
    assert.ok(!('answer' in asked));
    assert.ok(await ui("getComputedStyle(document.querySelector('.g-hint')).display !== 'none'"));
    await guest({ name: 'help', value: 'three' });
    assert.strictEqual((await guest()).me.off.length, 2);
    await press('隨機填字');
    await wait(300);
    await shot('game.png');
    await click('.g-options button');
    await guest({ name: 'answer', value: state().game.question.answer });
    await until('reveal', async () => (await guest()).phase === 'reveal', 3000);
    assert.ok((await guest()).ranking[0].score >= 500);
    await wait(300);
    await shot('game-reveal.png');
    await until('next question', () => state().game.round === 2 && state().game.phase === 'listening', 30000);
    await click('#gameToggle');
    await until('back to singing', () => !state().game);
    await click('#gameToggle');
    await until('game again', () => state().game);
    // From the lyrics, with a number of questions of one's own.
    await press('看歌詞猜歌');
    await press('我的歌曲');
    await ui("Object.assign(document.getElementById('gameRounds'), { value: 3 }).dispatchEvent(new Event('input', { bubbles: true }))");
    await shot('game-lyrics-setup.png');
    await click('#gameStart');
    await until('lyrics question heard', async () => (await guest()).phase === 'listening', 25000);
    const lines = await guest();
    assert.deepStrictEqual([lines.kind, lines.rounds], ['lyrics', 3]);
    assert.strictEqual(Number(lines.after.match(/\d+/)[0]) - Number(lines.hint.match(/\d+/)[0]), 2, 'the line in between is what plays');
    await wait(300);
    await shot('game-lyrics.png');
    await click('#gameToggle');
    await until('left', () => !state().game);
    await click('#gameToggle');
    await until('game once more', () => state().game);
    await press('猜音符');
    await click('#gameStart');
    await until('notes', async () => (await guest()).phase === 'listening', 5000);
    await until('sound', () => ui("(synth.state === 'running')"), 2000);
    await shot('game-note.png');
    await click('#gameToggle');
    console.log('game smoke test passed');
    return app.exit(0);
  }

  if (!process.env.KTV_NO_AI) {
    await until('model loaded', () => state().aiReady, 30000);
    await ui('settings({vocalRemoval:1})');
    await click('#toggle');
    await until('AI separation in use', () => state().playback.ai, 20000);
    console.log(`AI took over ${state().playback.time.toFixed(1)} s into the song`);
    if (process.env.SHOTS) {
      await click('#mic');
      for (let i = 0; i < 12; i++) { await wait(1200); await shot(`ai${String(i).padStart(2, '0')}.png`); }
    }
    let basic = 0;
    for (let i = 0; i < 20; i++) { await wait(200); if (!state().playback.ai && state().playback.effects === 'on') basic++; }
    assert.ok(basic <= 2, `fell back to basic removal ${basic} of 20 times`);
    console.log('AI smoke test passed');
    return app.exit(0);
  }

  let sent = null; // what the song's page was told last
  const send = stage.webContents.send.bind(stage.webContents);
  stage.webContents.send = (channel, name, value) => { if (name === 'settings') sent = value; send(channel, name, value); };
  await click('#toggle');
  await wait(1500);
  await shot('preparing.png');
  for (let i = 0; i < 4; i++) { await wait(900); await shot(`preparing-${i}.png`); }
  assert.strictEqual(sent.text.comingUp, '即將播放');
  assert.ok(sent.text.title);
  execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'smptebars=s=640x360:d=2', '-c:v', 'libvpx', path.join(tmp, 'KTV', 'Ads', '廣告 1.webm')]);
  await until('ad found', () => state().folder.ads.length === 1, 4000);
  await wait(500);
  await shot('ad.png');
  await until('song playing with effects', () => state().playback.effects === 'on' && state().playback.time > 0.5);
  assert.strictEqual(state().playlist.current.title, 'Song aaaaaaaaaaa');
  assert.ok(lyricLookups > 0 && lyricLookups < 7, String(lyricLookups));
  const { x, y, width, height } = stage.getBounds();
  const hit = await stage.webContents.executeJavaScript(`document.elementFromPoint(20, innerHeight - 8).tagName`);
  assert.strictEqual(hit, 'DIV', 'the page controls are covered');
  const inPage = (code) => stage.webContents.executeJavaScript(code);
  assert.strictEqual(await inPage('early'), 'DIV', 'covered while the page is still loading');
  const press = (px, py) => { for (const type of ['mouseMove', 'mouseDown', 'mouseUp']) stage.webContents.sendInputEvent({ type, x: px, y: py, button: 'left', clickCount: 1 }); };
  press(300, 200);
  // The same with a finger.
  const fingers = stage.webContents.debugger;
  const touch = async (px, py) => {
    if (!fingers.isAttached()) fingers.attach();
    await fingers.sendCommand('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: px, y: py }] });
    await fingers.sendCommand('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  await touch(300, 200);
  await touch(20, height - 8);
  stage.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'f' });
  await wait(300);
  assert.deepStrictEqual(await inPage('[reached.filter((r) => r !== "DIV"), keys]'), [[], 0], 'neither clicks nor keys reach YouTube');
  assert.ok(await stage.webContents.executeJavaScript('innerWidth === document.documentElement.clientWidth && innerHeight === document.documentElement.clientHeight'), 'no scroll bar beside the picture');
  assert.ok(width > 600 && height > 300, `${x},${y} ${width}x${height}`);

  await until('fill', () => state().playback.time > 2.2);
  await shot('fill.png');
  await ui("settings({ quality: '4320' })");
  await until('8K asked for', () => stage.webContents.executeJavaScript("document.getElementById('movie_player').quality === 'highres'"));
  await ui("settings({ lyricsLayout: 'sides', textSize: 1.3, quality: '480' })");
  await click('[data-panel=effects]');
  assert.strictEqual((await fetch(`${state().qr.url}/api/say`, { method: 'POST', headers: { 'x-ktv': '1', 'x-pin': state().qr.pin }, body: JSON.stringify({ by: '小明', text: '生日快樂，天天開心' }) })).status, 200);
  await wait(2500);
  assert.strictEqual(await ui("document.querySelectorAll('#fx [data-of]:not([hidden])').length"), 9); // one kind at a time
  await click('#fx [data-tab=show]');
  await click('#fx [data-fx=fireworks]');
  await until('effect sound', () => ui('cheer.sounds.fireworks?.currentTime > 0.2'), 3000);
  await wait(700);
  await shot('effects.png');

  // The marquee in colours of its own, and see-through over the song; then everything as it was.
  const slotTop = () => ui("document.getElementById('slot').getBoundingClientRect().top");
  const above = await slotTop();
  await ui("ktv.command('settings', { accent: '#8ee35c', marqueeColor: '#102030', marqueeInk: '#ffee00', marqueeClear: 0.6 })");
  await until('floating', () => ui("document.getElementById('marquee').classList.contains('float')"));
  assert.ok(await slotTop() < above, 'the picture takes its place');
  assert.match(await ui("getComputedStyle(document.getElementById('marquee')).backgroundColor"), /rgba\(16, 32, 48, 0\.4\)/);
  await wait(3500);
  await shot('marquee-clear.png');
  await click('#colorsReset');
  await until('colours reset', async () => (await ui("document.getElementById('marquee').classList.contains('float') === false || null")) && state().settings.accent === '#ff4fd0' && state().settings.marqueeColor === '');

  // The wheel of fortune: the song waits meanwhile, and goes on afterwards.
  const typed = (id, value) => ui(`Object.assign(document.getElementById('${id}'), { value: ${JSON.stringify(value)} }).dispatchEvent(new Event('input', { bubbles: true }))`);
  const wheelButton = (text) => ui(`[...document.querySelectorAll('#wheel button')].find((b) => b.textContent.trim() === ${JSON.stringify(text)}).click()`);
  await click('#wheelOpen');
  await until('the wheel', () => ui("document.querySelector('#wheelGo') !== null"));
  await until('song paused', () => state().playback.paused && !stage.getVisible());
  await wait(300);
  await shot('wheel.png');
  await wheelButton('名字');
  await typed('wheelNames', '小明\n小華, 小美\n阿德');
  assert.match(await ui("document.getElementById('wheelNote').textContent"), /4/);
  await click('#wheelGo');
  await until('someone chosen', () => ui("document.querySelector('#wheelGod b')?.textContent"), 8000);
  const god = await ui("document.querySelector('#wheelGod b').textContent");
  assert.ok(['小明', '小華', '小美', '阿德'].includes(god), god);
  await wait(1500);
  await shot('wheel-god.png');
  assert.match(await ui("document.getElementById('wheelNote').textContent"), /3/, 'who was drawn rests');
  await wheelButton('決定順序');
  await click('#wheelGo');
  await until('an order', () => ui("(document.querySelectorAll('#wheelDrawn li').length === 4 && document.getElementById('wheelGo').disabled === false)"), 14000);
  assert.deepStrictEqual((await ui("[...document.querySelectorAll('#wheelDrawn li')].map((l) => l.textContent)")).sort(), ['小明', '小華', '小美', '阿德'].sort());
  await wait(500);
  await shot('wheel-order.png');
  await click('#wheelClose');
  await until('song goes on', () => !state().wheel && !state().playback.paused && stage.getVisible());
  await ui("ktv.command('panel','lyrics')");
  await click('#parts button');
  await until('singer changed', async () => /^\[00:01\.00\]女：/.test(await ui("(document.getElementById('lyricsText').value)")), 3000);
  await ui("settings({ textSize: 1 })");
  // Another version, a YouTube track, and everything off.
  const asked = () => stage.webContents.executeJavaScript("document.getElementById('movie_player').asked.at(-1)");
  const choose = (id, value) => ui(`{ const el = document.getElementById('${id}'); el.value = '${value}'; el.dispatchEvent(new Event('change')); } 0`);
  const text = () => ui("(state.lyrics.text)");
  assert.deepStrictEqual(await ui("([...document.getElementById('lyricsLanguage').options].map((o) => o.value))"), ['auto', 'zh-TW', 'zh-CN', 'latin']);
  await choose('lyricsLanguage', 'latin');
  await until('pasted words stay', async () => /女：第一句/.test(await text()), 2000);
  await choose('lyricsVersion', 'auto');
  await until('romanized version', async () => /first line/.test(await text()), 2000);
  await choose('lyricsLanguage', 'zh-CN');
  await until('the other script', async () => /第一句歌词/.test(await text()), 2000);
  await wait(300);
  await shot('versions.png');
  await choose('lyricsVersion', 'tko');
  await until('YouTube captions', async () => (await asked())?.languageCode === 'ko', 2000);
  await wait(5500);
  await shot('captions.png');
  await click('[data-do=captions]');
  await until('captions off', async () => (await asked()) === null && await ui("(document.querySelector('[data-do=captions]').getAttribute('aria-pressed') === 'false')"), 2000);
  await wait(500);
  await shot('captions-off.png');
  await click('[data-do=captions]');
  await choose('lyricsLanguage', 'auto');
  await until('lyrics again', async () => /第一句歌詞/.test(await text()), 2000);
  // YouTube's captions come in the script that is read here too.
  const changed = [], forward = stage.webContents.send;
  stage.webContents.send = (...a) => { if (a[1] === 'caption') changed.push(a[2].shown); return forward.apply(stage.webContents, a); };
  await ui("ktv.command('seek', 3)");
  await choose('lyricsVersion', 'tzh-TW.guessed');
  await until('captions in traditional characters', () => changed.includes('我們聽見簡體'), 4000);
  await wait(5500);
  await shot('caption-tw.png');
  delete stage.webContents.send;
  await choose('lyricsVersion', 'auto');
  await until('lyrics once more', async () => /第一句歌詞/.test(await text()), 2000);
  await ui("ktv.command('panel','lyrics')");
  await click('#mic');
  await until('microphone', () => ui("mic.live?.ctx.state === 'running'"));
  assert.ok(await ui("document.getElementById('pitch').hidden && !document.getElementById('pitchToggle').hidden"), 'the pitch display waits to be asked');
  await click('#pitchToggle');
  await until('note shown', async () => /^B4/.test(await ui("document.getElementById('note').textContent")));
  assert.match(await ui("document.getElementById('verdict').textContent"), /準/);
  // Without the AI nobody hears the original's notes, so these are made up: a B
  // that the "singer" holds, two octaves up.
  await ui("pitchLane.hearAhead(Array.from({ length: 100 }, (_, i) => ({ in: i * 0.05, note: 95 })))");
  await until('a good score', async () => Number(await ui("document.getElementById('score').textContent")) >= 95, 6000);
  await shot('playing.png');
  await click('#pitchToggle');
  await until('pitch display closed', () => ui("document.getElementById('pitch').hidden"), 2000);
  await click('#pitchToggle');
  await click('#mic');

  // The metronome sounds only when asked to, and follows taps.
  assert.ok(await ui("(!metronome.ctx)"));
  await click('#metronome');
  await until('metronome', () => ui("(metronome.ctx?.state === 'running' && metronome.next > metronome.ctx.currentTime)"));
  await ui("ktv.command('panel','sound')");
  for (let i = 0; i < 4; i++) { await ui("document.getElementById('tap').dispatchEvent(new Event('pointerdown'))"); await wait(500); }
  await until('tapped speed', () => Math.abs(state().settings.metronomeBpm - 116) <= 8, 2000);
  await ui("document.getElementById('tap').scrollIntoView()");
  await shot('metronome.png');
  await click('#metronome');
  await until('metronome off', () => ui("(!metronome.ctx)"));

  // A new version was fetched by itself, but is not installed unasked.
  await until('update downloaded', async () => /安裝 99.0.0/.test(await ui("document.getElementById('update').textContent")));
  assert.ok(await ui("document.querySelector('[data-set=autoUpdate]').checked"), 'on without being chosen');
  await ui("ktv.command('panel','settings')");
  await wait(200);
  await ui("document.getElementById('version').scrollIntoView()");
  await shot('update.png');
  await ui("ktv.command('panel','lyrics')");

  // A phone as the microphone: same page over https, then a direct connection.
  await until('microphone off', () => ui("(!mic.live)"));
  const phones = session.fromPartition('phone');
  await phones.setProxy({ mode: 'direct' });
  phones.setCertificateVerifyProc((_r, done) => done(0));
  phones.setPermissionRequestHandler((_wc, _name, done) => done(true));
  const phoneWindow = new BrowserWindow({ show: false, width: 390, height: 800, webPreferences: { partition: 'phone', backgroundThrottling: false } });
  phoneWindow.webContents.on('console-message', (e) => { if (e.level === 'error') console.log('phone:', e.message); });
  await phoneWindow.loadURL(state().qr.url);
  await phoneWindow.webContents.executeJavaScript(`document.getElementById('pin').value = '${state().qr.pin}'; document.getElementById('pinForm').requestSubmit()`);
  const onPhone = (code) => phoneWindow.webContents.executeJavaScript(code, true);
  await until('phone let in', () => onPhone("Boolean(sessionStorage.pin)"));
  await onPhone("document.getElementById('name').value = '小明'; refresh().then(() => { document.getElementById('mic').click(); document.querySelector('#micHelp button').click(); })").catch(() => {});
  await until('secure page', () => phoneWindow.webContents.getURL().startsWith('https:') && !phoneWindow.webContents.isLoading());
  assert.strictEqual(await onPhone("document.getElementById('name').value"), '小明');
  await onPhone("document.getElementById('mic').click()");
  await until('phone connected', () => ui("(phones.count === 1 && mic.live?.ctx.state === 'running' && !mic.own)"));
  await ui("document.getElementById('note').textContent = ''");
  await until('the note sung into the phone', async () => /^B4/.test(await ui("document.getElementById('note').textContent")));
  assert.match(await ui("document.getElementById('mic').textContent"), /\+1/);
  await onPhone("document.getElementById('mic').click()");
  await until('phone gone', () => ui("(phones.count === 0 && !mic.live)"));
  phoneWindow.destroy();

  // Dragging a song by its grip, with real mouse input.
  for (const id of ['1', '2', '3']) await ui(`ktv.command('add', { id: '${id.repeat(11)}', title: 'T${id}', first: ${id === '3'} })`);
  await click('#queueToggle');
  const titles = () => state().playlist.queue.map((s) => s.title).join();
  await until('added in front', () => titles() === 'T3,T1,T2');
  await until('list drawn', () => ui("(document.querySelectorAll('#queue li').length === 3)"));
  await wait(300);
  const [gx, gy, , down] = await ui("return (() => { const [a, , c] = [...document.querySelectorAll('#queue .grip')].map((g) => g.getBoundingClientRect()); return [a.x + 9, a.y + 9, c.x + 9, c.y + 60]; })()");
  const mouse = (type, y) => win.webContents.sendInputEvent({ type, x: Math.round(gx), y: Math.round(y), button: 'left', clickCount: 1, ...(type === 'mouseMove' && { modifiers: ['leftButtonDown'] }) });
  mouse('mouseDown', gy);
  for (const part of [0.3, 0.7, 1]) { await wait(60); mouse('mouseMove', gy + (down - gy) * part); }
  await wait(60);
  await shot('drag.png');
  mouse('mouseUp', down);
  await until('dragged to the end', () => titles() === 'T1,T2,T3');
  for (const song of [...state().playlist.queue]) await ui(`ktv.command('remove', '${song.uid}')`);
  await click('#queueToggle');

  // The clip is short: back to its start, or it ends during the next checks.
  await ui('ktv.command("seek", 5)');
  await until('back at the start', () => state().playback.time > 5 && state().playback.time < 12);

  // Record the stage's sound (test only).
  session.defaultSession.setPermissionRequestHandler((_wc, _name, done) => done(true));
  session.defaultSession.setDisplayMediaRequestHandler((_req, done) => done({ video: stage.webContents.mainFrame, audio: stage.webContents.mainFrame }));
  await ui(`return (async()=>{
    const s=await navigator.mediaDevices.getDisplayMedia({video:true,audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:2}});
    const c=new AudioContext();await c.resume();const sp=c.createChannelSplitter(2);c.createMediaStreamSource(s).connect(sp);
    window.taps=[0,1].map(i=>{const a=new AnalyserNode(c,{fftSize:16384,smoothingTimeConstant:0});sp.connect(a,i);return a});window.sr=c.sampleRate})()`);
  const heard = async () => {
    await wait(1300);
    return ui(`return taps.map(a=>{const d=new Float32Array(a.frequencyBinCount);a.getFloatFrequencyData(d);
      const o={};for(const f of [1000,1189,2500,3700]){const k=Math.round(f*16384/sr);o[f]=Math.round(Math.max(...d.slice(k-3,k+4)))}return o})`);
  };
  const original = await heard();
  await click('#vocal [data-value="1"]');
  const karaoke = await heard();
  await click('#vocal [data-value="0"]');
  for (let i = 0; i < 3; i++) { await click('[data-step=key][data-by="1"]'); await wait(80); }
  const shifted = await heard();
  await ui(`settings({key:0,channel:'left'})`);
  const left = await heard();
  await ui(`settings({channel:'stereo'})`);
  console.log({ original, karaoke, shifted, left });
  assert.ok(original[0][1000] > -40);
  assert.ok(original[0][1000] - karaoke[0][1000] > 25, 'vocal removed');
  assert.ok(Math.abs(original[0][2500] - karaoke[0][2500]) < 3, 'band kept');
  assert.ok(shifted[0][1189] > -40 && shifted[0][1000] < shifted[0][1189] - 20, 'key +3');
  assert.ok(left[1][2500] > -40 && left[1][3700] < -60, 'left channel on both sides');

  // Pausing must stop the buffered sound at once, and resuming must not lose any.
  await click('#toggle');
  await wait(700);
  const paused = state().playback;
  assert.ok(paused.paused);
  await wait(700);
  assert.strictEqual(state().playback.time, paused.time);
  await click('#toggle');

  // A Spotify playlist: names only, so the videos are searched for.
  const waiting = state().playlist.queue.length;
  await submit('https://open.spotify.com/playlist/abc123');
  await until('playlist imported', () => state().results?.imported?.count === 3);
  await until('videos found', () => state().playlist.queue.slice(waiting).filter((s) => s.id === 'ccccccccccc').length >= 1);
  await wait(300);
  await shot('import.png');
  assert.match(await ui("document.getElementById('searchNote').textContent"), /派對歌單.*3/);
  await click('#undoImport');
  await until('import undone', () => state().playlist.queue.length === waiting);
  await click('#queueToggle'); // it had opened to show the new songs

  await submit('測試歌');
  await until('results', () => state().results?.songs.length === 2);
  await wait(300);
  await click('#scan');
  await wait(500);
  const code = await ui("const r = document.querySelector('#bigQr img').getBoundingClientRect(); return [r.width, r.height];");
  assert.ok(code[0] > 150 && Math.abs(code[0] - code[1]) < 1, `a square code: ${code}`);
  await shot('enlarged.png');
  await click('#scan');
  await ui("ktv.command('panel','scan')");
  await wait(300);
  await shot('scan.png');
  await click('#queueToggle');
  await ui("ktv.command('panel','songs')");
  await wait(300);
  await shot('songs.png');
  assert.match(await ui("document.querySelector('#results li').textContent"), /Official Music Video.*官方推薦.*加入插播/);
  await click('#results button');
  await until('picked from the list', () => state().playlist.queue.length === 1);

  // A phone on the same network.
  assert.strictEqual((await phone('add', { id: 'bbbbbbbbbbb', title: '手機的歌', by: '小明' })).status, 200);
  assert.strictEqual((await (await phone('state')).json()).queue[1].by, '小明');
  await until('announcement', async () => /小明 點歌：手機的歌/.test(await ui("document.getElementById('marquee').textContent")), 20000);
  await shot('announce.png');
  await ui("ktv.command('panel','settings')");
  for (const tab of ['general', 'picture', 'time', 'media', 'colors', 'about']) {
    await click(`#settings [data-tab=${tab}]`);
    await wait(200);
    assert.strictEqual(await ui("[...document.querySelectorAll('#settings [data-page]')].filter((p) => p.offsetHeight).map((p) => p.dataset.page).join()"), tab, 'one part at a time');
    assert.ok(await ui("((p) => p.scrollWidth <= p.clientWidth && p.offsetWidth === p.clientWidth)(document.getElementById('settings'))"), 'no bars');
    await shot(`settings-${tab}.png`);
  }
  await click('#settings [data-tab=general]');
  await click('#settings .leave');
  await until('the panel is left', () => state().panel === null);
  for (const panel of ['sound', 'lyrics', 'settings', 'about']) { await ui(`ktv.command('panel','${panel}')`); await wait(350); await shot(`${panel}.png`); }
  await ui("ktv.command('panel','about')");

  await click('[data-do=next]');
  await until('second song', () => state().playback.time > 0.5);
  assert.strictEqual(state().playlist.current.id, 'ccccccccccc');
  assert.strictEqual(state().playlist.queue.length, 1, 'skip moves exactly one song');
  const heights = await ui("[...new Set([...document.querySelectorAll('.buttons > button, .seg button')].filter((b) => b.offsetParent).map((b) => b.offsetHeight))]");
  assert.strictEqual(heights.length, 1, `the buttons below are all of one height: ${heights}`);
  const cut = await ui("[...document.querySelectorAll('.buttons > button span, .seg span')].filter((x) => x.offsetParent && x.scrollWidth > x.clientWidth).map((x) => x.textContent)");
  assert.deepStrictEqual(cut, [], 'every label is readable');
  // An advertisement: only its skip button is pressed, and only by the app.
  await inPage(`{ const p = document.getElementById('movie_player'), b = document.createElement('button'); b.id = 'skip'; b.className = 'ytp-skip-ad-button'; b.style.cssText = 'position:fixed;right:20px;bottom:40px;width:90px;height:30px';
    b.addEventListener('click', () => { p.classList.remove('ad-showing'); b.remove(); }); p.append(b); p.classList.add('ad-showing'); } 0`);
  for (let i = 0; i < 12; i++) { press(300, 200); await touch(200 + i * 20, 150); await wait(60); }
  await until('the ad skipped', () => inPage("!document.querySelector('.ad-showing')"), 4000);
  assert.deepStrictEqual(await inPage('[...new Set(reached)].filter((r) => r !== "DIV")'), ['skip'], 'clicks never reach the ad');
  assert.ok(stage.webContents.getURL().includes('ccccccccccc'));
  await until('the song again', () => state().playback.ad === false);
  // The same while the page is hidden and draws nothing, as behind the casual music.
  await wait(1100);
  stage.setVisible(false);
  await inPage(`{ const p = document.getElementById('movie_player'), b = document.createElement('button'); b.className = 'ytp-skip-ad-button'; b.style.cssText = 'position:fixed;right:20px;bottom:40px;width:90px;height:30px';
    b.addEventListener('click', () => { p.classList.remove('ad-showing'); b.remove(); }); p.append(b); p.classList.add('ad-showing'); } 0`);
  await wait(1500);
  stage.setVisible(true);
  await until('the hidden ad skipped', () => inPage("!document.querySelector('.ad-showing')"), 15000);
  await until('the song after it', () => state().playback.ad === false);
  require('electron').ipcMain.emit('stage:skip-ad', { sender: stage.webContents }, null); // as 1.0.0 sent it from a slow page
  await ui('ktv.command("seek", 39)');
  await ui('cheer.sounds.cheer?.pause()');
  await until('applause when a song ends', () => state().applause, 12000);
  assert.ok(await ui("document.getElementById('clap').checkVisibility()"), 'the host asks for applause');
  await until('applause is heard', () => ui('cheer.sounds.cheer && !cheer.sounds.cheer.paused && cheer.sounds.cheer.currentTime > 0.2'), 3000);
  await wait(500);
  await shot('applause.png');
  await until('then the next song', () => state().playlist.current?.id === 'bbbbbbbbbbb' && state().playback.time > 0.5, 20000);
  let cursor = { x: 5, y: 5 };
  screen.getCursorScreenPoint = () => cursor;
  await click('#theater');
  await wait(100);
  await ui('cheer.sounds.cheer.pause()');
  await click('[data-do=cheer]');
  await until('the applause button is heard', () => ui('cheer.sounds.cheer.currentTime > 0.2 && !cheer.sounds.cheer.paused'), 3000);
  await ui("ktv.command('effect','encore')");
  await ui("ktv.command('effect','piano')");
  await until('a key of the piano', () => ui("(Object.entries(cheer.sounds).some(([name, el]) => /^piano-\\d+$/.test(name) && el.currentTime > 0))"));
  await wait(900);
  assert.strictEqual(await ui("document.querySelectorAll('.said').length + Number(document.getElementById('clap').checkVisibility())"), 0, 'no words over a song');
  assert.ok(state().theater);
  await until('address in the marquee', async () => (await ui("document.getElementById('marquee').textContent")).includes(state().qr.url.slice(7)), 60000);
  await wait(4000);
  assert.ok(!state().controls && !state().showQueue);
  assert.strictEqual(await ui("[...document.querySelectorAll('.qr')].filter((el) => el.offsetParent).length"), 0, 'no QR code over the song in full screen');
  const full = stage.getBounds(), [w] = win.getContentSize();
  assert.ok(full.x === 0 && full.width === w, 'the video spans the whole width');
  await shot('theater.png');
  cursor = { x: 300, y: 300 };
  await until('controls back when the mouse moves', () => state().controls, 2000);
  await wait(300);
  await shot('controls.png');
  await click('#theater');
  await wait(400);
  assert.ok(!state().theater && state().showQueue, 'the queue returns');
  // A song of one's own, sound only, with its lyrics beside it.
  const songs = path.join(tmp, 'KTV', 'Songs');
  execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'sine=frequency=500:duration=30', path.join(songs, '小明 - 自己的歌.wav')]);
  fs.writeFileSync(path.join(songs, '小明 - 自己的歌.lrc'), '[00:01.00]自己寫的第一句\n[00:20.00]第二句');
  await submit('自己的歌');
  await until('own song on top', async () => (await ui("document.querySelector('#results li')?.textContent || ''")).includes('我的歌曲'));
  assert.ok(await ui("(document.querySelectorAll('#results li').length > 1)"), 'other results follow');
  await click('#results li button:nth-child(2)');
  await click('[data-do=next]');
  await until('own song playing', () => state().playlist.current?.file && state().playback.effects === 'on' && state().playback.time > 2, 15000);
  assert.strictEqual(state().playback.duration, 30);
  assert.strictEqual(await ui("(state.lyrics.lines[0].text)"), '自己寫的第一句');
  await shot('own.png');
  // Correcting the lyrics by tapping along.
  await ui("ktv.command('panel','lyrics')");
  await click('#fixOpen');
  await wait(300);
  await click('#fixLines li:nth-child(2) button:nth-child(2)');
  await shot('fix.png');
  const tapped = state().playback.time;
  await click('#fixNow');
  await until('the line moved', () => ui('state.lyrics.fixes === 1'), 3000);
  const [first, second] = await ui('state.lyrics.lines.map((l) => l.time)');
  assert.ok(first <= second - 0.1 && Math.abs(second - tapped) < 1.2 && await ui('state.lyrics.offset === 0'), `${first} ${second} ${tapped}`);
  await ui("ktv.command('lyrics', { edit: { line: 1, text: '改過的[字]' } })");
  await until('the words changed', () => ui("state.lyrics.lines[1].text === '改過的 字'"), 3000);
  await click('#fixUndo');
  await click('#fixUndo');
  await until('undone', () => ui("state.lyrics.fixes === 0 && state.lyrics.lines[1].text === '第二句' && state.lyrics.lines[1].time === 20"), 3000);
  await ui("ktv.command('panel','lyrics')");
  // Even a video that the karaoke sound cannot reach shows the picture alone.
  await submit('https://www.youtube.com/watch?v=eeeeeeeeeee');
  await until('queued', () => state().playlist.queue.length);
  await click('[data-do=next]');
  await until('playing without effects', () => state().playlist.current?.id === 'eeeeeeeeeee' && state().playback.effects === 'unavailable' && state().playback.time > 1, 15000);
  assert.strictEqual(await inPage('document.elementFromPoint(20, innerHeight - 8).tagName'), 'DIV');
  const { width: sw, height: sh } = stage.getBounds(), picture = (await stage.webContents.capturePage()).resize({ width: sw, height: sh }).toBitmap();
  const at = (px, py) => [...picture.subarray((py * sw + px) * 4, (py * sw + px) * 4 + 3)].some((v) => v > 60);
  assert.ok([0.2, 0.35, 0.65, 0.8].filter((f) => at(Math.round(sw * f), Math.round(sh * 0.3))).length >= 3, 'the video fills the screen');
  await shot('no-effects.png');
  // Another site may need one press to begin; while it plays, its ads cannot be pressed.
  await submit('https://music.example/song');
  await until('queued', () => state().playlist.queue.length);
  await click('[data-do=next]');
  await until('the other site', () => stage.webContents.getURL().includes('music.example') && !stage.webContents.isLoading());
  await wait(800);
  press(50, 30);
  await until('it plays', () => state().playback.time > 0.5);
  press(300, 300);
  await touch(300, 300);
  await wait(300);
  assert.strictEqual(await inPage('window.ads || 0'), 0, 'an ad of another site');
  // Nobody asks for a song: the app plays something, with its vocals, until somebody does.
  await ui("settings({ vocalRemoval: 1, autoApplause: false })");
  for (const n of ['一', '二']) execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'testsrc=s=320x180:r=15:d=30', '-f', 'lavfi', '-i', 'sine=300:d=30', '-c:v', 'libvpx', '-deadline', 'realtime', '-cpu-used', '8', '-c:a', 'libopus', path.join(songs, `小明 - 影片${n}.webm`)]);
  process.env.KTV_TEST_QUIET = '1500';
  await click('[data-do=next]');
  await until('silence', () => !state().playlist.current);
  await until('music of its own accord', () => state().playlist.current?.casual && state().playback.time > 0.5, 40000);
  assert.ok(state().playback.height > 0 && ktv.views().stage.getVisible(), 'with its picture');
  assert.strictEqual(state().playlist.queue.length, 0);
  const casual = state().playlist.current.uid;
  await ui("settings({ clock: true })");
  await until('the time of day', () => /\d:\d\d/.test(state().clockText || ''));
  assert.ok(await ui("(document.getElementById('clock').hidden === true)"), 'only the one over the song');
  await wait(1500);
  await shot('clock.png');
  await until('the song shows it too', () => state().clockText);
  const day = new Date().getFullYear();
  await ui("settings({ clockHours: '12', clockDate: 'roc' })");
  await until('another format at once', () => state().clockText.includes(`民國 ${day - 1911} 年`) && /[上下]午/.test(state().clockText), 2500);
  await ui("settings({ clockHours: '24', clockDate: 'slash' })");
  await until('and back', () => state().clockText.startsWith(`${day}/`), 2500);
  await ui("settings({ clockPlace: 'left' })");
  await until('on the left', () => ui("(document.getElementById('clock').classList.contains('left'))"));
  await wait(1200);
  await shot('clock2.png');
  await ui("settings({ clockPlace: 'marquee' })");
  await until('in the marquee', () => ui(`(document.getElementById('clock').hidden && document.getElementById('marquee').textContent.startsWith('${day}/'))`), 60000);
  await wait(2500);
  await shot('clock3.png');
  await ui("settings({ clockSeconds: true })");
  await until('with seconds', () => /\d:\d\d:\d\d/.test(state().clockText), 2500);
  await ui("settings({ clockSeconds: false })");
  await until('without them', () => !/\d:\d\d:\d\d/.test(state().clockText), 2500);
  await ui("settings({ clockDate: 'dash' })");
  await until('it changes while it runs', () => ui(`document.getElementById('marquee').textContent.startsWith('${day}-')`), 2500);
  await ui("settings({ clock: false })");
  await until('gone', () => ui(`(!document.getElementById('marquee').textContent.startsWith('${day}-'))`), 2500);
  await click('[data-do=next]');
  await until('another one', () => state().playlist.current?.casual && state().playlist.current.uid !== casual);
  await until('it is heard', () => state().playback.time > 1 && !state().playback.paused, 40000); // the sound comes 4.5 s after the picture, and a busy machine takes its time to load
  await ui("ktv.command('add', { id: 'bbbbbbbbbbb', title: '點的歌', by: '小明' })");
  assert.ok(state().playlist.current.casual && !state().playback.paused, 'the music goes on');
  await until('it says so', () => ui("document.getElementById('status').textContent === '正在載入：點的歌'"), 3000);
  assert.ok(ktv.views().spare.webContents.isAudioMuted(), 'nobody hears it load');
  await until('the request', () => state().playlist.current?.id === 'bbbbbbbbbbb', 25000);
  ({ stage } = ktv.views());
  assert.ok(state().playback.time > 0 && state().playback.time < 3 && !stage.webContents.isAudioMuted(), 'heard from its beginning');
  assert.ok(stage.getVisible() && stage.webContents.getURL().includes('bbbbbbbbbbb'));
  assert.ok(!state().playlist.current.casual && !state().playlist.queue.length);
  await ui("settings({ casual: false })");
  await click('[data-do=next]');
  await wait(4500);
  assert.strictEqual(state().playlist.current, null, 'silence when switched off');

  // Closing asks first; then a goodbye, each time another.
  win.close();
  await until('asked whether to close', () => ui("(document.getElementById('closing').hidden === false && document.getElementById('closingText').textContent === '確定要關閉嗎？')"));
  await wait(500);
  await shot('closing.png');
  await click('#closeNo');
  await until('stays', () => state().closing === null && !win.isDestroyed());
  win.close();
  await until('asked again', () => state().closing);
  const last = state().settings.bye;
  await click('[data-do=closeYes]');
  await until('a goodbye', () => ui("(document.getElementById('closing').classList.contains('bye') && document.getElementById('closingText').textContent !== '確定要關閉嗎？')"));
  assert.notStrictEqual(state().settings.bye, last);
  await wait(1500);
  await shot('bye.png');
  console.log('app smoke test passed');
  app.exit(0);
}).catch((e) => { console.error(e?.stack || e, JSON.stringify(ktv.state(), (k, v) => (k === 'qr' ? undefined : k === 'game' && v ? [v.phase, v.error, v.round] : v)).slice(0, 1500)); app.exit(1); });
