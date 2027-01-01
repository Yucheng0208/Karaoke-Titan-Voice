'use strict';
// The time and date on the screen, in the way the user chose and by the calendar of the
// place: the years of the Republic or of an emperor, the lunar date, and its festivals.
(function (root) {
  const two = (n) => String(n).padStart(2, '0');
  const parts = (d) => [d.getFullYear(), two(d.getMonth() + 1), two(d.getDate())];
  const withDay = (d, language, weekday, text) => (weekday ? `${text} ${d.toLocaleDateString(language, { weekday: 'short' })}` : text);
  // Each: date, language, whether with the weekday. Empty where a country has no such thing.
  const DATES = {
    none: () => '',
    slash: (d, language, day) => withDay(d, language, day, parts(d).join('/')),
    dash: (d, language, day) => withDay(d, language, day, parts(d).join('-')),
    dmy: (d, language, day) => withDay(d, language, day, parts(d).reverse().join('/')),
    mdy: (d, language, day) => { const [y, m, n] = parts(d); return withDay(d, language, day, `${m}/${n}/${y}`); },
    short: (d, language, day) => d.toLocaleDateString(language, { month: 'short', day: 'numeric', ...(day && { weekday: 'short' }) }),
    long: (d, language, day) => d.toLocaleDateString(language, { year: 'numeric', month: 'long', day: 'numeric', ...(day && { weekday: 'long' }) }),
    roc: (d, language, day) => ({
      'zh-TW': () => `民國 ${d.getFullYear() - 1911} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日${day ? ` ${d.toLocaleDateString(language, { weekday: 'long' })}` : ''}`,
      ja: () => d.toLocaleDateString('ja-JP-u-ca-japanese', { era: 'long', year: 'numeric', month: 'long', day: 'numeric', ...(day && { weekday: 'short' }) }),
    }[language]?.() || ''),
  };
  const PLACES = ['right', 'left', 'marquee'];
  const HOURS = { 24: 'h23', 12: 'h12' };

  // --- The lunar calendar, where people use it ---------------------------------
  const MOON = { 'zh-TW': 'chinese', 'zh-HK': 'chinese', 'zh-CN': 'chinese', vi: 'chinese', ko: 'dangi', ja: 'dangi' };
  const STEMS = ['甲乙丙丁戊己庚辛壬癸', ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý']];
  const BRANCHES = ['子丑寅卯辰巳午未申酉戌亥', ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi']];
  const MONTHS = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'], DIGITS = '一二三四五六七八九十';
  const ofTen = (n) => (n <= 10 ? `初${DIGITS[n - 1]}` : n < 20 ? `十${DIGITS[n - 11]}` : n === 20 ? '二十' : n < 30 ? `廿${DIGITS[n - 21]}` : '三十');
  const formats = {};

  // Years from 2025 on: the first day (MMDD), the leap month, and a bit for each month of 30
  // days, in base 36. Worked out from new moons and solar terms (Meeus) for UTC+8, and equal to
  // two published calendars on every day; browsers miss the new year of 2027 and 2030 by one day.
  const CHINA = ('3l.6.432 61.0.42k 5q.0.570 3i.5.5ra 5x.0.59i 5n.0.28k 3f.3.2ne 5v.0.3q2 3n.b.1ul 63.0.1ui 5s.0.42i 3k.6.56z 5z.0.56y 5o.0.59g 3g.5.5ec 5w.0.4hg 5l.0.256 ' +
      '3e.2.1uj 5u.0.1ti 3m.7.42f 61.0.42e 5q.0.47e 3i.5.4h1 5y.0.2p0 5m.0.4ac 3f.3.246 5v.0.3n2 5l.8.1tb 63.0.1ta 5s.0.2hi 3k.6.2mi 5z.0.5sa 5o.0.2n8 3g.4.48c ' +
      '5w.0.47w 5m.0.3mk 3d.3.4z2 5t.0.4z0 3l.7.591 61.0.590 5p.0.5e2 3i.5.28l 5y.0.250 5n.0.44a 3f.4.21p').split(' ');
  const VIETNAM = { 2029: '5x.0.59g', 2030: '5m.0.5ec', 2031: '3f.3.296', 2032: '5v.0.256', 2034: '63.0.1tm', 2037: '5z.0.4ei', 2038: '5o.0.4h0', 2039: '3g.5.5ea', 2041: '5l.0.24a', 2049: '5m.0.4a4', 2051: '5v.0.226', 2052: '5l.8.1ta', 2053: '62.0.4z2', 2056: '5z.0.5e2', 2057: '5o.0.28k', 2058: '3g.4.48a', 2059: '5w.0.47u', 2060: '5m.0.21o', 2062: '5t.0.4yy', 2065: '5p.0.5d6' }; // where UTC+7 makes a difference
  const DAY = 864e5;

  // { year, month, leap, day }, or null where no lunar calendar is used.
  function moon(d, language) {
    const calendar = MOON[language];
    if (!calendar) return null;
    const today = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    for (let year = d.getFullYear(); calendar === 'chinese' && year >= d.getFullYear() - 1; year--) {
      const row = (language === 'vi' && VIETNAM[year]) || CHINA[year - 2025];
      if (!row) break;
      const [first, leapMonth, bits] = row.split('.').map((x) => parseInt(x, 36));
      let day = (today - Date.UTC(year, Math.floor(first / 100) - 1, first % 100)) / DAY + 1;
      if (day < 1) continue;
      for (let i = 0, month = 1, leap = false; i < (leapMonth ? 13 : 12); i++) {
        const length = 29 + ((bits >> (12 - i)) & 1);
        if (day <= length) return { year, month, leap, day };
        day -= length;
        if (month === leapMonth && !leap) leap = true; else { leap = false; month++; }
      }
    }
    // Korea and Japan (UTC+9), and other years.
    formats[calendar] ||= new Intl.DateTimeFormat(`en-u-ca-${calendar}`, { year: 'numeric', month: 'numeric', day: 'numeric' });
    const found = Object.fromEntries(formats[calendar].formatToParts(d).map(({ type, value }) => [type, value]));
    const month = parseInt(found.month, 10), day = Number(found.day), year = Number(found.relatedYear);
    return month && day && year ? { year, month, leap: /\D/.test(found.month), day } : null; // null too where the system lacks it
  }

  function lunar(d, language) {
    const m = moon(d, language);
    if (!m) return '';
    const name = (k) => STEMS[k][(m.year - 4) % 10] + (k ? ' ' : '') + BRANCHES[k][(m.year - 4) % 12];
    if (language === 'ko') return `음력 ${m.leap ? '윤' : ''}${m.month}월 ${m.day}일`;
    if (language === 'ja') return `旧暦${m.leap ? '閏' : ''}${m.month}月${m.day}日`;
    if (language === 'vi') return `${m.day}/${m.month}${m.leap ? ' nhuận' : ''} âm lịch, ${name(1)}`;
    const simple = language === 'zh-CN';
    return `${simple ? '农历' : '農曆'}${name(0)}年${m.leap ? (simple ? '闰' : '閏') : ''}${MONTHS[m.month - 1]}月${ofTen(m.day)}`;
  }

  // The festival of the day where the language is spoken, or ''.
  const CHINESE = ['zh-TW', 'zh-HK', 'zh-CN'], CHRISTMAS = ['zh-HK', 'en', 'ja', 'ko', 'es', 'fr', 'de', 'pt'];
  function festival(d, language) {
    const month = d.getMonth() + 1, day = d.getDate(), m = moon(d, language);
    if (m && language !== 'ja') {
      if (m.month === 1 && !m.leap && m.day <= (CHINESE.includes(language) ? 5 : 3)) return 'lunarNewYear';
      const next = moon(new Date(d.getFullYear(), d.getMonth(), day + 1, 12), language);
      if (next.month === 1 && next.day === 1 && !next.leap) return 'lunarEve';
      if (m.month === 8 && m.day === 15 && !m.leap) return 'midAutumn';
    }
    if (month === 1 && day === 1) return 'newYear';
    if (month === 12 && (day === 24 || day === 25) && CHRISTMAS.includes(language)) return 'christmas';
    return '';
  }

  const date = (d, kind, language, weekday) => (Object.hasOwn(DATES, kind) ? DATES[kind](d, language, weekday) : '');
  const time = (d, hours, language, seconds) => d.toLocaleTimeString(language, { hour: hours === '12' ? 'numeric' : '2-digit', minute: '2-digit', ...(seconds && { second: '2-digit' }), hourCycle: HOURS[hours] || 'h23' });
  // A format that this language does not have gives way to the short one.
  const line = (d, { clockDate, clockHours, clockSeconds, clockWeekday, clockLunar }, language) => [
    date(d, clockDate, language, clockWeekday) || (clockDate === 'none' ? (clockWeekday ? d.toLocaleDateString(language, { weekday: 'long' }) : '') : date(d, 'short', language, clockWeekday)),
    clockLunar ? lunar(d, language) : '', time(d, clockHours, language, clockSeconds)].filter(Boolean).join('  ');

  const api = { DATES: Object.keys(DATES), HOURS: Object.keys(HOURS), PLACES, MOON, date, time, line, lunar, festival };
  if (typeof module !== 'undefined') module.exports = api;
  else root.clockFace = api;
})(globalThis);
