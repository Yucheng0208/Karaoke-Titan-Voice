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
  assert.match(clock.date(d, 'short', 'zh-TW'), /1月1日.*五/);
  assert.match(clock.date(d, 'long', 'en'), /^Friday, January 1, 2027$/);
  assert.strictEqual(clock.line(d, { clockDate: 'slash', clockHours: '24' }, 'zh-TW'), '2027/01/01  15:05');
  // After midnight it is the next day.
  assert.strictEqual(clock.line(new Date(2027, 0, 2, 0, 0), { clockDate: 'slash', clockHours: '24' }, 'zh-TW'), '2027/01/02  00:00');
});
