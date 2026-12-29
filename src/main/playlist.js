'use strict';

let counter = 0;
const uid = () => `${Date.now().toString(36)}-${(counter++).toString(36)}`;

class Playlist {
  constructor(queue = []) {
    this.current = null;
    this.queue = (Array.isArray(queue) ? queue : [])
      .filter((s) => s && /^[\w-]{11}$/.test(s.id))
      .map((s) => ({ uid: uid(), id: s.id, title: String(s.title || s.id) }));
  }

  add(id, title) {
    const song = { uid: uid(), id, title: title || id };
    this.queue.push(song);
    return song;
  }

  remove(songUid) { this.queue = this.queue.filter((s) => s.uid !== songUid); }

  // "插播": move a queued song to the front.
  bump(songUid) {
    const i = this.queue.findIndex((s) => s.uid === songUid);
    if (i > 0) this.queue.unshift(...this.queue.splice(i, 1));
  }

  next() {
    this.current = this.queue.shift() || null;
    return this.current;
  }

  rename(id, title) {
    for (const s of [this.current, ...this.queue]) if (s && s.id === id) s.title = title;
  }
}

module.exports = { Playlist };
