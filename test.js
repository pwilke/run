// Run with: node test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseTime, parseDistance, paceToSpeed, stringOfTime, formatPace } = require('./time.js');

test('parseTime: unit notations', () => {
    assert.equal(parseTime("3'25"), 205);
    assert.equal(parseTime("3'25\""), 205);
    assert.equal(parseTime("3m25s"), 205);
    assert.equal(parseTime("3min25"), 205);
    assert.equal(parseTime("1h30"), 5400);
    assert.equal(parseTime("1h30m15s"), 5415);
    assert.equal(parseTime("1h"), 3600);
    assert.equal(parseTime("40s"), 40);
    assert.equal(parseTime(" 1h 30 "), 5400);
});

test('parseTime: bare and decimal numbers are minutes', () => {
    assert.equal(parseTime("45"), 2700);
    assert.equal(parseTime("4.5"), 270);
    assert.equal(parseTime("4,5"), 270);
});

test('parseTime: colon notation is m:s or h:m:s', () => {
    assert.equal(parseTime("3:25"), 205);
    assert.equal(parseTime("1:30:00"), 5400);
    // two-part colons are stopwatch m:s, so "1:30" is 1 min 30 s, not 1 h 30
    assert.equal(parseTime("1:30"), 90);
    assert.equal(parseTime("3:75"), null);
    assert.equal(parseTime("1:2:3:4"), null);
});

test('parseTime: rejects invalid input', () => {
    assert.equal(parseTime(""), null);
    assert.equal(parseTime("   "), null);
    assert.equal(parseTime("abc"), null);
    assert.equal(parseTime("3x25"), null);
    assert.equal(parseTime("25s10"), null);
    assert.equal(parseTime("3 25 10"), null);
});

test('parseDistance', () => {
    assert.equal(parseDistance("21.1"), 21.1);
    assert.equal(parseDistance("21,1"), 21.1);
    assert.equal(parseDistance(" 10 "), 10);
    assert.equal(parseDistance(""), null);
    assert.equal(parseDistance("0"), null);
    assert.equal(parseDistance("abc"), null);
    assert.equal(parseDistance("1.2.3"), null);
});

test('paceToSpeed', () => {
    assert.equal(paceToSpeed(300), 12);
    assert.equal(paceToSpeed(205), 17.56);
    assert.equal(paceToSpeed(0), null);
    assert.equal(paceToSpeed(Infinity), null);
});

test('stringOfTime', () => {
    assert.equal(stringOfTime(0), "0s");
    assert.equal(stringOfTime(0.5), "0s");
    assert.equal(stringOfTime(59.9), "59s");
    assert.equal(stringOfTime(61), "1m1s");
    assert.equal(stringOfTime(3600), "1h0m");
    assert.equal(stringOfTime(5400), "1h30m");
    assert.equal(stringOfTime(Infinity), "—");
    assert.equal(stringOfTime(NaN), "—");
});

test('formatPace', () => {
    assert.equal(formatPace(205), "3'25\"");
    assert.equal(formatPace(185), "3'05\"");
    assert.equal(formatPace(200), "3'20\"");
    assert.equal(formatPace(NaN), "—");
});
