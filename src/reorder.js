'use strict';
// Lets a list be reordered by dragging (or with the arrow keys on) its grips.
(function (root) {
  // move(from, to) is called once, when the item is dropped somewhere else.
  root.reorderable = function (list, move) {
    const state = { dragging: false };
    list.addEventListener('pointerdown', (e) => {
      const grip = e.target.closest('.grip');
      if (!grip || e.button) return;
      e.preventDefault();
      const item = grip.closest('li');
      const from = [...list.children].indexOf(item);
      let y = e.clientY;
      state.dragging = true;
      item.classList.add('dragging');
      // The dragged item stays in the page and the others step around it, so
      // the browser never loses track of the finger.
      const settle = () => {
        const middle = (el) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
        while (item.nextElementSibling && y > middle(item.nextElementSibling)) list.insertBefore(item.nextElementSibling, item);
        while (item.previousElementSibling && y < middle(item.previousElementSibling)) list.insertBefore(item.previousElementSibling, item.nextElementSibling);
      };
      const scroller = list.scrollHeight > list.clientHeight + 1 ? list : document.scrollingElement;
      const timer = setInterval(() => {
        const box = scroller === list ? list.getBoundingClientRect() : { top: 0, bottom: innerHeight - 150 };
        const by = y < box.top + 40 ? -10 : y > box.bottom - 40 ? 10 : 0;
        if (by) { scroller.scrollTop += by; settle(); }
      }, 16);
      const follow = (ev) => { y = ev.clientY; settle(); };
      const drop = (ev) => {
        clearInterval(timer);
        window.removeEventListener('pointermove', follow);
        window.removeEventListener('pointerup', drop);
        window.removeEventListener('pointercancel', drop);
        item.classList.remove('dragging');
        state.dragging = false;
        const to = [...list.children].indexOf(item);
        if (to !== from) move(from, to);
      };
      window.addEventListener('pointermove', follow);
      window.addEventListener('pointerup', drop);
      window.addEventListener('pointercancel', drop);
    });
    list.addEventListener('keydown', (e) => {
      const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
      if (!by || !e.target.closest('.grip')) return;
      e.preventDefault();
      const from = [...list.children].indexOf(e.target.closest('li'));
      if (list.children[from + by]) move(from, from + by);
    });
    return state;
  };
})(globalThis);
