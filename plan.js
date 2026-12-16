"use strict";

// Pure helpers for objectives and training plans: dates, scheduling,
// pace annotations, .ics export, and validation of saved/imported data.
// No DOM here, so test.js can run it under node.

const DAY_MS = 86400000;

// "2026-04-26" -> days since 1970-01-01 (UTC), or null.
function isoToDay(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return null;
    const t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    const d = new Date(t);
    if (d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) return null;
    return t / DAY_MS;
}

function dayToIso(day) {
    return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

// 0 = Monday ... 6 = Sunday
function weekdayOf(day) {
    return (new Date(day * DAY_MS).getUTCDay() + 6) % 7;
}

// Today in the browser's time zone, as a day number.
function today() {
    const n = new Date();
    return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / DAY_MS;
}

// Lays a pattern out before a race. days[i] is the weekday (0 = Monday)
// of the pattern's slot i. Weeks run Monday to Sunday and the last week
// is the race's; sessions falling on or after race day are dropped.
function schedule(pattern, raceIso, days) {
    const race = isoToDay(raceIso);
    if (race === null) return null;
    const raceMonday = race - weekdayOf(race);
    const nWeeks = pattern.weeks.length;
    const sessions = [];
    let dropped = 0;
    pattern.weeks.forEach((week, w) => {
        const monday = raceMonday - (nWeeks - 1 - w) * 7;
        week.forEach((text, slot) => {
            if (!text) return;
            const day = monday + days[slot];
            if (day >= race) {
                dropped++;
                return;
            }
            sessions.push({ day, iso: dayToIso(day), week: w + 1, slot, text });
        });
    });
    sessions.sort((a, b) => a.day - b.day);
    return { sessions, dropped, race };
}

// Applies per-date edits to a scheduled plan. edits[iso] replaces the
// session of that day ('' removes it), or adds one on a free day within
// the plan's weeks. Edited sessions keep the pattern's text in .original.
function applyEdits(plan, edits, nWeeks) {
    const keys = edits ? Object.keys(edits) : [];
    if (!keys.length) return plan;
    const first = plan.race - weekdayOf(plan.race) - (nWeeks - 1) * 7;
    const sessions = [];
    const scheduled = new Set();
    for (const s of plan.sessions) {
        scheduled.add(s.day);
        if (!Object.hasOwn(edits, s.iso)) sessions.push(s);
        else if (edits[s.iso]) sessions.push(Object.assign({}, s, { text: edits[s.iso], edited: true, original: s.text }));
    }
    for (const iso of keys) {
        const day = isoToDay(iso);
        if (!edits[iso] || day === null || scheduled.has(day) || day < first || day >= plan.race) continue;
        sessions.push({
            day, iso, week: Math.floor((day - first) / 7) + 1, slot: -1,
            text: edits[iso], edited: true, original: null,
        });
    }
    sessions.sort((a, b) => a.day - b.day);
    return Object.assign({}, plan, { sessions });
}

// Appends the pace of each zone (EF, AS42, ...) to its first mention in a
// session, computed from the pace at VMA: "6x3' AS10" -> "6x3' AS10 (3'48")".
function annotateZones(text, vmaPace, zones, formatPace) {
    if (!vmaPace) return text;
    const seen = new Set();
    return text.replace(/\b(EF|AS\d+)\b/g, (zone) => {
        if (seen.has(zone) || !(zone in zones)) return zone;
        seen.add(zone);
        return zone + ' (' + formatPace(vmaPace * 100 / zones[zone]) + ')';
    });
}

function icsEscape(s) {
    return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;')
        .replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

// Folds a content line at 75 octets, as RFC 5545 asks.
function icsFold(line) {
    const bytes = new TextEncoder().encode(line);
    if (bytes.length <= 75) return line;
    const out = [];
    let cur = '';
    let len = 0;
    for (const ch of line) {
        const n = new TextEncoder().encode(ch).length;
        if (len + n > (out.length ? 74 : 75)) {
            out.push(cur);
            cur = '';
            len = 0;
        }
        cur += ch;
        len += n;
    }
    out.push(cur);
    return out.join('\r\n ');
}

// events: [{ iso, summary, description? }] as all-day events.
function toICS(events, stamp) {
    const compact = (iso) => iso.replace(/-/g, '');
    const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//pwilke.fr//run//FR',
        'CALSCALE:GREGORIAN',
    ];
    events.forEach((e, i) => {
        const day = isoToDay(e.iso);
        lines.push(
            'BEGIN:VEVENT',
            'UID:' + compact(e.iso) + '-' + i + '@pwilke.fr',
            'DTSTAMP:' + stamp,
            'DTSTART;VALUE=DATE:' + compact(e.iso),
            'DTEND;VALUE=DATE:' + compact(dayToIso(day + 1)),
            'SUMMARY:' + icsEscape(e.summary),
        );
        if (e.description) lines.push('DESCRIPTION:' + icsEscape(e.description));
        lines.push('END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.map(icsFold).join('\r\n') + '\r\n';
}

// Only http(s) links are kept: imported files must not inject javascript:.
function safeUrl(url) {
    if (typeof url !== 'string' || url.trim() === '') return '';
    try {
        const u = new URL(url.trim());
        return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : '';
    } catch (e) {
        return '';
    }
}

const SETTING_KEYS = ['pace', 'goalDistance', 'goalTime', 'durationPace', 'duration', 'planView'];

// Normalizes saved or imported data; anything unexpected is dropped.
// Throws on input that is not this app's data at all.
function sanitizeData(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        throw new Error('not an object');
    }
    const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
    const settings = {};
    const s = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
    for (const k of SETTING_KEYS) {
        if (typeof s[k] === 'string') settings[k] = s[k].slice(0, 40);
    }
    if (typeof s.vma === 'boolean') settings.vma = s.vma;

    const objectives = [];
    for (const o of Array.isArray(raw.objectives) ? raw.objectives : []) {
        if (!o || typeof o !== 'object') continue;
        const date = isoToDay(o.date) === null ? '' : o.date;
        const name = str(o.name, 120).trim();
        if (!name || !date) continue;
        const days = Array.isArray(o.days)
            ? [...new Set(o.days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b)
            : [];
        const edits = {};
        if (o.edits && typeof o.edits === 'object' && !Array.isArray(o.edits)) {
            for (const [k, v] of Object.entries(o.edits).slice(0, 500)) {
                if (isoToDay(k) !== null && typeof v === 'string') edits[k] = v.slice(0, 300);
            }
        }
        objectives.push({
            id: str(o.id, 40) || Math.random().toString(36).slice(2, 10),
            name,
            distance: str(o.distance, 20),
            date,
            time: str(o.time, 20),
            url: safeUrl(o.url),
            pattern: str(o.pattern, 60),
            days,
            edits,
        });
    }
    const out = { settings, objectives };
    if (raw.lang === 'fr' || raw.lang === 'en') out.lang = raw.lang;
    if (raw.style === 'sport' || raw.style === 'raw') out.style = raw.style;
    return out;
}

if (typeof module !== 'undefined') {
    module.exports = {
        isoToDay, dayToIso, weekdayOf, schedule, applyEdits, annotateZones,
        toICS, safeUrl, sanitizeData,
    };
}
