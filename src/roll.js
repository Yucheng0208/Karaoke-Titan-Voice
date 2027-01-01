// A line that is too long runs through to its last letter, and then starts again.
(function (root) {
  const SPEED = 62; // px a second, at 16px letters
  const watched = new WeakMap();

  function measure(el) {
    const it = watched.get(el), { inner } = it;
    const room = el.clientWidth, width = inner.offsetWidth, key = `${inner.textContent} ${room} ${width}`;
    if (key === it.key) return;
    it.key = key;
    it.run?.cancel();
    it.run = null;
    it.pass = 0;
    if (!room || width <= room + 1) return;
    // It stands for a moment, leaves on the left and comes in again from the right.
    const pace = SPEED * parseFloat(getComputedStyle(el).fontSize) / 16, ms = ((width + room) / pace) * 1000, all = ms + 1800;
    it.pass = 1800 + (width / pace) * 1000;
    it.run = inner.animate([
      { transform: 'none', offset: 0 }, { transform: 'none', offset: 1800 / all },
      { transform: `translateX(${-width}px)`, offset: (1800 + (width / pace) * 1000) / all, easing: 'step-end' },
      { transform: `translateX(${room}px)`, offset: (1800 + (width / pace) * 1000) / all }, { transform: 'none', offset: 1 },
    ], { duration: all, iterations: Infinity });
  }

  function roll(el, text) {
    let it = watched.get(el);
    if (!it) {
      it = { inner: document.createElement('span') };
      it.inner.style.cssText = 'display:inline-block;white-space:nowrap;';
      Object.assign(el.style, { overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'clip' });
      el.replaceChildren(it.inner);
      watched.set(el, it);
      const seen = new ResizeObserver(() => measure(el));
      seen.observe(el);
      seen.observe(it.inner);
    }
    if (it.inner.textContent !== text) it.inner.textContent = text;
    measure(el);
    return it.pass || 0; // how long it takes to its last letter
  }

  root.ktvRoll = roll;
})(globalThis);
