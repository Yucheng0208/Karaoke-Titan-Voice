'use strict';
// The time and date on the screen, in the way the user chose.
(function (root) {
  const two = (n) => String(n).padStart(2, '0');
  const parts = (d) => [d.getFullYear(), two(d.getMonth() + 1), two(d.getDate())];
  const DATES = {
    none: () => '',
    slash: (d) => parts(d).join('/'),
    dash: (d) => parts(d).join('-'),
    dmy: (d) => parts(d).reverse().join('/'),
    mdy: (d) => { const [y, m, day] = parts(d); return `${m}/${day}/${y}`; },
    short: (d, language) => d.toLocaleDateString(language, { month: 'short', day: 'numeric', weekday: 'short' }),
    long: (d, language) => d.toLocaleDateString(language, { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }),
    roc: (d) => `民國 ${d.getFullYear() - 1911} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日`,
  };
  const PLACES = ['right', 'left', 'marquee'];
  const HOURS = { 24: 'h23', 12: 'h12' };

  const date = (d, kind, language) => (Object.hasOwn(DATES, kind) ? DATES[kind](d, language) : '');
  const time = (d, hours, language) => d.toLocaleTimeString(language, { hour: hours === '12' ? 'numeric' : '2-digit', minute: '2-digit', hourCycle: HOURS[hours] || 'h23' });
  const line = (d, { clockDate, clockHours }, language) => [date(d, clockDate, language), time(d, clockHours, language)].filter(Boolean).join('  ');

  const api = { DATES: Object.keys(DATES), HOURS: Object.keys(HOURS), PLACES, date, time, line };
  if (typeof module !== 'undefined') module.exports = api;
  else root.clockFace = api;
})(globalThis);
