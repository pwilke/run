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
        objectivesLegend: "Mes objectifs",
        objName: "Course :",
        objDistance: "Distance (km) :",
        objDate: "Date :",
        objTime: "Objectif de temps :",
        objUrl: "Site de la course :",
        objAdd: "Ajouter",
        objNone: "Aucun objectif pour l'instant.",
        objInvalid: "Saisissez au moins un nom et une date.",
        objUse: "Calculer",
        objPlan: "Plan",
        objDelete: "Supprimer",
        objEdit: "Modifier",
        objSave: "Enregistrer",
        objCancel: "Annuler",
        objDateChangeConfirm: "La date change : les modifications de son plan d'entraînement seront effacées. Continuer ?",
        planClickToEdit: "Cliquez sur une séance pour la modifier, ou sur un jour vide pour en ajouter une.",
        planClickToEditList: "Cliquez sur une séance pour la modifier (en grille, cliquez sur un jour vide pour en ajouter une).",
        planEditTitle: (d) => `Séance du ${d}`,
        planEditOriginal: (s) => `Modèle : ${s}`,
        planEditHelp: "Allures reconnues : EF, AS42, AS21, AS10, AS5.",
        planEditSave: "Enregistrer",
        planEditDelete: "Supprimer la séance",
        planEditRevert: "Revenir au modèle",
        planEditCancel: "Annuler",
        planEdited: "modifiée",
        planAdded: "ajoutée",
        planRemoved: "supprimée",
        planResetEdits: (n) => `Rétablir le modèle (${n} modification${n > 1 ? 's' : ''})`,
        planResetConfirm: "Effacer toutes les modifications de ce plan ?",
        planEditsDiscardConfirm: "Changer de modèle ou de jours efface les modifications de ce plan. Continuer ?",
        objDeleteConfirm: (name) => `Supprimer l'objectif « ${name} » ?`,
        daysLeft: (n) => (n > 0 ? `J-${n}` : n === 0 ? "aujourd'hui" : 'passé'),
        planLegend: "Plan d'entraînement",
        planObjective: "Objectif :",
        planPattern: "Modèle :",
        planChoose: "— choisir —",
        planSuggested: "conseillé",
        planDays: "Jours d'entraînement :",
        planDaysNeeded: (n, m) => `Ce modèle a ${n} séances par semaine : cochez ${n} jours (${m} cochés).`,
        planProposal: "Jours proposés par le modèle",
        planNoObjective: "Ajoutez d'abord un objectif.",
        planSummary: (d) => `${d.weeks} semaines, du ${d.start} au ${d.race}.`,
        planStartedPast: "Attention : ce plan aurait dû commencer avant aujourd'hui.",
        planNoVma: "Cochez VMA et saisissez votre allure VMA pour voir l'allure de chaque séance.",
        planWeek: (n) => `Semaine ${n}`,
        planWeekShort: (n) => `S${n}`,
        planGrid: "Grille",
        planList: "Liste",
        planRace: "Course",
        planIcs: "Télécharger le calendrier (.ics)",
        dataLegend: "Mes données",
        dataHelp: "Vos réglages et objectifs sont enregistrés dans ce navigateur.",
        dataExport: "Exporter (JSON)",
        dataImport: "Importer",
        dataImportConfirm: "Remplacer vos réglages et objectifs par ceux du fichier ?",
        dataImportError: "Fichier illisible : ce n'est pas un export de cette page.",
        dataImported: (n) => `Importé : ${n} objectif(s).`,
        weekdays: ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'],
        locale: 'fr-FR',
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
        objectivesLegend: "My objectives",
        objName: "Race:",
        objDistance: "Distance (km):",
        objDate: "Date:",
        objTime: "Time goal:",
        objUrl: "Race website:",
        objAdd: "Add",
        objNone: "No objectives yet.",
        objInvalid: "Enter at least a name and a date.",
        objUse: "Calculate",
        objPlan: "Plan",
        objDelete: "Delete",
        objEdit: "Edit",
        objSave: "Save",
        objCancel: "Cancel",
        objDateChangeConfirm: "The date changes: its training plan edits will be discarded. Continue?",
        planClickToEdit: "Click a session to edit it, or an empty day to add one.",
        planClickToEditList: "Click a session to edit it (in the grid, click an empty day to add one).",
        planEditTitle: (d) => `Session on ${d}`,
        planEditOriginal: (s) => `Pattern: ${s}`,
        planEditHelp: "Recognised paces: EF, AS42, AS21, AS10, AS5.",
        planEditSave: "Save",
        planEditDelete: "Remove session",
        planEditRevert: "Back to the pattern",
        planEditCancel: "Cancel",
        planEdited: "edited",
        planAdded: "added",
        planRemoved: "removed",
        planResetEdits: (n) => `Reset to the pattern (${n} edit${n > 1 ? 's' : ''})`,
        planResetConfirm: "Discard all edits to this plan?",
        planEditsDiscardConfirm: "Changing the pattern or the days discards this plan's edits. Continue?",
        objDeleteConfirm: (name) => `Delete objective “${name}”?`,
        daysLeft: (n) => (n > 1 ? `in ${n} days` : n === 1 ? 'tomorrow' : n === 0 ? 'today' : 'past'),
        planLegend: "Training plan",
        planObjective: "Objective:",
        planPattern: "Pattern:",
        planChoose: "— choose —",
        planSuggested: "suggested",
        planDays: "Training days:",
        planDaysNeeded: (n, m) => `This pattern has ${n} sessions a week: tick ${n} days (${m} ticked).`,
        planProposal: "Days proposed by the pattern",
        planNoObjective: "Add an objective first.",
        planSummary: (d) => `${d.weeks} weeks, from ${d.start} to ${d.race}.`,
        planStartedPast: "Note: this plan should have started before today.",
        planNoVma: "Tick VMA and enter your VMA pace to see each session's pace.",
        planWeek: (n) => `Week ${n}`,
        planWeekShort: (n) => `W${n}`,
        planGrid: "Grid",
        planList: "List",
        planRace: "Race",
        planIcs: "Download calendar (.ics)",
        dataLegend: "My data",
        dataHelp: "Your settings and objectives are saved in this browser.",
        dataExport: "Export (JSON)",
        dataImport: "Import",
        dataImportConfirm: "Replace your settings and objectives with the file's?",
        dataImportError: "Unreadable file: not an export from this page.",
        dataImported: (n) => `Imported: ${n} objective(s).`,
        weekdays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        locale: 'en-GB',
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

// Settings and objectives, saved in this browser (see plan.js sanitizeData).
const STORE_KEY = 'run-data';
function loadData() {
    try {
        return sanitizeData(JSON.parse(localStorage.getItem(STORE_KEY) || '{}'));
    } catch (e) {
        return { settings: {}, objectives: [] };
    }
}
let data = loadData();
function saveData() {
    try {
        localStorage.setItem(STORE_KEY, JSON.stringify({
            settings: data.settings, objectives: data.objectives,
        }));
    } catch (e) {
        // storage unavailable or full: keep working for this page load
    }
}

const SETTING_INPUTS = {
    pace: paceInput,
    goalDistance: distToCover,
    goalTime: durationGoal,
    durationPace: durationPaceInput,
    duration: durationInput,
};
function applySettings() {
    for (const [key, input] of Object.entries(SETTING_INPUTS)) {
        if (typeof data.settings[key] === 'string') input.value = data.settings[key];
    }
    if (typeof data.settings.vma === 'boolean') paceVMA.checked = data.settings.vma;
}
applySettings();
for (const [key, input] of Object.entries(SETTING_INPUTS)) {
    input.addEventListener('input', () => {
        data.settings[key] = input.value;
        saveData();
    });
}
paceVMA.addEventListener('change', () => {
    data.settings.vma = paceVMA.checked;
    saveData();
});

// Called after every recomputation and language change (see planner.js).
const updateHooks = [];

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
    for (const hook of updateHooks) hook();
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
