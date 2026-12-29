'use strict';
// On the search page, clicking a video queues it instead of opening it.
const { ipcRenderer } = require('electron');

function videoId(href) {
  try {
    const url = new URL(href, location.href);
    if (url.hostname !== location.hostname) return null;
    const id = url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/shorts\/([^/]+)/)?.[1];
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

function titleOf(link) {
  const card = link.closest('ytd-video-renderer, ytd-rich-item-renderer, ytd-compact-video-renderer, yt-lockup-view-model') || link;
  const el = card.querySelector('#video-title, h3');
  return (el?.getAttribute('title') || el?.textContent || link.title || '').trim();
}

let toastTimer;
function toast(text) {
  let el = document.getElementById('ktv-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'ktv-toast';
    Object.assign(el.style, {
      position: 'fixed', left: '50%', bottom: '32px', transform: 'translateX(-50%)', zIndex: '2147483647',
      padding: '12px 20px', borderRadius: '8px', background: '#ffb938', color: '#1c1200',
      font: '600 15px -apple-system, "PingFang TC", sans-serif', maxWidth: '80vw',
    });
    document.documentElement.append(el);
  }
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2000);
}

window.addEventListener('click', (e) => {
  if (e.button !== 0) return;
  const link = e.composedPath().find((n) => n instanceof HTMLAnchorElement && n.href);
  const id = link && videoId(link.href);
  if (!id) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const title = titleOf(link);
  ipcRenderer.send('search:pick', id, title);
  toast(`已點歌：${title || id}`);
}, true);
