'use strict';
const { textLanguage } = require('../i18n.js');
// Time-synced lyrics from LRCLIB (https://lrclib.net), an open lyrics database.

const seconds = (m, s) => Number(m) * 60 + Number(s.replace(':', '.'));

// Who sings: "男：", "(女)", "[合唱]", "(Both)"... at the start of a line. It holds
// until the next mark.
const PARTS = { m: '男[聲声]?|male|man', f: '女[聲声]?|female|woman', b: '合[唱聲声]?|男女|both|all|duet' };
const MARK = new RegExp(`^\\s*(?:[(（【\\[](?<a>${Object.values(PARTS).join('|')})[)）】\\]]\\s*[:：]?|(?<b>${Object.values(PARTS).join('|')})\\s*[:：])\\s*`, 'i');
const partOf = (word) => Object.keys(PARTS).find((p) => new RegExp(`^(?:${PARTS[p]})$`, 'i').test(word));
const TIMES = /^((?:\s*\[\d+:[\d.:]+\])*)/;

// "[mm:ss.xx] words" lines, sorted. Empty when the text carries no times.
// Each has its row in the text, who sings it, and word times where given
// ("<mm:ss.xx>word", as [time, characters before it]).
function parseLrc(text) {
  const lines = [];
  let part;
  String(text || '').split(/\r?\n/).forEach((raw, row) => {
    const times = [...raw.match(TIMES)[1].matchAll(/\[(\d+):(\d+(?:[.:]\d+)?)\]/g)];
    let rest = raw.replace(TIMES, '');
    const mark = rest.match(MARK);
    if (mark) {
      part = partOf(mark.groups.a || mark.groups.b);
      rest = rest.slice(mark[0].length);
      if (!rest.trim()) return; // a mark on its own line
    }
    let words = '';
    const at = [];
    for (const piece of rest.replace(/\[[^\]]*\]/g, '').trim().split(/(<\d+:[\d.]+>)/)) {
      const tag = piece.match(/^<(\d+):([\d.]+)>$/);
      if (tag) at.push([seconds(tag[1], tag[2]), words.length]);
      else words += piece;
    }
    for (const [, m, s] of times) lines.push({ time: seconds(m, s), text: words.trim(), row, ...(part && { part }), ...(at.length > 1 && { words: at }) });
  });
  return lines.sort((a, b) => a.time - b.time);
}

// Marks who sings from this row on; no part removes the mark.
function setPart(text, row, part) {
  const rows = text.split('\n');
  if (rows[row] === undefined) return text;
  const [times] = rows[row].match(TIMES);
  const rest = rows[row].slice(times.length).replace(MARK, '');
  rows[row] = `${times}${{ m: '男：', f: '女：', b: '合：' }[part] || ''}${rest}`;
  return rows.join('\n');
}

const NOISE = /official|music\s*video|lyrics?|video|audio|\bm\/?v\b|\bhd\b|\b4k\b|ktv|karaoke|官方|完整版|高清|高音質|動態歌詞|动态歌词|歌詞版|歌词版|歌詞|歌词|字幕|伴奏|公式|공식|뮤직비디오/gi;
const tidy = (s) => s.replace(NOISE, ' ').replace(/[[\]【】「」『』《》〈〉()（）|｜\-–—_~*/\\:：.,!！]+/g, ' ').replace(/\s+/g, ' ').trim();
const cjk = (s) => (s.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]+/g) || []).join(' ');

// Search phrases to try, most specific first.
function lyricQueries(title, channel = '') {
  const artist = tidy(channel.replace(/ - Topic$|VEVO$/i, ''));
  const quoted = [...title.matchAll(/[【「『《〈]([^】」』》〉]+)[】」』》〉]/g)].map((m) => tidy(m[1])).filter(Boolean);
  const whole = tidy(title);
  const queries = [];
  for (const q of quoted) queries.push(`${cjk(q) || q} ${cjk(artist) || artist}`);
  queries.push(whole, cjk(whole));
  if (artist && !whole.includes(artist)) queries.push(`${whole} ${artist}`);
  queries.push(...quoted.map((q) => cjk(q) || q));
  return [...new Set(queries.map((q) => q.trim()).filter((q) => q.length > 1))].slice(0, 5);
}

// The words and the length of the song they were timed for.
// A same-named song of a very different length is more likely the wrong one.
// Closest in length, in the title's own language when there is a choice (many
// Japanese and Korean songs are also listed romanized or translated).
function pickLyrics(found, duration, language = '') {
  const usable = found.filter((s) => s && typeof s.syncedLyrics === 'string' && s.syncedLyrics);
  const off = (s) => Math.abs((Number(s.duration) || 0) - duration);
  const close = usable.filter((s) => off(s) < 90).sort((a, b) => off(a) - off(b));
  const script = (lang) => lang.slice(0, 2);
  const same = language && close.find((s) => script(textLanguage(s.syncedLyrics)) === script(language));
  const best = same || close[0];
  return { text: best?.syncedLyrics || '', duration: Number(best?.duration) || 0 };
}

async function findLyrics(title, channel, duration, fetch) {
  for (const query of lyricQueries(title, channel)) {
    try {
      const res = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(query)}`);
      if (!res.ok) continue;
      const best = pickLyrics(await res.json(), duration, textLanguage(title));
      if (best.text) return best;
    } catch (e) {
      console.error('Lyrics lookup failed:', e.message);
      break;
    }
  }
  return { text: '', duration: 0 };
}

module.exports = { parseLrc, setPart, lyricQueries, pickLyrics, findLyrics };
