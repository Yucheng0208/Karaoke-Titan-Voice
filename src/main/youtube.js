'use strict';

const ID = /^[\w-]{11}$/;

// Accepts watch, youtu.be, shorts, live and embed links; returns null otherwise.
function parseVideoId(text) {
  let url;
  try {
    const s = String(text).trim();
    url = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/^(www|m|music)\./, '');
  let id = null;
  if (host === 'youtu.be') id = url.pathname.split('/')[1];
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const [, kind, value] = url.pathname.split('/');
    id = kind === 'watch' ? url.searchParams.get('v')
      : ['shorts', 'live', 'embed'].includes(kind) ? value : null;
  }
  return id && ID.test(id) ? id : null;
}

const watchUrl = (id) => `https://www.youtube.com/watch?v=${id}`;

function searchUrl(query, preferKaraoke) {
  const q = preferKaraoke && !/ktv|伴奏|karaoke|instrumental/i.test(query) ? `${query} KTV 伴奏` : query;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
}

// Hosts the embedded views may navigate to (consent pages live on these too).
function isAllowedUrl(text) {
  try {
    const { protocol, hostname } = new URL(text);
    return protocol === 'https:' && /(^|\.)(youtube\.com|google\.com)$/.test(hostname);
  } catch {
    return false;
  }
}

module.exports = { parseVideoId, watchUrl, searchUrl, isAllowedUrl };
