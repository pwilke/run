"use strict";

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

const DISTANCES = [
    // [km, label, %VMA held over that distance]
    [0.1, "100m", 100],
    [0.2, "200m", 100],
    [0.4, "400m", 98],
    [0.8, "800m", 95],
    [1, "1000m", 90],
    [5, "5k", 90],
    [10, "10k", 90],
    [21.1, "Semi-marathon", 85],
    [42.2, "Marathon", 80],
];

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
    const useVMA = paceVMA.checked;
    const headers = ["Distance", "Temps", "Allure", "Vitesse"];
    if (useVMA) headers.push("%VMA");

    const table = document.createElement('table');
    const head = table.insertRow();
    for (const h of headers) head.appendChild(cell('th', h));

    for (const [d, label, prc] of DISTANCES) {
        const p = useVMA ? (100 / prc) * pace : pace;
        const row = table.insertRow();
        row.appendChild(cell('td', label));
        row.appendChild(cell('td', stringOfTime(d * p)));
        row.appendChild(cell('td', formatPace(p) + '/km'));
        row.appendChild(cell('td', speedText(p)));
        if (useVMA) row.appendChild(cell('td', prc + ' %'));
    }
    dists.replaceChildren(table);
}

function updatePace() {
    const pace = parseTime(paceInput.value);
    if (pace === null || pace <= 0) {
        paceOutput.textContent = '—';
        speedOutput.textContent = '—';
        dists.textContent = "Allure invalide (exemples : 3'25, 3m25s, 3:25).";
        return;
    }
    paceOutput.textContent = formatPace(pace);
    speedOutput.textContent = paceToSpeed(pace);
    updateDists(pace);
}

function updateDurations() {
    const duration = parseTime(durationInput.value);
    const pace = parseTime(durationPaceInput.value);
    if (duration === null || pace === null || pace <= 0) {
        durations.textContent = "Saisissez une allure et une durée valides.";
        return;
    }
    const dist = round(duration / pace, 2);
    durations.textContent = "En " + stringOfTime(duration) + " à " + formatPace(pace)
        + "/km, je parcourrai " + dist + " km";
}

function updatePaceForDistance() {
    const dist = parseDistance(distToCover.value);
    const goal = parseTime(durationGoal.value);
    if (dist === null || goal === null || goal <= 0) {
        paceForDistance.textContent = "Saisissez une distance et un objectif de temps valides.";
        return;
    }
    const pace = goal / dist;
    paceForDistance.textContent = "Il faut courir à " + formatPace(pace) + "/km ("
        + speedText(pace) + ") pour couvrir " + dist + " km en " + stringOfTime(goal);
}

function update() {
    updatePace();
    updateDurations();
    updatePaceForDistance();
}

for (const el of [paceVMA, paceInput, durationInput, durationPaceInput, distToCover, durationGoal]) {
    el.addEventListener('input', update);
}
paceVMA.addEventListener('change', update);

update();
