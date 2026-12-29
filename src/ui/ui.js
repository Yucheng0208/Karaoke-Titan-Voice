'use strict';
const $ = (id) => document.getElementById(id);
const clock = (s) => `${Math.floor((s || 0) / 60)}:${String(Math.floor((s || 0) % 60)).padStart(2, '0')}`;

let state = null;
let seeking = false;
let queueKey = '';

const settings = (patch) => ktv.command('settings', patch);

function segment(id, onPick) {
  $(id).addEventListener('click', (e) => { if (e.target.dataset.value) onPick(e.target.dataset.value); });
}
function mark(id, value) {
  for (const b of $(id).children) {
    const on = b.dataset.value === String(value);
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on);
  }
}

function button(text, label, onClick) {
  const b = document.createElement('button');
  b.textContent = text;
  b.setAttribute('aria-label', label);
  b.addEventListener('click', onClick);
  return b;
}

function renderQueue(queue) {
  const key = JSON.stringify(queue);
  if (key === queueKey) return; // state arrives twice a second; keep focus and scroll
  queueKey = key;
  $('count').textContent = queue.length;
  $('empty').hidden = queue.length > 0;
  $('queue').replaceChildren(...queue.map((song, i) => {
    const li = document.createElement('li');
    const title = document.createElement('p');
    title.textContent = song.title;
    const actions = document.createElement('div');
    if (i > 0) actions.append(button('插播', `插播 ${song.title}`, () => ktv.command('bump', song.uid)));
    actions.append(button('刪除', `刪除 ${song.title}`, () => ktv.command('remove', song.uid)));
    li.append(title, actions);
    return li;
  }));
}

function statusText({ current, playback, notice }) {
  if (notice) return notice;
  if (!current) return '';
  if (playback.paused === undefined) return '載入中…';
  if (playback.ad) return '廣告播放中，結束後開始';
  if (playback.effects === 'unavailable') return '這部影片無法調整人聲與 Key';
  return '';
}

ktv.onState((next) => {
  state = next;
  const { current, queue, playback, settings: s } = state;
  document.body.classList.toggle('theater', state.theater);
  $('title').textContent = current ? current.title : '尚未播放';
  $('status').textContent = statusText(state);
  $('toggle').textContent = playback.paused === false ? '暫停' : '播放';
  for (const id of ['replay', 'next', 'captions', 'theater', 'seek']) $(id).disabled = !current;
  $('toggle').disabled = !current && queue.length === 0;
  $('duration').textContent = clock(playback.duration);
  if (!seeking) {
    $('seek').max = playback.duration || 1;
    $('seek').value = playback.time || 0;
    $('time').textContent = clock(playback.time);
  }
  mark('mode', state.mode);
  mark('vocal', s.vocalRemoval);
  mark('channel', s.channel);
  for (const b of $('vocal').children) b.disabled = s.channel !== 'stereo';
  $('key').textContent = s.key > 0 ? `+${s.key}` : s.key;
  $('tempo').textContent = `${Math.round(s.tempo * 100)}%`;
  if (document.activeElement !== $('volume')) $('volume').value = s.volume;
  $('prefer').checked = s.preferKaraoke;
  renderQueue(queue);
});

$('find').addEventListener('submit', (e) => {
  e.preventDefault();
  ktv.command('submit', $('query').value);
  $('query').select();
});
$('prefer').addEventListener('change', (e) => settings({ preferKaraoke: e.target.checked }));
segment('mode', (v) => ktv.command('mode', v));
segment('vocal', (v) => settings({ vocalRemoval: Number(v) }));
segment('channel', (v) => settings({ channel: v }));
for (const id of ['toggle', 'replay', 'next', 'captions', 'theater']) $(id).addEventListener('click', () => ktv.command(id));
$('seek').addEventListener('input', (e) => { seeking = true; $('time').textContent = clock(Number(e.target.value)); });
$('seek').addEventListener('change', (e) => { seeking = false; ktv.command('seek', Number(e.target.value)); });
$('volume').addEventListener('input', (e) => settings({ volume: Number(e.target.value) }));
for (const b of document.querySelectorAll('[data-step]')) {
  b.addEventListener('click', () => {
    const { step, by } = b.dataset;
    settings({ [step]: Math.round((state.settings[step] + Number(by)) * 100) / 100 });
  });
}

$('mic').addEventListener('click', async () => {
  const b = $('mic');
  b.disabled = true;
  if (mic.live) mic.stop();
  else {
    try {
      if (await ktv.askMic()) await mic.start();
      else $('status').textContent = '請在系統設定允許 KTV 使用麥克風。';
    } catch (e) {
      $('status').textContent = `無法使用麥克風：${e.message}`;
    }
  }
  b.disabled = false;
  if (mic.live) pitchLane.start(mic.live); else pitchLane.stop();
  b.setAttribute('aria-pressed', Boolean(mic.live));
  b.textContent = mic.live ? '關閉麥克風' : '開啟麥克風';
});
for (const [id, name] of [['micVolume', 'volume'], ['echo', 'echo'], ['reverb', 'reverb']]) {
  $(id).addEventListener('input', (e) => mic.set({ [name]: Number(e.target.value) }));
}

ktv.onPitch((note) => pitchLane.hearReference(note));

const report = () => {
  const { x, y, width, height } = $('slot').getBoundingClientRect();
  ktv.slot({ x, y, width, height });
};
new ResizeObserver(report).observe($('slot'));
window.addEventListener('resize', report);
