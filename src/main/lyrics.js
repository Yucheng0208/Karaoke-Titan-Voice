'use strict';
const { version, homepage } = require('../../package.json');
const { musicLyrics } = require('./ytmusic.js');
// LRCLIB asks every client to say what it is.
const WHO = { headers: { 'user-agent': `KTV/${version} (${homepage})` } };
const OpenCC = require('opencc-js');
const { textLanguage } = require('../i18n.js');
// Time-synced lyrics from YouTube Music and from LRCLIB (https://lrclib.net), an open lyrics database.

const seconds = (m, s) => Number(m) * 60 + Number(s.replace(':', '.'));

// Who sings: "男：", "(女)", "[合唱]", "(Both)"... at the start of a line. It holds
// until the next mark.
const PARTS = {
  m: '男[聲声生]?|男性|male|man|boy|m|남자?|homme|hombre|mann|homem|nam',
  f: '女[聲声生]?|女性|female|woman|girl|f|여자?|femme|mujer|frau|mulher|nữ',
  b: '合[唱聲声]?|[齊齐]唱?|全[員体體]?|男女合?唱?|男\\s*[&＆+/／、]\\s*女|both|all|duet|together|d|합창?|같이|함께|ensemble|ambos|juntos|beide|zusammen|cả hai',
};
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

// Who sings, taken from another version of the same words that tells it.
// Without one the lyrics stay as they are, in one colour.
function shareParts(text, versions) {
  const lines = parseLrc(text).filter((l) => l.text);
  if (!lines.length || lines.some((l) => l.part)) return text;
  for (const v of versions) {
    const told = parseLrc(v.text).filter((l) => l.text);
    if (new Set(told.map((l) => l.part).filter(Boolean)).size < 2) continue;
    // A line that comes again may be someone else's then: the nth time here is the nth there.
    const parts = new Map();
    for (const l of told) { const k = key(l.text); parts.set(k, [...(parts.get(k) || []), l.part]); }
    const turn = new Map(), found = lines.map((l) => { const k = key(l.text), all = parts.get(k), n = turn.get(k) || 0; turn.set(k, n + 1); return all && all[Math.min(n, all.length - 1)]; });
    if (found.filter(Boolean).length < lines.length * 0.6) continue;
    const rows = new Set();
    let now;
    lines.forEach((l, i) => {
      if (!found[i] || found[i] === now || rows.has(l.row)) return;
      rows.add(l.row);
      text = setPart(text, l.row, now = found[i]);
    });
    return text;
  }
  return text;
}

// Lines as LRC text again, one row each.
function writeLrc(lines) {
  const stamp = (time) => { const c = Math.max(0, Math.round(time * 100)); return `${String(Math.floor(c / 6000)).padStart(2, '0')}:${String(Math.floor(c / 100) % 60).padStart(2, '0')}.${String(c % 100).padStart(2, '0')}`; };
  let part;
  return lines.map((line) => {
    const mark = line.text && line.part !== part && { m: '男：', f: '女：', b: '合：' }[line.part] || '';
    if (mark) part = line.part;
    let words = line.text, end = line.text.length;
    for (const [time, at] of [...(line.words || [])].reverse()) if (at <= end) { words = `${words.slice(0, at)}<${stamp(time)}>${words.slice(at)}`; end = at; }
    return `[${stamp(line.time)}]${mark}${words}`;
  }).join('\n');
}

// Line `i` starts at `now`; the lines after it keep their distance to it, and
// those before it stay, unless they would come later than it.
function anchorLine(lines, i, now) {
  const by = now - lines[i].time, moved = (l, d) => ({ ...l, time: l.time + d, ...(l.words && { words: l.words.map(([t, at]) => [t + d, at]) }) });
  const result = lines.map((l, k) => (k < i ? l : moved(l, by)));
  for (let k = i - 1; k >= 0 && result[k].time > result[k + 1].time - 0.1; k--) result[k] = moved(result[k], Math.max(0, result[k + 1].time - 0.1) - result[k].time);
  return result;
}

const NOISE = /official|music\s*video|lyrics?|video|audio|\bm\/?v\b|\bhd\b|\b4k\b|ktv|karaoke|官方|完整版|高清|高音質|動態歌詞|动态歌词|歌詞版|歌词版|歌詞|歌词|字幕|伴奏|公式|공식|뮤직비디오/gi;
const tidy = (s) => s.replace(NOISE, ' ').replace(/[[\]【】「」『』《》〈〉()（）|｜\-–—_~*/\\:：.,!！]+/g, ' ').replace(/\s+/g, ' ').trim();
const cjk = (s) => (s.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]+/g) || []).join(' ');

// Search phrases to try, most specific first. The database wants every word of
// a phrase to match, so the artist's other names and the label must stay out.
function lyricQueries(title, channel = '') {
  const artist = tidy(channel.replace(/ - Topic$|VEVO$/i, ''));
  const quoted = [...title.matchAll(/[【「『《〈]([^】」』》〉]+)[】」』》〉]/g)].map((m) => tidy(m[1])).filter(Boolean);
  const whole = tidy(title);
  const queries = [];
  const before = tidy(title.split(/[【「『《〈]/)[0]);
  for (const q of quoted) for (const who of [before, artist]) if (who) queries.push(`${cjk(q) || q} ${(cjk(who) || who).split(' ')[0]}`);
  queries.push(whole, cjk(whole));
  if (artist && !whole.includes(artist)) queries.push(`${whole} ${artist}`);
  // "Artist - Song": the song alone finds what is filed under another spelling of the artist.
  const after = title.split(/\s[-–—|｜]\s/)[1];
  queries.push(...[...quoted, ...(after ? [tidy(after)] : [])].map((q) => cjk(q) || q));
  return [...new Set(queries.map((q) => q.trim()).filter((q) => q.length > 1))].slice(0, 6);
}

// Chinese in the other script. The dictionaries take a moment to load.
const converters = {};
const convert = (text, to) => (converters[to] ||= to === 'zh-TW' ? OpenCC.Converter({ from: 'cn', to: 'tw' }) : OpenCC.Converter({ from: 'tw', to: 'cn' }))(text);
const isChinese = (language) => language.startsWith('zh');

// Only letters and characters, the same for both Chinese scripts.
const key = (s) => convert(String(s || '').normalize('NFKC').toLowerCase(), 'zh-CN').replace(/[^\p{L}\p{N}]+/gu, '');
const unbracketed = (s) => String(s || '').replace(/[(（[【].*?[)）\]】]/g, ' ');
const OTHER = /live|remix|karaoke|instrumental|\binst\b|cover|acoustic|sped up|slowed|伴奏|現場|现场|演唱會|演唱会|鋼琴|钢琴|翻唱/gi;

// The same words at the same times, give or take one shift for all of them.
function sameTiming(a, b) {
  const times = new Map(b.lines.filter((l) => l.text).map((l) => [key(l.text), l.time]).reverse());
  const words = a.lines.filter((l) => l.text), seen = new Set();
  const gaps = words.filter((l) => !seen.has(key(l.text)) && seen.add(key(l.text)) && times.has(key(l.text))).map((l) => l.time - times.get(key(l.text))).sort((x, y) => x - y);
  if (gaps.length < seen.size * 0.6) return false;
  const middle = gaps[gaps.length >> 1];
  return gaps.filter((g) => Math.abs(g - middle) < 0.7).length >= gaps.length * 0.8;
}

// How well an entry's name, singer and length fit a song; null when it is another one.
// A song that only has the right length, or is by the same singer, is not good enough.
function matcher({ title, channel = '', duration = 0 }) {
  const whole = key(title), about = key(`${title} ${channel}`), other = new Set((title.match(OTHER) || []).map((w) => w.toLowerCase()));
  return (s, last = 0) => {
    const singers = String(s.artistName || '').split(/[,/、&;()（）]|\s+(?:feat|ft)\.?\s+/i).flatMap((x) => [x, cjk(x)]).map(key).filter(Boolean);
    let name = key(unbracketed(s.trackName)) || key(s.trackName);
    for (const who of singers) if (name.length > who.length) name = name.replace(who, '');
    const by = singers.some((who) => about.includes(who));
    // YouTube Music names some songs twice: "ビビデバ - BIBBIDIBA".
    if (s.id && by && !whole.includes(name)) name = String(s.trackName).split(/\s[-–—]\s/).map((n) => key(unbracketed(n))).find((n) => n.length > 1 && whole.includes(n)) || name;
    // Entered the wrong way round now and then.
    const swapped = !by && singers.some((who) => whole.includes(who)) && about.includes(name);
    if (!name || !(whole.includes(name) || swapped)) return null;
    if (!by && !swapped && name.length < 3 && whole !== name) return null; // a short word is in many titles
    const length = Number(s.duration) || 0, off = Math.abs(length - duration);
    const unlike = (`${s.trackName} ${s.albumName}`.match(OTHER) || []).filter((w) => !other.has(w.toLowerCase())).length;
    const real = length > last; // otherwise the length is not this song's
    return { by, duration: real ? length : 0, score: (by ? 3 : 0) + Math.min(1, name.length / whole.length) - Math.min(2, unlike) * 1.5 - (real ? Math.min(1, off / 60) : 0.7) };
  };
}

// The versions of this very song among what was found, best first.
function rankLyrics(found, song) {
  const match = matcher(song), versions = new Map();
  for (const s of found) {
    if (!s || typeof s.syncedLyrics !== 'string' || versions.has(s.syncedLyrics)) continue;
    const lines = parseLrc(s.syncedLyrics), words = lines.filter((l) => l.text);
    // Some lists hold note names in place of words.
    if (words.length < 2 || (s.syncedLyrics.match(/[\u3105-\u3129]/g) || []).length > 30) continue;
    const fit = match(s, words.at(-1).time);
    if (!fit) continue;
    versions.set(s.syncedLyrics, {
      text: s.syncedLyrics, lines, name: String(s.trackName), artist: String(s.artistName || ''), duration: fit.duration, language: textLanguage(s.syncedLyrics),
      ...(s.source && { source: s.source }),
      score: fit.score + (s.source ? 2 : 0), // what YouTube Music shows comes first
    });
  }
  const list = [...versions.values()].sort((a, b) => b.score - a.score).slice(0, 25);
  // What several people entered alike is likelier right than what one did.
  for (const v of list) v.alike = list.filter((w) => w !== v && sameTiming(v, w)).length;
  list.sort((a, b) => b.score + Math.min(5, b.alike) * 0.2 - a.score - Math.min(5, a.alike) * 0.2);
  const kept = [];
  for (const v of list) if (!kept.some((k) => script(k.language) === script(v.language) && sameTiming(v, k))) kept.push(v);
  return kept.slice(0, 8).map(({ lines, score, alike, ...v }) => v);
}
const script = (language) => language.slice(0, 2);

// What YouTube Music has for a song, or null.
async function fromMusic(title, channel, duration, fetch, id) {
  const match = matcher({ title, channel, duration });
  // By this singer only: search always answers with something.
  const choose = (songs) => songs.map((s) => ({ s, fit: match(s) })).filter(({ fit }) => fit?.by && fit.score > 2).sort((a, b) => b.fit.score - a.fit.score).map(({ s }) => s);
  try {
    return await musicLyrics({ queries: lyricQueries(title, channel), id, title, language: textLanguage(title) }, choose, fetch);
  } catch (e) {
    console.error('YouTube Music lookup failed:', e.message);
    return null;
  }
}

async function fromDatabase(title, channel, fetch) {
  const found = await Promise.all(lyricQueries(title, channel).map(async (query) => {
    try {
      const ask = () => fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(query)}`, WHO);
      let res = await ask();
      if (!res.ok) { // busy now and then
        await new Promise((r) => setTimeout(r, 1000));
        res = await ask();
      }
      const songs = res.ok ? await res.json() : [];
      return Array.isArray(songs) ? songs : [];
    } catch (e) {
      console.error('Lyrics lookup failed:', e.message);
      return [];
    }
  }));
  return found.flat();
}

// Every version of a song's lyrics that turns up, YouTube Music's first. Words that
// it shows without times get those of the database's versions.
async function findLyrics(title, channel, duration, fetch, id) {
  const about = { title, channel, duration };
  const [music, found] = await Promise.all([fromMusic(title, channel, duration, fetch, id), fromDatabase(title, channel, fetch)]);
  if (!music) return rankLyrics(found, about);
  const { synced, plain, ...song } = music, versions = synced ? [] : rankLyrics(found, about);
  const timed = synced || timeText(plain, versions);
  // With the times of another version comes its length.
  return rankLyrics([...(timed ? [{ ...song, ...(!synced && { duration: versions[0].duration }), syncedLyrics: timed, source: 'YouTube Music' }] : []), ...found], about);
}

// The languages a song's lyrics can be shown in. Chinese comes in both scripts.
const languagesOf = (versions) => [...new Set(versions.flatMap((v) => (isChinese(v.language) ? ['zh-TW', 'zh-CN'] : [v.language || 'latin'])))];
const inLanguage = (version, wanted) => (isChinese(wanted) ? isChinese(version.language) : (version.language || 'latin') === wanted);

// The versions to use, best first: in the wanted language, or else in the
// title's own (many Japanese and Korean songs are also listed romanized).
function versionsFor(versions, wanted, title) {
  if (wanted !== 'auto') return versions.filter((v) => inLanguage(v, wanted));
  const own = textLanguage(title), same = own && versions.filter((v) => script(v.language) === script(own));
  return same && same.length ? [...same, ...versions.filter((v) => !same.includes(v))] : versions;
}

// Chinese lyrics in the script that was asked for.
// Line by line, since Japanese and Korean songs often come with a Chinese translation;
// of those only lines with characters that Japanese does not have are Chinese for sure.
const FOREIGN = /[\u3040-\u30fa\uac00-\ud7af]/;
const ONLY_CHINESE = /[们这说时过还爱梦风飞泪听谁给让对开关进远边难欢乐离无尽变样语谢轻树阳单东车长门问间頁發會說對讓們這個還嗎你妳吗呢吧]/;
function inScript(text, wanted) {
  if (!isChinese(wanted)) return text;
  const chinese = isChinese(textLanguage(text));
  return text.split('\n').map((line) => {
    if (FOREIGN.test(line) ? !(chinese && isChinese(textLanguage(line))) : !(chinese || ONLY_CHINESE.test(line))) return line;
    const out = convert(line, wanted);
    return line.includes('臺') ? out : out.replaceAll('臺', '台'); // as people write it
  }).join('\n');
}

// Gives words without times (copied from another site, say) the times of the
// versions found: the longest run of characters that both have in common.
function timeText(text, versions) {
  const rows = text.split(/\r?\n/).map((raw) => ({ raw: raw.trim(), key: key(raw.replace(MARK, '')) }));
  const words = rows.map((r) => r.key).join('').slice(0, 4000);
  let best = null;
  for (const { text: timed } of versions.slice(0, 4)) {
    const lines = parseLrc(timed).filter((l) => l.text), chars = [], when = [];
    lines.forEach((l, i) => {
      const k = key(l.text), length = Math.min((lines[i + 1]?.time ?? Infinity) - l.time, k.length * 0.3 + 0.5);
      [...k].forEach((c, n) => { if (chars.length < 4000) { chars.push(c); when.push(l.time + (length * n) / k.length); } });
    });
    const width = chars.length + 1, common = new Uint16Array((words.length + 1) * width);
    for (let i = words.length - 1; i >= 0; i--) {
      for (let j = chars.length - 1; j >= 0; j--) {
        common[i * width + j] = words[i] === chars[j] ? common[(i + 1) * width + j + 1] + 1 : Math.max(common[(i + 1) * width + j], common[i * width + j + 1]);
      }
    }
    if (common[0] <= (best?.common ?? 0)) continue;
    const at = new Array(words.length);
    for (let i = 0, j = 0; i < words.length && j < chars.length;) {
      if (words[i] === chars[j]) at[i++] = when[j++];
      else if (common[(i + 1) * width + j] >= common[i * width + j + 1]) i++;
      else j++;
    }
    best = { common: common[0], at };
  }
  if (!best || best.common < words.length * 0.5) return null;
  let from = 0;
  for (const row of rows) {
    const mine = best.at.slice(from, from + row.key.length), first = mine.findIndex((t) => t !== undefined);
    if (first >= 0 && mine.filter((t) => t !== undefined).length >= row.key.length * 0.5) row.time = Math.max(0, mine[first] - first * 0.25);
    from += row.key.length;
  }
  // Lines that the timed version lacks go evenly between their neighbours.
  const sung = rows.filter((r) => r.key);
  sung.forEach((row, i) => {
    if (row.time !== undefined) return;
    const next = sung.findIndex((r, n) => n > i && r.time !== undefined), before = sung[i - 1]?.time;
    if (next < 0) row.time = (before ?? 0) + 4;
    else row.time = before === undefined ? Math.max(0, sung[next].time - 4 * (next - i)) : before + (sung[next].time - before) / (next - i + 1);
  });
  const clock = (t) => `[${String(Math.floor(t / 60)).padStart(2, '0')}:${(t % 60).toFixed(2).padStart(5, '0')}]`;
  return rows.map((r) => (r.key ? clock(r.time) : '') + r.raw).join('\n');
}

module.exports = { WHO, songKey: key, parseLrc, setPart, shareParts, writeLrc, anchorLine, lyricQueries, rankLyrics, findLyrics, languagesOf, versionsFor, inScript, sameTiming, timeText };
