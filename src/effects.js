'use strict';
// Party effects: which recording plays with each, and whether its name is shown.
// party.js draws them.
(function (root) {
  const EFFECTS = {
    cheer: { icon: 'fa-star', sound: 'cheer' },
    encore: { icon: 'fa-repeat', sound: 'cheer', shout: 'fxEncore' },
    laugh: { icon: 'fa-face-laugh-squint', sound: 'laugh' },
    drum: { icon: 'fa-drum', sound: 'drum' },
    cymbal: { icon: 'fa-record-vinyl', sound: 'cymbal' },
    tambourine: { icon: 'fa-drum-steelpan', sound: 'tambourine' },
    horn: { icon: 'fa-bullhorn', sound: 'horn' },
    fireworks: { icon: 'fa-burst', sound: 'fireworks' },
    hearts: { icon: 'fa-heart' },
    boo: { icon: 'fa-thumbs-down', sound: 'boo' },
    crickets: { icon: 'fa-bug', sound: 'crickets' },
    rooster: { icon: 'fa-crow', sound: 'rooster' },
  };
  if (typeof module !== 'undefined') module.exports = { EFFECTS };
  else root.EFFECTS = EFFECTS;
})(globalThis);
