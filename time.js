// Pure helpers for parsing and formatting times, paces and distances.
// No DOM access here, so this file can be loaded by the page and by node tests.

const UNIT_SECONDS = { h: 3600, m: 60, s: 1 };
const NEXT_UNIT = { h: 'm', m: 's' };

function unitOf(marker) {
    if (marker === 'h') return 'h';
    if (marker === "'" || marker === 'm' || marker === 'min') return 'm';
    if (marker === '"' || marker === 's') return 's';
    return null;
}

// Parses a time such as "3'25", "3m25s", "1h30", "1h30m15s", "3:25", "1:30:00",
// "45" (a bare number means minutes) or "4.5" / "4,5" (decimal minutes).
// Colon forms are stopwatch notation: m:s or h:m:s.
// Returns a number of seconds, or null if the text is empty or not understood.
function parseTime(text) {
    const s = String(text).trim().toLowerCase();
    if (s === '') return null;

    if (s.includes(':')) {
        if (!/^\d+(:\d{1,2}){1,2}$/.test(s)) return null;
        const parts = s.split(':').map(Number);
        if (parts.slice(1).some(p => p >= 60)) return null;
        if (parts.length === 2) parts.unshift(0);
        const [h, m, sec] = parts;
        return h * 3600 + m * 60 + sec;
    }

    const token = /\s*(\d+(?:[.,]\d+)?)\s*(min|h|m|s|'|")?/y;
    let total = 0;
    let pos = 0;
    let expected = null; // unit implied for a number written without one
    let sawToken = false;
    while (pos < s.length) {
        token.lastIndex = pos;
        const match = token.exec(s);
        if (match === null) return null;
        pos = token.lastIndex;
        const value = parseFloat(match[1].replace(',', '.'));
        let unit = match[2] !== undefined ? unitOf(match[2]) : null;
        if (unit === null) {
            if (!sawToken) unit = 'm';           // bare number: minutes
            else if (expected !== null) unit = expected;
            else return null;                     // nothing smaller than seconds
            if (pos < s.length) return null;      // a unit-less number must come last
        }
        total += value * UNIT_SECONDS[unit];
        expected = NEXT_UNIT[unit] || null;
        sawToken = true;
    }
    return sawToken ? total : null;
}

// Parses a distance in km, accepting a decimal point or comma.
// Returns a positive number, or null.
function parseDistance(text) {
    const s = String(text).trim().replace(',', '.');
    if (!/^\d+(\.\d+)?$|^\.\d+$/.test(s)) return null;
    const d = parseFloat(s);
    return d > 0 ? d : null;
}

function round(x, n) {
    const factor = Math.pow(10, n);
    return Math.round(x * factor) / factor;
}

// Seconds per km -> km/h, rounded to 2 decimals. Null for an unusable pace.
function paceToSpeed(secPerKm) {
    if (!(secPerKm > 0) || !isFinite(secPerKm)) return null;
    const kmPerHour = 3600 / secPerKm;
    return round(kmPerHour, 2);
}

const divmod = (x, y) => [Math.floor(x / y), x % y];

// Formats seconds as "1h2m3s", "4m5s" or "6s". Trailing zero seconds are
// omitted ("1h30m", not "1h30m0s"); zero gives "". Unusable values give "—".
function stringOfTime(t) {
    if (!isFinite(t) || t < 0) return '—';
    t = Math.floor(t);
    const [totalMin, s] = divmod(t, 60);
    const [h, m] = divmod(totalMin, 60);
    let out = '';
    if (h > 0) out += h + 'h';
    if (h > 0 || m > 0) out += m + 'm';
    if (s > 0 || (h === 0 && m === 0 && t > 0)) out += s + 's';
    return out;
}

// Formats a pace in seconds per km as 3'05". Unusable values give "—".
function formatPace(secPerKm) {
    if (!isFinite(secPerKm) || secPerKm < 0) return '—';
    const t = Math.floor(secPerKm);
    const [m, s] = divmod(t, 60);
    return m + "'" + String(s).padStart(2, '0') + '"';
}

if (typeof module !== 'undefined') {
    module.exports = { parseTime, parseDistance, round, paceToSpeed, stringOfTime, formatPace };
}
