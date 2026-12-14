"use strict";

const I18N = {
    fr: {
        title: "Calculateur de course",
        paceLegend: "Allure",
        paceLabel: "Allure =",
        speedLabel: "Vitesse =",
        distancesLegend: "Distances",
        th: ["Distance", "Temps", "Allure", "Vitesse", "% VMA"],
        semi: "Demi-marathon",
        marathon: "Marathon",
        distanceToCover: "Distance à couvrir :",
        durationGoal: "Durée cible :",
        durationsLegend: "Durées",
        durationPaceLabel: "Allure :",
        durationLabel: "Durée :",
        runDist: (d) => `En ${d.dur} à ${d.pace}/km, je parcourrai ${d.dist} km`,
        needPace: (d) => `Il faut courir à ${d.pace} pour couvrir ${d.dist} km en ${d.dur}`,
        invalid: "?",
        empty: "—",
        toggle: "EN",
    },
    en: {
        title: "Run calculator",
        paceLegend: "Pace",
        paceLabel: "Pace =",
        speedLabel: "Speed =",
        distancesLegend: "Distances",
        th: ["Distance", "Time", "Pace", "Speed", "% VMA"],
        semi: "Semi-marathon",
        marathon: "Marathon",
        distanceToCover: "Distance to cover:",
        durationGoal: "Duration goal:",
        durationsLegend: "Durations",
        durationPaceLabel: "Pace:",
        durationLabel: "Duration:",
        runDist: (d) => `At ${d.pace}/km for ${d.dur}, you will run ${d.dist} km`,
        needPace: (d) => `To cover ${d.dist} km in ${d.dur}, you need to run at ${d.pace}`,
        invalid: "?",
        empty: "—",
        toggle: "FR",
    },
};

// Parses "1h30'45", "3'25", "2h", "45", "45\"", "45s" -> [hours, minutes, seconds].
// Returns null for unparseable input. A trailing bare number counts as minutes,
// except when it follows an explicitly marked minute ("3'45" = 3 min 45 s).
function parseTime(s) {
    s = String(s).trim().toLowerCase();
    if (!s) return null;
    const m = s.match(
        /^(?:(\d+)h)?(?:(\d+)['m])?(?:(\d+)["s])?(\d+)?$/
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

// Accepts "21.1" and the French decimal comma "21,1".
function parseNumber(s) {
    const n = parseFloat(String(s).trim().replace(",", "."));
    return Number.isFinite(n) ? n : null;
}

function round(x, n) {
    const ten = Math.pow(10, n);
    return Math.round(x * ten) / ten;
}

function paceToSpeed(secPerKm) {
    const kmPerSec = 3600 / secPerKm;
    return round(kmPerSec, 2);
}

const divmod = (x, y) => [Math.floor(x / y), x % y];

function stringOfTime(t) {
    t = Math.floor(t);
    let out = "";
    const [totalMin, s] = divmod(t, 60);
    const [h, m] = divmod(totalMin, 60);
    if (h > 0) out += h + "h";
    if (h > 0 || m > 0) out += m + "m";
    if (s > 0 || (h === 0 && m === 0 && t > 0)) out += s + "s";
    return out;
}

// [distance in km, label key or literal, % VMA]
const DISTANCES = [
    [0.1, "100m", 100],
    [0.2, "200m", 100],
    [0.4, "400m", 98],
    [0.8, "800m", 95],
    [1, "1000m", 90],
    [5, "5k", 90],
    [10, "10k", 90],
    [21.1, "semi", 85],
    [42.2, "marathon", 80],
];

const paceVMA = document.getElementById("vma");
const paceInput = document.getElementById("pace");
const durationPaceInput = document.getElementById("durationPace");
const durationInput = document.getElementById("duration");
const paceOutput = document.getElementById("pace-out");
const speedOutput = document.getElementById("speed-out");
const distsEl = document.getElementById("dists");
const durationsEl = document.getElementById("durations");
const distToCover = document.getElementById("distanceToCover");
const durationGoal = document.getElementById("durationGoal");
const paceForDistance = document.getElementById("paceForDistance");
const langToggle = document.getElementById("langToggle");

let lang = "fr";
try {
    const saved = localStorage.getItem("run-lang");
    if (saved === "fr" || saved === "en") lang = saved;
} catch (e) {
    // storage unavailable; keep default
}

function updateDists(paceSec) {
    const t = I18N[lang];
    let out = "<table><tr>" + t.th.map((h) => `<th>${h}</th>`).join("") + "</tr>";
    for (const [d, label, prc] of DISTANCES) {
        const p = paceVMA.checked ? (100 / prc) * paceSec : paceSec;
        const name = t[label] || label;
        out += `<tr><td>${name}</td><td>${stringOfTime(d * p)}</td>` +
            `<td>${stringOfTime(p)}/km</td><td>${paceToSpeed(p)}</td><td>${prc}%</td></tr>`;
    }
    distsEl.innerHTML = out + "</table>";
}

function update() {
    const t = I18N[lang];

    // Pace -> speed and distance table
    const pace = parseTime(paceInput.value);
    const paceSec = pace ? toSeconds(pace) : 0;
    if (paceSec > 0) {
        paceOutput.textContent = Math.round(paceSec / 60) + "'" + pace[2] + '"';
        speedOutput.textContent = paceToSpeed(paceSec);
        updateDists(paceSec);
    } else {
        paceOutput.textContent = t.invalid;
        speedOutput.textContent = t.invalid;
        distsEl.textContent = t.invalid;
    }

    // Duration at a given pace
    const dur = parseTime(durationInput.value);
    const dPace = parseTime(durationPaceInput.value);
    if (dur && dPace && toSeconds(dur) > 0 && toSeconds(dPace) > 0) {
        const dist = round(toSeconds(dur) / toSeconds(dPace), 2);
        durationsEl.textContent = t.runDist({
            dur: stringOfTime(toSeconds(dur)),
            pace: stringOfTime(toSeconds(dPace)),
            dist,
        });
    } else {
        durationsEl.textContent = t.empty;
    }

    // Pace needed to cover a distance in a given time
    const goalDur = parseTime(durationGoal.value);
    const cover = parseNumber(distToCover.value);
    if (goalDur && cover > 0 && toSeconds(goalDur) > 0) {
        const paceSec = toSeconds(goalDur) / cover;
        paceForDistance.textContent = t.needPace({
            pace: stringOfTime(paceSec),
            dist: cover,
            dur: stringOfTime(toSeconds(goalDur)),
        });
    } else {
        paceForDistance.textContent = t.empty;
    }
}

function applyLang() {
    const t = I18N[lang];
    document.documentElement.lang = lang;
    document.title = t.title;
    for (const el of document.querySelectorAll("[data-i18n]")) {
        el.textContent = t[el.dataset.i18n];
    }
    langToggle.textContent = t.toggle;
    update();
}

langToggle.addEventListener("click", () => {
    lang = lang === "fr" ? "en" : "fr";
    try {
        localStorage.setItem("run-lang", lang);
    } catch (e) {
        // storage unavailable; toggle still works for this page load
    }
    applyLang();
});

paceVMA.addEventListener("input", update);
paceInput.addEventListener("input", update);
durationPaceInput.addEventListener("input", update);
durationInput.addEventListener("input", update);
distToCover.addEventListener("input", update);
durationGoal.addEventListener("input", update);

applyLang();
