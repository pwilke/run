"use strict";

const I18N = {
    fr: {
        title: "Calculateur de course",
        toggle: "English",
        flag: "flag-gb.svg",
        styleToSport: "Style sport",
        styleToRaw: "Style brut",
        paceStat: "Allure",
        speedStat: "Vitesse",
        paceLegend: "Allure",
        vma: "VMA",
        paceLabel: "Allure :",
        paceEq: "Allure =",
        speedEq: "Vitesse =",
        distancesLegend: "Distances",
        thDistance: "Distance",
        thTimes: "Temps",
        thPace: "Allure",
        thSpeed: "Vitesse",
        thVma: "%VMA",
        semi: "Demi-marathon",
        marathon: "Marathon",
        goalLegend: "Objectif",
        distanceToCover: "Distance à parcourir (km) :",
        durationGoal: "Objectif de temps :",
        durationsLegend: "Durées",
        durationPaceLabel: "Allure :",
        durationLabel: "Durée :",
        paceInvalid: "Allure invalide (exemples : 3'25, 3m25s, 3:25).",
        durationsInvalid: "Saisissez une allure et une durée valides.",
        goalInvalid: "Saisissez une distance et un objectif de temps valides.",
        durationsSentence: (d) => `En ${d.dur} à ${d.pace}/km, je parcourrai ${d.dist} km`,
        goalSentence: (d) => `Il faut courir à ${d.pace}/km (${d.speed}) pour couvrir ${d.dist} km en ${d.dur}`,
    },
    en: {
        title: "Run calculator",
        toggle: "Français",
        flag: "flag-fr.svg",
        styleToSport: "Sport style",
        styleToRaw: "Plain style",
        paceStat: "Pace",
        speedStat: "Speed",
        paceLegend: "Pace",
        vma: "VMA",
        paceLabel: "Pace:",
        paceEq: "Pace =",
        speedEq: "Speed =",
        distancesLegend: "Distances",
        thDistance: "Distance",
        thTimes: "Time",
        thPace: "Pace",
        thSpeed: "Speed",
        thVma: "%VMA",
        semi: "Semi-marathon",
        marathon: "Marathon",
        goalLegend: "Goal",
        distanceToCover: "Distance to cover (km):",
        durationGoal: "Time goal:",
        durationsLegend: "Durations",
        durationPaceLabel: "Pace:",
        durationLabel: "Duration:",
        paceInvalid: "Invalid pace (examples: 3'25, 3m25s, 3:25).",
        durationsInvalid: "Enter a valid pace and duration.",
        goalInvalid: "Enter a valid distance and time goal.",
        durationsSentence: (d) => `At ${d.pace}/km for ${d.dur}, you will run ${d.dist} km`,
        goalSentence: (d) => `To cover ${d.dist} km in ${d.dur}, you need to run at ${d.pace}/km (${d.speed})`,
    },
};

const paceVMA = document.getElementById('vma');
const paceInput = document.getElementById('pace');
const durationPaceInput = document.getElementById('durationPace');
const durationInput = document.getElementById('duration');
const paceOutput = document.getElementById('pace-out');
const speedOutput = document.getElementById('speed-out');
const dists = document.getElementById('dists');
const durations = document.getElementById('durations');
const distToCover = document.getElementById('distanceToCover');
const durationGoal = document.getElementById('durationGoal');
const paceForDistance = document.getElementById('paceForDistance');
const langToggle = document.getElementById('langToggle');
const langFlag = document.getElementById('langFlag');
const styleToggle = document.getElementById('styleToggle');

const DISTANCES = [
    // [km, label (i18n key or literal), %VMA held over that distance]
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

let lang = 'fr';
try {
    const saved = localStorage.getItem('run-lang');
    if (saved === 'fr' || saved === 'en') lang = saved;
} catch (e) {
    // storage unavailable; keep default
}

function speedText(secPerKm) {
    const speed = paceToSpeed(secPerKm);
    return speed === null ? '—' : speed + ' km/h';
}

function cell(tag, text) {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
}

function updateDists(pace) {
    const t = I18N[lang];
    const useVMA = paceVMA.checked;
    const headers = [t.thDistance, t.thTimes, t.thPace, t.thSpeed];
    if (useVMA) headers.push(t.thVma);

    const table = document.createElement('table');
    const head = table.insertRow();
    for (const h of headers) head.appendChild(cell('th', h));

    for (const [d, label, prc] of DISTANCES) {
        const p = useVMA ? (100 / prc) * pace : pace;
        const row = table.insertRow();
        row.appendChild(cell('td', t[label] || label));
        row.appendChild(cell('td', stringOfTime(d * p)));
        row.appendChild(cell('td', formatPace(p) + '/km'));
        row.appendChild(cell('td', speedText(p)));
        if (useVMA) {
            const c = cell('td', prc + ' %');
            c.className = 'vma';
            c.style.setProperty('--p', prc);
            row.appendChild(c);
        }
    }
    dists.replaceChildren(table);
}

function updatePace() {
    const t = I18N[lang];
    const pace = parseTime(paceInput.value);
    if (pace === null || pace <= 0) {
        paceOutput.textContent = '—';
        speedOutput.textContent = '—';
        dists.textContent = t.paceInvalid;
        return;
    }
    paceOutput.textContent = formatPace(pace);
    speedOutput.textContent = paceToSpeed(pace);
    updateDists(pace);
}

function updateDurations() {
    const t = I18N[lang];
    const duration = parseTime(durationInput.value);
    const pace = parseTime(durationPaceInput.value);
    if (duration === null || pace === null || duration <= 0 || pace <= 0) {
        durations.textContent = t.durationsInvalid;
        return;
    }
    const dist = round(duration / pace, 2);
    durations.textContent = t.durationsSentence({
        dur: stringOfTime(duration),
        pace: formatPace(pace),
        dist,
    });
}

function updatePaceForDistance() {
    const t = I18N[lang];
    const dist = parseDistance(distToCover.value);
    const goal = parseTime(durationGoal.value);
    if (dist === null || goal === null || goal <= 0) {
        paceForDistance.textContent = t.goalInvalid;
        return;
    }
    const pace = goal / dist;
    paceForDistance.textContent = t.goalSentence({
        pace: formatPace(pace),
        speed: speedText(pace),
        dist,
        dur: stringOfTime(goal),
    });
}

function update() {
    updatePace();
    updateDurations();
    updatePaceForDistance();
}

function applyLang() {
    const t = I18N[lang];
    document.documentElement.lang = lang;
    document.title = t.title;
    for (const el of document.querySelectorAll('[data-i18n]')) {
        el.textContent = t[el.dataset.i18n];
    }
    langFlag.src = t.flag;
    langFlag.alt = t.toggle;
    langToggle.title = t.toggle;
    applyStyleLabel();
    update();
}

function isSport() {
    return document.documentElement.classList.contains('sport');
}

function applyStyleLabel() {
    const t = I18N[lang];
    styleToggle.textContent = isSport() ? t.styleToRaw : t.styleToSport;
}

styleToggle.addEventListener('click', () => {
    const sport = !isSport();
    document.documentElement.classList.toggle('sport', sport);
    try {
        localStorage.setItem('run-style', sport ? 'sport' : 'raw');
    } catch (e) {
        // storage unavailable; the switch still works for this page load
    }
    applyStyleLabel();
});

langToggle.addEventListener('click', () => {
    lang = lang === 'fr' ? 'en' : 'fr';
    try {
        localStorage.setItem('run-lang', lang);
    } catch (e) {
        // storage unavailable; toggle still works for this page load
    }
    applyLang();
});

for (const el of [paceVMA, paceInput, durationInput, durationPaceInput, distToCover, durationGoal]) {
    el.addEventListener('input', update);
}
paceVMA.addEventListener('change', update);

applyLang();
