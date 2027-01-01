'use strict';
// Styles of sound: what bass, mid and treble (dB) each sets, and the one that listens.
(function (root) {
  const STYLES = {
    flat: [0, 0, 0], auto: [0, 0, 0], pop: [2, 1, 2.5], rock: [4.5, -1.5, 3.5], ballad: [1, 2, -1.5], jazz: [3, 0.5, 1.5],
    dance: [6.5, -2, 3], hiphop: [7, 0, 1.5], folk: [-1.5, 2, 1.5], classical: [1.5, -0.5, 2],
  };
  // How a well balanced recording divides its power, in dB against the middle.
  const USUAL = { bass: 0, treble: -15 }, MOST = 5;

  // The correction for a song from the power it had so far in each band: half the way to
  // the usual balance, so that it keeps its character.
  function balance({ bass, mid, treble }) {
    if (!(mid > 0)) return { bass: 0, treble: 0 };
    const towards = (power, usual) => {
      const gain = (usual - 10 * Math.log10(Math.max(power / mid, 1e-6))) / 2;
      return Math.max(-MOST, Math.min(MOST, Math.round(gain * 10) / 10));
    };
    return { bass: towards(bass, USUAL.bass), treble: towards(treble, USUAL.treble) };
  }

  const api = { STYLES, balance };
  if (typeof module !== 'undefined') module.exports = api;
  root.ktvStyles = api;
})(globalThis);
