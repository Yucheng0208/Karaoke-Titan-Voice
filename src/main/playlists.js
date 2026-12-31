'use strict';
// Reads public playlists from their own web pages: YouTube, Spotify, Apple Music.
// Only names are taken from the last two; YouTube is searched for the videos.
const { isVideoId, toUrl } = require('./youtube.js');
const { songKey } = require('./lyrics.js');

const MOST = 500; // songs

// What a pasted link points at, or null when it is no playlist.
function parsePlaylist(text) {
  const uri = /^spotify:(playlist|album):(\w+)$/.exec(String(text).trim());
  if (uri) return { site: 'spotify', kind: uri[1], id: uri[2] };
  const url = toUrl(text);
  if (!url) return null;
  const host = url.hostname.toLowerCase(), parts = url.pathname.split('/').filter(Boolean);
  if (/^((www|m|music)\.)?youtube\.com$|^youtu\.be$/.test(host)) {
    const id = url.searchParams.get('list');
    // Mixes and the private lists of an account have no page of their own.
    return id && /^[\w-]{10,}$/.test(id) && !/^RD/.test(id) ? { site: 'youtube', id } : null;
  }
  if (host === 'open.spotify.com') {
    const at = parts.findIndex((p) => p === 'playlist' || p === 'album');
    return at >= 0 && /^\w+$/.test(parts[at + 1] || '') ? { site: 'spotify', kind: parts[at], id: parts[at + 1] } : null;
  }
  if (/^(embed\.)?music\.apple\.com$/.test(host)) {
    const [country, kind, ...rest] = parts, id = rest.at(-1);
    // A link to one song of an album names that song too.
    let path;
    try { path = rest.map((p) => encodeURIComponent(decodeURIComponent(p))).join('/'); } catch { return null; }
    return /^[a-z]{2}$/.test(country || '') && ['playlist', 'album'].includes(kind) && /^[\w.-]+$/.test(id || '')
      ? { site: 'apple', url: `https://music.apple.com/${country}/${kind}/${path}` } : null;
  }
  return null;
}

function walk(node, visit) {
  if (!node || typeof node !== 'object') return;
  visit(node);
  for (const child of Array.isArray(node) ? node : Object.values(node)) walk(child, visit);
}
const between = (html, start, end) => {
  const a = html.indexOf(start), b = html.indexOf(end, a + start.length);
  if (a < 0 || b < 0) throw new Error('Not in the page');
  return html.slice(a + start.length, b);
};
const words = (t) => t?.content || t?.simpleText || (t?.runs || []).map((r) => r.text).join('');

function youtubeSongs(data) {
  const songs = [];
  let more = null;
  walk(data, (node) => {
    const now = node.lockupViewModel, old = node.playlistVideoRenderer;
    if (now && isVideoId(now.contentId)) {
      const about = now.metadata?.lockupMetadataViewModel;
      songs.push({ id: now.contentId, title: words(about?.title), channel: words(about?.metadata?.contentMetadataViewModel?.metadataRows?.[0]?.metadataParts?.[0]?.text) });
    } else if (old && isVideoId(old.videoId)) {
      if (old.isPlayable !== false) songs.push({ id: old.videoId, title: words(old.title), channel: words(old.shortBylineText) });
    }
    // The one right after the songs; a later one is for suggestions.
    more ||= songs.length ? node.continuationCommand?.token || null : null;
  });
  return { songs, more };
}

async function fromYouTube({ id }, fetch) {
  const html = await page(fetch, `https://www.youtube.com/playlist?list=${id}`);
  const data = JSON.parse(between(html, 'ytInitialData = ', ';</script>'));
  let { songs, more } = youtubeSongs(data);
  const version = /"INNERTUBE_CONTEXT_CLIENT_VERSION":"([\d.]+)"/.exec(html)?.[1];
  const seen = new Set(songs.map((s) => s.id));
  while (more && version && songs.length < MOST) {
    let next;
    try {
      const res = await fetch('https://www.youtube.com/youtubei/v1/browse?prettyPrint=false', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ context: { client: { clientName: 'WEB', clientVersion: version } }, continuation: more }),
      });
      next = youtubeSongs(await res.json());
    } catch { break; } // what was read so far is still good
    const fresh = next.songs.filter((s) => !seen.has(s.id) && seen.add(s.id));
    if (!fresh.length) break;
    songs.push(...fresh);
    more = next.more;
  }
  return { title: data.metadata?.playlistMetadataRenderer?.title, songs };
}

async function fromSpotify({ kind, id }, fetch) {
  const html = await page(fetch, `https://open.spotify.com/embed/${kind}/${id}`);
  const data = JSON.parse(between(html, '<script id="__NEXT_DATA__" type="application/json">', '</script>'));
  let title = '', list = [];
  walk(data, (node) => { if (!list.length && Array.isArray(node.trackList)) { list = node.trackList; title = node.name || node.title; } });
  return { title, songs: list.map((s) => ({ title: s.title, channel: s.subtitle, seconds: s.duration / 1000 })) };
}

async function fromApple({ url }, fetch) {
  const html = await page(fetch, url);
  const data = JSON.parse(between(html, '<script type="application/json" id="serialized-server-data">', '</script>'));
  const songs = [];
  walk(data, (node) => {
    if (typeof node.title === 'string' && typeof node.artistName === 'string' && node.duration > 0) songs.push({ title: node.title, channel: node.artistName, seconds: node.duration / 1000 });
  });
  const title = /<meta property="og:title" content="([^"]*)"/.exec(html)?.[1] || '';
  return { title: title.replace(/ on Apple Music$/, '').replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"'), songs };
}

async function page(fetch, url) {
  const res = await fetch(url, { headers: { 'accept-language': 'zh-TW,en;q=0.5' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

// { title, songs: [{ id, title, channel }] }, or { title, channel, seconds } where
// the video still has to be found. Throws when there is nothing to read.
async function readPlaylist(from, fetch) {
  const { title, songs } = await { youtube: fromYouTube, spotify: fromSpotify, apple: fromApple }[from.site](from, fetch);
  const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  const list = songs.map((s) => ({ ...s, title: clean(s.title), channel: clean(s.channel) })).filter((s) => s.title).slice(0, MOST);
  if (!list.length) throw new Error('No songs in the playlist');
  return { title: clean(title).slice(0, 100), songs: list };
}

const secondsOf = (text) => String(text || '').split(':').reduce((sum, part) => sum * 60 + Number(part), 0);

// The search result that is the wanted song: named like it and about as long.
// The results come with the best kind of video first. Null when none is alike:
// skipping a song is better than playing a wrong one.
function pickVideo({ title, channel, seconds }, found) {
  const name = songKey(String(title).replace(/\s*[(（[【].*$|\s+-\s+.*$/, '')) || songKey(title);
  const singers = String(channel || '').split(/[,&、]|\s+(?:feat|ft)\.?\s+/i).map(songKey).filter(Boolean);
  const score = (s) => {
    const about = songKey(`${s.title} ${s.channel}`), length = secondsOf(s.duration);
    return (songKey(s.title).includes(name) ? 4 : 0) + (singers.some((who) => about.includes(who)) ? 2 : 0)
      - (seconds && length && Math.abs(length - seconds) > 150 ? 3 : 0) + (s.file ? 1 : s.official ? 0.5 : 0);
  };
  const [best] = found.map((s) => [score(s), s]).sort((a, b) => b[0] - a[0]);
  return best && best[0] >= 2 ? best[1] : null;
}

module.exports = { parsePlaylist, readPlaylist, pickVideo };
