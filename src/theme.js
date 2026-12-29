'use strict';
// Every colour in the interface comes from two choices: accent and background.
(function (root) {
  const PRESETS = [
    ['#ff4fd0', '#0d0524'], ['#ffb938', '#120d1c'], ['#ff5d8f', '#1a0b14'], ['#3ddbd9', '#071a20'],
    ['#8ee35c', '#0d1710'], ['#ff7a45', '#141414'], ['#5b3fd6', '#f6f3ff'],
  ];
  const isColor = (c) => /^#[0-9a-f]{6}$/i.test(c);
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const mix = (a, b, share) => `#${rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * share).toString(16).padStart(2, '0')).join('')}`;
  const luminance = (hex) => rgb(hex).map((v) => v / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => {
    const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  const readable = (on) => (contrast('#ffffff', on) >= contrast('#101010', on) ? '#ffffff' : '#101010');
  // Moves a colour towards the text colour until it can be read on `on`.
  function legible(color, on, text) {
    for (let s = 0; s <= 1; s += 0.05) if (contrast(mix(color, text, s), on) >= 4.5) return mix(color, text, s);
    return text;
  }

  function palette({ accent, background }) {
    const text = readable(background);
    const panel = mix(background, text, 0.06);
    const raised = mix(background, text, 0.13);
    const on = raised;
    return {
      scheme: text === '#ffffff' ? 'dark' : 'light',
      bg: background, panel, raised, line: mix(background, text, 0.22), text,
      dim: legible(mix(text, background, 0.4), panel, text),
      gold: accent, ink: readable(accent), 'accent-text': legible(accent, panel, text),
      good: legible('#3fcf8a', on, text), high: legible('#ff7a6a', on, text), low: legible('#5fa8ff', on, text),
    };
  }

  function apply(theme, el) {
    const { scheme, ...colors } = palette(theme);
    el.style.colorScheme = scheme;
    for (const [name, value] of Object.entries(colors)) el.style.setProperty(`--${name}`, value);
  }

  const api = { PRESETS, isColor, contrast, palette, apply };
  if (typeof module !== 'undefined') module.exports = api;
  else root.theme = api;
})(globalThis);
