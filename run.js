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
        goalLegend: "Objectif",
        distanceToCover: "Distance à couvrir (km) :",
        durationGoal: "Durée cible :",
        durationsLegend: "Durées",
        durationPaceLabel: "Allure :",
        durationLabel: "Durée :",
        runDist: (d) => `En ${d.dur} à ${d.pace}/km, je parcourrai ${d.dist} km`,
        needPace: (d) => `Il faut courir à ${d.pace}/km pour couvrir ${d.dist} km en ${d.dur}`,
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
        goalLegend: "Goal",
        distanceToCover: "Distance to cover (km):",
        durationGoal: "Duration goal:",
        durationsLegend: "Durations",
        durationPaceLabel: "Pace:",
        durationLabel: "Duration:",
        runDist: (d) => `At ${d.pace}/km for ${d.dur}, you will run ${d.dist} km`,
        needPace: (d) => `To cover ${d.dist} km in ${d.dur}, you need to run at ${d.pace}/km`,
        invalid: "?",
        empty: "—",
        toggle: "FR",
    },
};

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
    const useVMA = paceVMA.checked;
    const headers = useVMA ? t.th : t.th.slice(0, -1);
    let out = "<table><tr>" + headers.map((h) => `<th>${h}</th>`).join("") + "</tr>";
    for (const [d, label, prc] of DISTANCES) {
        const p = useVMA ? (100 / prc) * paceSec : paceSec;
        const name = t[label] || label;
        out += `<tr><td>${name}</td><td>${stringOfTime(d * p)}</td>` +
            `<td>${formatPace(p)}/km</td><td>${paceToSpeed(p)} km/h</td>` +
            (useVMA ? `<td>${prc}%</td>` : "") + "</tr>";
    }
    distsEl.innerHTML = out + "</table>";
}

function update() {
    const t = I18N[lang];

    // Pace -> speed and distance table
    const pace = parseTime(paceInput.value);
    const paceSec = pace ? toSeconds(pace) : 0;
    if (paceSec > 0) {
        paceOutput.textContent = formatPace(paceSec);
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
            pace: formatPace(toSeconds(dPace)),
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
            pace: formatPace(paceSec),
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
