'use strict';
// Messages with sound in them: a JSON part, then the samples as they are.
(function (root) {
  function pack(message) {
    const arrays = [];
    const json = JSON.stringify(message, (_k, v) => (ArrayBuffer.isView(v) ? { $samples: arrays.push(v) - 1, length: v.length } : v));
    const head = new TextEncoder().encode(json), start = 4 + Math.ceil(head.length / 4) * 4;
    const out = new Uint8Array(start + arrays.reduce((sum, a) => sum + a.length * 4, 0)).fill(32);
    new DataView(out.buffer).setUint32(0, start, true);
    out.set(head, 4);
    let at = start;
    for (const a of arrays) { new Float32Array(out.buffer, at, a.length).set(a); at += a.length * 4; }
    return out;
  }

  function unpack(buffer) {
    const bytes = new Uint8Array(buffer).slice(); // aligned, and not shared
    let at = new DataView(bytes.buffer).getUint32(0, true);
    return JSON.parse(new TextDecoder().decode(bytes.subarray(4, at)), (_k, v) => {
      if (!v || typeof v !== 'object' || v.$samples === undefined) return v;
      const samples = new Float32Array(bytes.buffer.slice(at, at + v.length * 4));
      at += v.length * 4;
      return samples;
    });
  }
  if (typeof module === 'object') module.exports = { pack, unpack }; else root.packing = { pack, unpack };
})(globalThis);
