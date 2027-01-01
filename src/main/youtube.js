'use strict';

const ID = /^[\w-]{11}$/;
const isVideoId = (id) => typeof id === 'string' && ID.test(id);

function toUrl(text) {
  const s = String(text).trim();
  if (/\s/.test(s)) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
    return /^https?:$/.test(url.protocol) && /\.[a-z]{2,}$/i.test(url.hostname) ? url : null;
  } catch {
    return null;
  }
}

// Accepts watch, youtu.be, shorts, live and embed links; returns null otherwise.
function parseVideoId(text) {
  const url = toUrl(text);
  if (!url) return null;
  const host = url.hostname.toLowerCase().replace(/^(www|m|music)\./, '');
  let id = null;
  if (host === 'youtu.be') id = url.pathname.split('/')[1];
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const [, kind, value] = url.pathname.split('/');
    id = kind === 'watch' ? url.searchParams.get('v')
      : ['shorts', 'live', 'embed'].includes(kind) ? value : null;
  }
  return isVideoId(id) ? id : null;
}

// A link to some other site, always as https. "a.mp3" style words need a path.
function parseWebUrl(text) {
  const url = toUrl(text);
  if (!url || parseVideoId(text)) return null;
  if (!/^https?:\/\//i.test(String(text).trim()) && url.pathname === '/') return null;
  url.protocol = 'https:';
  return url.href;
}

const watchUrl = (id) => `https://www.youtube.com/watch?v=${id}`;
const searchUrl = (query) => `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;

function isYouTubeUrl(text) {
  try {
    const { protocol, hostname } = new URL(text);
    return protocol === 'https:' && /(^|\.)(youtube\.com|google\.com)$/.test(hostname);
  } catch {
    return false;
  }
}

const OFFICIAL = /official\s*(music\s*)?(video|m\/?v)\b|官方.{0,8}(mv|音樂錄影帶|音乐录影带|完整版)|公式.{0,4}(mv|ミュージックビデオ)|공식.{0,4}(mv|뮤직비디오)/i;
// Channels of record companies, by the name; only counted when YouTube has verified the channel.
const LABEL = new RegExp(['唱片', '滾石', '滚石', '相信音樂', '相信音乐', '華研', '华研', '杰威爾', '杰威尔', '福茂', '海蝶', '種子音樂', '种子音乐', '豐華', '添翼', '亞神', '亚神', '何樂音樂', '環球音樂', '环球音乐', '華納音樂', '华纳音乐', '索尼音樂', '索尼音乐', '英皇娛樂', '寰亞', '寰宇音樂', '太陽娛樂', '豪記', '大信音樂', '愛貝克思', 'レコード', 'レコーズ', 'エイベックス', 'ポニーキャニオン', 'ビクターエンタテインメント',
  '\\brecords?\\b', '\\brecordings?\\b', 'universal music', 'sony music', 'warner (?:music|bros\\.? rec)', 'bin ?music', '\\bavex\\b', 'pony canyon', 'king ?records', 'nippon columbia', '\\bbmg\\b', '\\bemi\\b', 'seed ?music', 'him ?international', 'linfair', 'forward music', 'emperor entertainment', 'media asia',
  'smtown', 'hybe labels', 'jyp entertainment', 'yg entertainment', 'starshipTV', 'stone music', '1thek', 'genie music'].join('|'), 'i');
const text = (t) => t?.simpleText || (t?.runs || []).map((r) => r.text).join('');

// Songs from a results page, official music videos first.
function parseResults(html, query = '') {
  const start = html.indexOf('ytInitialData = ');
  const end = html.indexOf(';</script>', start);
  if (start < 0 || end < 0) throw new Error('No results in page');
  const songs = new Map();
  (function walk(node) {
    if (!node || typeof node !== 'object') return;
    const v = node.videoRenderer;
    if (v && isVideoId(v.videoId) && !songs.has(v.videoId)) {
      const title = text(v.title);
      const artist = JSON.stringify(v.ownerBadges || '').includes('VERIFIED_ARTIST');
      const verified = Boolean(v.ownerBadges);
      const titled = OFFICIAL.test(title);
      const official = titled && verified;
      const label = verified && LABEL.test(text(v.ownerText));
      songs.set(v.videoId, {
        id: v.videoId, title, channel: text(v.ownerText), duration: text(v.lengthText), official: official || label,
        rank: official ? 3 : titled || label ? 2 : artist && /\bm\/?v\b/i.test(title) ? 1 : 0,
      });
    }
    for (const child of Array.isArray(node) ? node : Object.values(node)) walk(child);
  })(JSON.parse(html.slice(start + 'ytInitialData = '.length, end)));
  const list = [...songs.values()];
  // Someone asking for a backing track does not want the MV on top.
  if (!/伴奏|karaoke|instrumental|ktv|カラオケ|노래방/i.test(query)) list.sort((a, b) => b.rank - a.rank);
  return list.map(({ rank, ...song }) => song);
}

module.exports = { toUrl, isVideoId, parseVideoId, parseWebUrl, watchUrl, searchUrl, isYouTubeUrl, parseResults };
