'use strict';
const test = require('node:test');
const assert = require('node:assert');
const clock = require('../src/clockface.js');

test('the time in 24 and 12 hours, and the date in every format', () => {
  const d = new Date(2027, 0, 1, 15, 5), night = new Date(2027, 0, 1, 0, 5);
  assert.strictEqual(clock.time(d, '24', 'zh-TW'), '15:05');
  assert.strictEqual(clock.time(night, '24', 'en'), '00:05');
  assert.match(clock.time(d, '12', 'zh-TW'), /^下午\s?0?3:05$/);
  assert.match(clock.time(night, '12', 'en'), /^12:05\sAM$/);
  assert.deepStrictEqual(['none', 'slash', 'dash', 'dmy', 'mdy', 'roc'].map((k) => clock.date(d, k, 'zh-TW')),
    ['', '2027/01/01', '2027-01-01', '01/01/2027', '01/01/2027', '民國 116 年 1 月 1 日']);
  assert.match(clock.date(d, 'short', 'zh-TW'), /^1月1日$/);
  assert.match(clock.date(d, 'long', 'en'), /^January 1, 2027$/);
  assert.strictEqual(clock.line(d, { clockDate: 'slash', clockHours: '24' }, 'zh-TW'), '2027/01/01  15:05');
  // After midnight it is the next day.
  assert.strictEqual(clock.line(new Date(2027, 0, 1, 15, 5, 9), { clockDate: 'none', clockHours: '24', clockSeconds: true }, 'zh-TW'), '15:05:09');
  assert.strictEqual(clock.line(new Date(2027, 0, 2, 0, 0), { clockDate: 'slash', clockHours: '24' }, 'zh-TW'), '2027/01/02  00:00');
});

test('the weekday, the lunar date and the years of the place', () => {
  const d = new Date(2027, 1, 6, 12);
  assert.match(clock.date(d, 'short', 'zh-TW', true), /^2月6日.*六/);
  assert.match(clock.date(d, 'slash', 'en', true), /^2027\/02\/06 Sat$/);
  assert.match(clock.date(d, 'roc', 'ja', false), /^令和9年2月6日$/);
  assert.strictEqual(clock.date(d, 'roc', 'en'), '');
  assert.strictEqual(clock.lunar(d, 'zh-TW'), '農曆丁未年正月初一');
  assert.strictEqual(clock.lunar(new Date(2025, 6, 25, 12), 'zh-CN'), '农历乙巳年闰六月初一');
  assert.strictEqual(clock.lunar(new Date(2026, 8, 25, 12), 'ko'), '음력 8월 15일');
  assert.strictEqual(clock.lunar(new Date(2026, 8, 25, 12), 'vi'), '15/8 âm lịch, Bính Ngọ');
  assert.strictEqual(clock.lunar(d, 'de'), '');
  assert.strictEqual(clock.line(d, { clockDate: 'roc', clockHours: '24', clockLunar: true }, 'fr').includes('févr'), true);
});

test('festivals by the calendar of the place', () => {
  const on = (y, m, day, language) => clock.festival(new Date(y, m - 1, day, 12), language);
  for (const [y, m, day] of [[2026, 2, 17], [2027, 2, 6], [2028, 1, 26], [2029, 2, 13], [2030, 2, 3]]) {
    assert.strictEqual(on(y, m, day, 'zh-TW'), 'lunarNewYear', `${y}`);
    assert.strictEqual(on(y, m, day - 1, 'zh-HK'), 'lunarEve', `${y}`);
  }
  for (const [y, m, day] of [[2026, 9, 25], [2027, 9, 15], [2028, 10, 3], [2029, 9, 22]]) assert.strictEqual(on(y, m, day, 'zh-CN'), 'midAutumn', `${y}`);
  assert.deepStrictEqual([on(2030, 2, 2, 'vi'), on(2030, 2, 2, 'zh-TW'), on(2027, 2, 7, 'ko')], ['lunarNewYear', 'lunarEve', 'lunarNewYear']); // the same moon, other clocks
  assert.strictEqual(on(2027, 1, 1, 'de'), 'newYear');
  assert.strictEqual(on(2027, 12, 25, 'en'), 'christmas');
  assert.strictEqual(on(2027, 12, 25, 'zh-TW'), '');
  assert.strictEqual(on(2027, 2, 6, 'en'), '');
  assert.strictEqual(on(2027, 3, 9, 'ko'), '');
});
