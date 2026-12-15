// Run with: node test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const { parseTime, toSeconds, parseNumber, paceToSpeed, stringOfTime, formatPace } = require("./time.js");

const secs = (s) => { const p = parseTime(s); return p && toSeconds(p); };

test("parseTime: accepted notations", () => {
    assert.equal(secs("3'25"), 205);
    assert.equal(secs("3'25\""), 205);
    assert.equal(secs("3m25s"), 205);
    assert.equal(secs("1h30"), 5400);
    assert.equal(secs("1h30'45"), 5445);
    assert.equal(secs("2h"), 7200);
    assert.equal(secs("45"), 2700);
    assert.equal(secs("45s"), 45);
    assert.equal(secs("3M25S"), 205);
});

test("parseTime: rejects garbage", () => {
    assert.equal(parseTime(""), null);
    assert.equal(parseTime("abc"), null);
    assert.equal(parseTime("1:30"), null);
    assert.equal(parseTime("45s10"), null);
    assert.equal(parseTime("3'25s10"), null);
});

test("parseNumber", () => {
    assert.equal(parseNumber("21.1"), 21.1);
    assert.equal(parseNumber("21,1"), 21.1);
    assert.equal(parseNumber(" 10 "), 10);
    assert.equal(parseNumber(""), null);
    assert.equal(parseNumber("1.2.3"), null);
    assert.equal(parseNumber("21abc"), null);
});

test("paceToSpeed", () => {
    assert.equal(paceToSpeed(300), 12);
    assert.equal(paceToSpeed(205), 17.56);
});

test("stringOfTime", () => {
    assert.equal(stringOfTime(0), "0s");
    assert.equal(stringOfTime(45), "45s");
    assert.equal(stringOfTime(61), "1m1s");
    assert.equal(stringOfTime(3600), "1h0m");
    assert.equal(stringOfTime(Infinity), "—");
});

test("formatPace", () => {
    assert.equal(formatPace(205), "3'25\"");
    assert.equal(formatPace(215), "3'35\"");
    assert.equal(formatPace(185), "3'05\"");
    assert.equal(formatPace(200), "3'20\"");
    assert.equal(formatPace(3700), "61'40\"");
});
