'use strict';
// Lyrics as YouTube Music shows them: search for the song, open its lyrics tab.
// The interface is not documented and may change; then there is simply nothing found.

const API = 'https://music.youtube.com/youtubei/v1';
const SONGS = 'EgWKAQIIAWoMEA4QChADEAQQCRAF'; // search for songs only, no videos
const WEB = () => ({ clientName: 'WEB_REMIX', clientVersion: `1.${new Date().toISOString().slice(0, 10).replaceAll('-', '')}.01.00` });
// Only the client for phones gets the times of the lines.
const TIMED = () => ({ clientName: 'ANDROID_MUSIC', clientVersion: '7.21.50' });

function find(node, name, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (!Array.isArray(node) && name in node) out.push(node[name]);
  for (const v of Object.values(node)) find(v, name, out);
  return out;
}
const words = (t) => (t?.runs || []).map((r) => r.text).join('');
const seconds = (clock) => (/^\d+(:\d\d)+$/.test(clock) ? clock.split(':').reduce((sum, n) => sum * 60 + Number(n), 0) : 0);

// [{ id, trackName, artistName, albumName, duration }]
function songsIn(data) {
  return find(data, 'musicResponsiveListItemRenderer').map((item) => {
    const [title, about] = (item.flexColumns || []).map((c) => c.musicResponsiveListItemFlexColumnRenderer?.text);
    const parts = words(about).split(' • ').map((p) => p.trim());
    const at = parts.findIndex((p) => seconds(p));
    return {
      id: item.playlistItemData?.videoId || find(title, 'videoId')[0], trackName: words(title), duration: seconds(parts[at] || ''),
      artistName: parts[Math.max(0, at - 2)] || '', albumName: at >= 2 ? parts[at - 1] : '',
    };
  }).filter((s) => /^[\w-]{11}$/.test(s.id) && s.trackName);
}

const stamp = (ms) => `[${String(Math.floor(ms / 60000)).padStart(2, '0')}:${((ms % 60000) / 1000).toFixed(2).padStart(5, '0')}]`;

// { synced } as LRC text, { plain } without times, or null.
function lyricsIn(data) {
  const timed = find(data, 'timedLyricsData')[0];
  if (Array.isArray(timed) && timed.length) {
    const rows = timed.map((l) => ({ text: String(l.lyricLine || '').replace(/[♪\r\n[\]<>]/g, ' ').trim(), at: Number(l.cueRange?.startTimeMilliseconds ?? NaN) }));
    if (rows.every((r) => Number.isFinite(r.at))) return { synced: rows.map((r) => stamp(Math.floor(r.at / 10) * 10) + r.text).join('\n') };
    return { plain: rows.map((r) => r.text).join('\n') };
  }
  const plain = words(find(data, 'musicDescriptionShelfRenderer')[0]?.description);
  return plain ? { plain } : null;
}

// What YouTube Music has for a song; choose(songs) puts those that are this song first.
async function musicLyrics({ queries, id, title, language }, choose, fetch) {
  const signal = AbortSignal.timeout(9000);
  const ask = async (path, client, body) => {
    const res = await fetch(`${API}/${path}?prettyPrint=false`, {
      method: 'POST', signal, headers: { 'content-type': 'application/json', origin: 'https://music.youtube.com' },
      body: JSON.stringify({ context: { client: { ...client, hl: language || 'en' } }, ...body }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  };
  let songs = [];
  for (const query of queries.slice(0, 2)) {
    songs = choose(songsIn(await ask('search', WEB(), { query, params: SONGS })));
    if (songs.length) break;
  }
  // A video can have a lyrics tab too.
  if (id) songs = [...songs.slice(0, 2), { id, trackName: title, artistName: '', albumName: '', duration: 0 }];
  let plain = null;
  for (const song of songs.slice(0, 3)) {
    const next = await ask('next', WEB(), { videoId: song.id, isAudioOnly: true });
    const tab = find(next, 'browseId').find((b) => /^MPLYt/.test(b));
    const lyrics = tab && lyricsIn(await ask('browse', TIMED(), { browseId: tab }));
    if (lyrics?.synced) return { ...song, ...lyrics };
    plain ||= lyrics ? { ...song, ...lyrics } : null;
  }
  return plain;
}

module.exports = { musicLyrics, songsIn, lyricsIn };
