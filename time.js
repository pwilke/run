"use strict";
// Pure parsing/formatting helpers. No DOM access, so node tests can load this file.

// Parses "1h30'45", "3'25", "2h", "45", "45\"", "45s" -> [hours, minutes, seconds].
// Returns null for unparseable input. A trailing bare number counts as minutes,
// except when it follows an explicitly marked minute ("3'45" = 3 min 45 s).
// Nothing may follow a seconds marker ("45s10" is rejected).
function parseTime(s) {
    s = String(s).trim().toLowerCase();
    if (!s) return null;
    const m = s.match(
        /^(?:(\d+)h)?(?:(\d+)['m])?(?:(\d+)["s]|(\d+))?$/
    );
    if (!m) return null;
    const hours = m[1] ? +m[1] : 0;
    let min = m[2] ? +m[2] : 0;
    let sec = m[3] ? +m[3] : 0;
    if (m[4]) {
        if (m[2]) sec = +m[4];
        else min = +m[4];
    }
    return [hours, min, sec];
}

function toSeconds([h, m, s]) {
    return h * 3600 + m * 60 + s;
}

// Accepts "21.1" and the French decimal comma "21,1". Rejects anything else.
function parseNumber(s) {
    const str = String(s).trim().replace(",", ".");
    if (!/^(\d+(\.\d*)?|\.\d+)$/.test(str)) return null;
    return parseFloat(str);
}

function round(x, n) {
    const ten = Math.pow(10, n);
    return Math.round(x * ten) / ten;
}

function paceToSpeed(secPerKm) {
    const kmPerHour = 3600 / secPerKm;
    return round(kmPerHour, 2);
}

const divmod = (x, y) => [Math.floor(x / y), x % y];

function stringOfTime(t) {
    if (!Number.isFinite(t) || t < 0) return "—";
    t = Math.floor(t);
    let out = "";
    const [totalMin, s] = divmod(t, 60);
    const [h, m] = divmod(totalMin, 60);
    if (h > 0) out += h + "h";
    if (h > 0 || m > 0) out += m + "m";
    if (s > 0 || out === "") out += s + "s";
    return out;
}

// Seconds per km -> 3'05" (minutes, zero-padded seconds).
function formatPace(secPerKm) {
    if (!Number.isFinite(secPerKm) || secPerKm < 0) return "—";
    const [m, s] = divmod(Math.floor(secPerKm), 60);
    return m + "'" + String(s).padStart(2, "0") + '"';
}

if (typeof module !== "undefined") {
    module.exports = { parseTime, toSeconds, parseNumber, paceToSpeed, stringOfTime, formatPace };
}
