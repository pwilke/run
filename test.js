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

const { isoToDay, dayToIso, weekdayOf, schedule, annotateZones, toICS, safeUrl, sanitizeData } = require('./plan.js');
const { ZONES, PATTERNS } = require('./patterns.js');

test('dates: ISO round trip and weekdays', () => {
    assert.equal(dayToIso(isoToDay('2026-04-26')), '2026-04-26');
    assert.equal(weekdayOf(isoToDay('2026-04-26')), 6); // Sunday
    assert.equal(weekdayOf(isoToDay('2026-02-02')), 0); // Monday
    assert.equal(isoToDay('2026-02-30'), null);
    assert.equal(isoToDay('26/04/2026'), null);
});

test('schedule: reproduces the Nantes 2026 plan dates', () => {
    const p = PATTERNS.find((x) => x.id === 'marathon-12w-5');
    const plan = schedule(p, '2026-04-26', p.days);
    assert.equal(plan.sessions[0].iso, '2026-02-02');
    assert.equal(plan.sessions[0].text, "45' EF");
    assert.equal(plan.sessions.at(-1).iso, '2026-04-24');
    assert.equal(plan.sessions.length, 58);
    assert.equal(plan.dropped, 0);
});

test('schedule: other days, and sessions on or after race day are dropped', () => {
    const p = PATTERNS.find((x) => x.id === 'half-8w-4');
    // race on a Saturday, sessions on Tue/Thu/Sat/Sun
    const plan = schedule(p, '2026-10-03', [1, 3, 5, 6]);
    assert.equal(plan.sessions.at(-1).iso, '2026-10-01');
    assert.equal(plan.dropped, 1);
    assert.ok(plan.sessions.every((s) => s.day < plan.race));
});

test('patterns: well formed', () => {
    const ids = new Set();
    for (const p of PATTERNS) {
        assert.ok(!ids.has(p.id), p.id);
        ids.add(p.id);
        assert.equal(p.slots.fr.length, p.days.length, p.id);
        assert.equal(p.slots.en.length, p.days.length, p.id);
        for (const w of p.weeks) assert.equal(w.length, p.days.length, p.id);
        assert.deepEqual([...p.days].sort((a, b) => a - b), p.days, p.id);
    }
});

test('annotateZones: pace once per zone, from VMA', () => {
    const { formatPace } = require('./time.js');
    assert.equal(annotateZones("20' EF + 6x3' AS10 r=2' EF", 216, ZONES, formatPace),
        "20' EF (5'08\") + 6x3' AS10 (4'00\") r=2' EF");
    assert.equal(annotateZones("40' EF", null, ZONES, formatPace), "40' EF");
});

test('toICS: all-day events, escaped and folded', () => {
    const ics = toICS([{ iso: '2026-04-26', summary: 'Marathon, Nantes; ' + 'x'.repeat(100) }], '20261216T100000Z');
    assert.match(ics, /DTSTART;VALUE=DATE:20260426\r\n/);
    assert.match(ics, /DTEND;VALUE=DATE:20260427\r\n/);
    assert.ok(ics.includes('SUMMARY:Marathon\\, Nantes\\; x'));
    assert.ok(ics.split('\r\n').every((l) => Buffer.byteLength(l) <= 75));
});

test('safeUrl and sanitizeData reject unsafe or foreign input', () => {
    assert.equal(safeUrl('javascript:alert(1)'), '');
    assert.equal(safeUrl('https://example.org/race'), 'https://example.org/race');
    assert.throws(() => sanitizeData([]));
    const d = sanitizeData({
        settings: { pace: "3'25", vma: true, evil: 'x' },
        objectives: [
            { name: 'Semi', date: '2026-10-04', url: 'javascript:alert(1)', days: [6, 0, 9, 0] },
            { name: '', date: '2026-10-04' },
            { name: 'No date' },
        ],
    });
    assert.deepEqual(d.settings, { pace: "3'25", vma: true });
    assert.equal(d.objectives.length, 1);
    assert.equal(d.objectives[0].url, '');
    assert.deepEqual(d.objectives[0].days, [0, 6]);
});

test('applyEdits: replace, remove, add, ignore out of range', () => {
    const { applyEdits } = require('./plan.js');
    const p = PATTERNS.find((x) => x.id === 'half-8w-4');
    const base = schedule(p, '2027-03-07', p.days);
    const plan = applyEdits(base, {
        '2027-01-11': '1h EF vallonné',   // replaces week 1 Monday
        '2027-01-13': '',                 // removes week 1 Wednesday
        '2027-01-12': '30\' EF',          // adds on a free Tuesday
        '2027-03-07': 'race day',         // race day: ignored
        '2026-12-01': 'too early',        // before the plan: ignored
    }, p.weeks.length);
    assert.equal(plan.sessions.length, base.sessions.length);
    const at = (iso) => plan.sessions.find((s) => s.iso === iso);
    assert.equal(at('2027-01-11').text, '1h EF vallonné');
    assert.equal(at('2027-01-11').original, "55' EF");
    assert.equal(at('2027-01-13'), undefined);
    assert.equal(at('2027-01-12').slot, -1);
    assert.equal(at('2027-01-12').week, 1);
    assert.equal(at('2026-12-01'), undefined);
    assert.equal(applyEdits(base, {}, p.weeks.length), base);
});

test('sanitizeData keeps only dated edits', () => {
    const d = sanitizeData({ objectives: [{ name: 'X', date: '2027-03-07',
        edits: { '2027-01-11': 'ok', 'nope': 'x', '2027-01-12': 3 } }] });
    assert.deepEqual(d.objectives[0].edits, { '2027-01-11': 'ok' });
});
