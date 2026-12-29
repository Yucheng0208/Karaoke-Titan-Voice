'use strict';
// Time-synced lyrics from LRCLIB (https://lrclib.net), an open lyrics database.

// "[mm:ss.xx] words" lines, sorted. Empty when the text carries no times.
function parseLrc(text) {
  const lines = [];
  for (const row of String(text || '').split(/\r?\n/)) {
    const tags = [...row.matchAll(/\[(\d+):(\d+(?:[.:]\d+)?)\]/g)];
    const words = row.replace(/\[[^\]]*\]/g, '').replace(/<\d+:[\d.]+>/g, '').trim();
    for (const [, m, s] of tags) lines.push({ time: Number(m) * 60 + Number(s.replace(':', '.')), text: words });
  }
  return lines.sort((a, b) => a.time - b.time);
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

// A same-named song of a very different length is more likely the wrong one.
function pickLyrics(found, duration) {
  const usable = found.filter((s) => s && typeof s.syncedLyrics === 'string' && s.syncedLyrics);
  const off = (s) => Math.abs((Number(s.duration) || 0) - duration);
  usable.sort((a, b) => off(a) - off(b));
  return usable.length && off(usable[0]) < 90 ? usable[0].syncedLyrics : '';
}

async function findLyrics(title, channel, duration, fetch) {
  for (const query of lyricQueries(title, channel)) {
    try {
      const res = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(query)}`);
      if (!res.ok) continue;
      const text = pickLyrics(await res.json(), duration);
      if (text) return text;
    } catch (e) {
      console.error('Lyrics lookup failed:', e.message);
      return '';
    }
  }
  return '';
}

module.exports = { parseLrc, lyricQueries, pickLyrics, findLyrics };
