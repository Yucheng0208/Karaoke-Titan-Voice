'use strict';
const { isVideoId, parseWebUrl } = require('./youtube.js');

let counter = 0;
const uid = () => `${Date.now().toString(36)}-${(counter++).toString(36)}`;

// A song is a YouTube video ({ id }), a file in the user's own folder
// ({ file }) or a page on another site ({ url }). One from an imported list may
// only have a name so far ({ find }, its length in seconds or 0).
class Playlist {
  constructor(saved = []) {
    this.current = null;
    this.queue = [];
    for (const s of Array.isArray(saved) ? saved : []) {
      if (s && (isVideoId(s.id) || (typeof s.file === 'string' && s.file) || (s.url && parseWebUrl(s.url)) || (Number.isFinite(s.find) && s.title))) this.add(s);
    }
  }

  // Songs of an imported list (`list`) play when nobody asks for anything: a
  // song picked by hand goes in front of those at the end.
  add({ id, file, url, find, list, title, by, channel }) {
    const song = { uid: uid(), ...(id ? { id } : file ? { file } : url ? { url } : { find }), title: String(title || id || file || new URL(url).hostname).slice(0, 200) };
    if (channel) song.channel = String(channel).slice(0, 100);
    if (by) song.by = String(by).slice(0, 30);
    let at = this.queue.length;
    if (list) song.list = true;
    else while (at > 0 && this.queue[at - 1].list) at--;
    this.queue.splice(at, 0, song);
    return song;
  }

  remove(songUid) { this.queue = this.queue.filter((s) => s.uid !== songUid); }

  // "插播": move a queued song to the front.
  bump(songUid) { this.move(songUid, 0); }

  move(songUid, to) {
    const i = this.queue.findIndex((s) => s.uid === songUid);
    if (i >= 0 && Number.isInteger(to) && to >= 0) this.queue.splice(to, 0, ...this.queue.splice(i, 1));
  }

  next() {
    this.current = this.queue.shift() || null;
    return this.current;
  }

  rename(songUid, title) {
    for (const s of [this.current, ...this.queue]) if (s && s.uid === songUid && title) s.title = String(title).slice(0, 200);
  }

  save() { return this.queue.map(({ id, file, url, find, list, title, by, channel }) => ({ id, file, url, find, list, title, by, channel })); }
}

module.exports = { Playlist };
