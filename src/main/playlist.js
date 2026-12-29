'use strict';
const { isVideoId, parseWebUrl } = require('./youtube.js');

let counter = 0;
const uid = () => `${Date.now().toString(36)}-${(counter++).toString(36)}`;

// A song is a YouTube video ({ id }), a file in the user's own folder
// ({ file }) or a page on another site ({ url }).
class Playlist {
  constructor(saved = []) {
    this.current = null;
    this.queue = [];
    for (const s of Array.isArray(saved) ? saved : []) {
      if (s && (isVideoId(s.id) || (typeof s.file === 'string' && s.file) || (s.url && parseWebUrl(s.url)))) this.add(s);
    }
  }

  add({ id, file, url, title, by, channel }) {
    const song = { uid: uid(), ...(id ? { id } : file ? { file } : { url }), title: String(title || id || file || new URL(url).hostname).slice(0, 200) };
    if (channel) song.channel = String(channel).slice(0, 100);
    if (by) song.by = String(by).slice(0, 30);
    this.queue.push(song);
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

  save() { return this.queue.map(({ id, file, url, title, by, channel }) => ({ id, file, url, title, by, channel })); }
}

module.exports = { Playlist };
