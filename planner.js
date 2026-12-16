"use strict";

// Objectives, training plans and import/export. Uses the globals of
// time.js, patterns.js, plan.js and run.js (loaded before this file).

const objList = document.getElementById('objectives');
const objForm = document.getElementById('objForm');
const objError = document.getElementById('objError');
const planObjective = document.getElementById('planObjective');
const planPattern = document.getElementById('planPattern');
const planDays = document.getElementById('planDays');
const planOut = document.getElementById('planOut');
const dataExport = document.getElementById('dataExport');
const dataImportBtn = document.getElementById('dataImportBtn');
const dataImport = document.getElementById('dataImport');
const dataMsg = document.getElementById('dataMsg');

let planObjectiveId = null; // objective shown in the plan section

function el(tag, attrs, ...children) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
        if (k === 'class') e.className = v;
        else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
        else e.setAttribute(k, v);
    }
    for (const c of children) {
        if (c !== null && c !== undefined && c !== false) e.append(c);
    }
    return e;
}

function formatDay(day, opts) {
    return new Date(day * DAY_MS).toLocaleDateString(I18N[lang].locale,
        Object.assign({ timeZone: 'UTC' }, opts));
}
const longDate = (day) => formatDay(day, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
const shortDate = (day) => formatDay(day, { weekday: 'short', day: 'numeric', month: 'short' });

// Pace at VMA, or null when the calculator is not in VMA mode.
function vmaPace() {
    if (!paceVMA.checked) return null;
    const p = parseTime(paceInput.value);
    return p && p > 0 ? p : null;
}

function sortedObjectives() {
    return [...data.objectives].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

function findPattern(id) {
    return PATTERNS.find((p) => p.id === id) || null;
}

function suggestedPatterns(objective) {
    const d = parseDistance(objective.distance);
    return d === null ? [] : PATTERNS.filter((p) => Math.abs(p.distance - d) <= 1);
}

// --- objectives -----------------------------------------------------------

function objectiveDetails(o) {
    const t = I18N[lang];
    const parts = [];
    const dist = parseDistance(o.distance);
    const time = parseTime(o.time);
    if (dist !== null) parts.push(dist + ' km');
    if (time !== null && time > 0) parts.push(stringOfTime(time));
    if (dist !== null && time !== null && time > 0) {
        const pace = time / dist;
        let p = formatPace(pace) + '/km';
        const vma = vmaPace();
        if (vma) p += ' (' + Math.round(vma / pace * 100) + ' % VMA)';
        parts.push(p);
    }
    return parts.join(' · ');
}

function renderObjectives() {
    const t = I18N[lang];
    const now = today();
    const items = sortedObjectives().map((o) => {
        const day = isoToDay(o.date);
        const left = day - now;
        const name = o.url
            ? el('a', { href: o.url, target: '_blank', rel: 'noopener noreferrer' }, o.name)
            : el('strong', {}, o.name);
        return el('div', { class: 'objective' + (left < 0 ? ' past' : '') },
            el('div', { class: 'obj-head' },
                name, ' ',
                el('span', { class: 'obj-date' }, longDate(day)), ' ',
                el('span', { class: 'badge' }, t.daysLeft(left))),
            el('div', { class: 'obj-details' }, objectiveDetails(o)),
            el('div', { class: 'obj-actions' },
                el('button', { type: 'button', onclick: () => useObjective(o) }, t.objUse), ' ',
                el('button', { type: 'button', onclick: () => showPlan(o) }, t.objPlan), ' ',
                el('button', { type: 'button', class: 'danger', onclick: () => deleteObjective(o) }, t.objDelete)));
    });
    objList.replaceChildren(...(items.length ? items : [el('p', { class: 'muted' }, t.objNone)]));
}

function useObjective(o) {
    if (o.distance) distToCover.value = o.distance;
    if (o.time) durationGoal.value = o.time;
    data.settings.goalDistance = distToCover.value;
    data.settings.goalTime = durationGoal.value;
    saveData();
    update();
    document.getElementById('fs-goal').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function showPlan(o) {
    planObjectiveId = o.id;
    renderPlan();
    document.getElementById('fs-plan').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function deleteObjective(o) {
    if (!confirm(I18N[lang].objDeleteConfirm(o.name))) return;
    data.objectives = data.objectives.filter((x) => x.id !== o.id);
    saveData();
    renderAll();
}

objForm.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = objForm.elements;
    const candidate = sanitizeData({ objectives: [{
        name: f.objName.value, distance: f.objDistance.value, date: f.objDate.value,
        time: f.objTime.value, url: f.objUrl.value,
    }] }).objectives[0];
    if (!candidate) {
        objError.textContent = I18N[lang].objInvalid;
        return;
    }
    const suggested = suggestedPatterns(candidate);
    if (suggested.length) {
        candidate.pattern = suggested[0].id;
        candidate.days = [...suggested[0].days];
    }
    data.objectives.push(candidate);
    saveData();
    objForm.reset();
    objError.textContent = '';
    planObjectiveId = candidate.id;
    renderAll();
});

// --- training plan ----------------------------------------------------------

function currentPlanObjective() {
    const list = sortedObjectives();
    let o = list.find((x) => x.id === planObjectiveId);
    if (!o) o = list.find((x) => isoToDay(x.date) >= today()) || list[list.length - 1];
    planObjectiveId = o ? o.id : null;
    return o || null;
}

function renderPlan() {
    const t = I18N[lang];
    const o = currentPlanObjective();
    planObjective.replaceChildren(...sortedObjectives().map((x) =>
        el('option', { value: x.id }, x.name + ' — ' + shortDate(isoToDay(x.date)))));
    planObjective.disabled = !o;
    if (!o) {
        planPattern.replaceChildren();
        planPattern.disabled = true;
        planDays.replaceChildren();
        planOut.replaceChildren(el('p', { class: 'muted' }, t.planNoObjective));
        return;
    }
    planObjective.value = o.id;

    // pattern list: suggested ones first
    const suggested = suggestedPatterns(o);
    const others = PATTERNS.filter((p) => !suggested.includes(p));
    planPattern.disabled = false;
    planPattern.replaceChildren(
        el('option', { value: '' }, t.planChoose),
        ...suggested.map((p) => el('option', { value: p.id }, p.name[lang] + ' (' + t.planSuggested + ')')),
        ...others.map((p) => el('option', { value: p.id }, p.name[lang])));
    const pattern = findPattern(o.pattern);
    planPattern.value = pattern ? pattern.id : '';

    // weekday checkboxes
    planDays.replaceChildren(...t.weekdays.map((name, d) => {
        const box = el('input', { type: 'checkbox', value: String(d) });
        box.checked = o.days.includes(d);
        box.disabled = !pattern;
        box.addEventListener('change', () => {
            o.days = box.checked ? [...o.days, d].sort((a, b) => a - b) : o.days.filter((x) => x !== d);
            saveData();
            renderPlan();
        });
        return el('label', { class: 'day' }, box, ' ' + name);
    }));
    if (!pattern) {
        planOut.replaceChildren();
        return;
    }

    const out = [];
    const nSlots = pattern.days.length;
    if (o.days.length !== nSlots) {
        out.push(el('p', { class: 'warning' }, t.planDaysNeeded(nSlots, o.days.length), ' ',
            el('button', { type: 'button', onclick: () => {
                o.days = [...pattern.days];
                saveData();
                renderPlan();
            } }, t.planProposal + ' (' + pattern.days.map((d) => t.weekdays[d]).join(', ') + ')')));
        planOut.replaceChildren(...out);
        return;
    }

    // slot i of the pattern goes on the i-th ticked day of the week
    out.push(el('p', { class: 'mapping' }, o.days.map((d, i) =>
        t.weekdays[d] + ' : ' + pattern.slots[lang][i]).join(' · ')));

    const plan = schedule(pattern, o.date, o.days);
    const now = today();
    const start = plan.sessions.length ? plan.sessions[0].day : plan.race;
    out.push(el('p', {}, t.planSummary({
        weeks: pattern.weeks.length, start: longDate(start), race: longDate(plan.race),
    })));
    if (start < now && plan.race >= now) out.push(el('p', { class: 'warning' }, t.planStartedPast));
    const vma = vmaPace();
    if (!vma) out.push(el('p', { class: 'muted' }, t.planNoVma));

    const nextDay = [...plan.sessions.map((s) => s.day), plan.race].find((d) => d >= now);
    const ctx = { o, pattern, plan, vma, now, nextDay };
    const view = data.settings.planView === 'list' ? 'list' : 'grid';
    const viewButton = (v, label) => el('button', {
        type: 'button',
        class: v === view ? 'active' : '',
        'aria-pressed': String(v === view),
        onclick: () => {
            data.settings.planView = v;
            saveData();
            renderPlan();
        },
    }, label);
    out.push(el('div', { class: 'view-switch' },
        viewButton('grid', t.planGrid), ' ', viewButton('list', t.planList)));
    out.push(view === 'grid' ? planGrid(ctx) : planList(ctx));

    out.push(el('p', {}, el('button', { type: 'button', onclick: () => downloadIcs(o, pattern, plan, vma) }, t.planIcs)));
    planOut.replaceChildren(...out);
}

const raceLabel = (o) => I18N[lang].planRace + ' : ' + o.name + (o.time ? ' (' + o.time + ')' : '');
const dayClass = (day, ctx) => (day < ctx.now ? 'past' : day === ctx.nextDay ? 'next' : '');

// One row per session, grouped by week.
function planList({ o, pattern, plan, vma, now, nextDay }) {
    const t = I18N[lang];
    const ctx = { now, nextDay };
    const table = el('table', { class: 'plan' });
    let week = 0;
    for (const s of plan.sessions) {
        if (s.week !== week) {
            week = s.week;
            table.append(el('tr', { class: 'week' }, el('th', { colspan: '2' }, t.planWeek(week))));
        }
        table.append(el('tr', { class: dayClass(s.day, ctx) },
            el('td', { class: 'date' }, shortDate(s.day)),
            el('td', {}, annotateZones(s.text, vma, ZONES, formatPace), ' ',
                el('span', { class: 'slot' }, pattern.slots[lang][s.slot]))));
    }
    table.append(el('tr', { class: 'race' + (plan.race === nextDay ? ' next' : '') },
        el('td', { class: 'date' }, shortDate(plan.race)),
        el('td', {}, raceLabel(o))));
    return table;
}

// One row per week, one column per training day (and race day).
function planGrid({ o, pattern, plan, vma, now, nextDay }) {
    const t = I18N[lang];
    const ctx = { now, nextDay };
    const raceWd = weekdayOf(plan.race);
    const cols = [...new Set([...o.days, raceWd])].sort((a, b) => a - b);
    const byDay = new Map(plan.sessions.map((s) => [s.day, s]));
    const raceMonday = plan.race - raceWd;
    const nWeeks = pattern.weeks.length;

    const head = el('tr', {}, el('th', {}),
        ...cols.map((d) => {
            const slot = o.days.indexOf(d);
            return el('th', {}, t.weekdays[d],
                slot >= 0 ? el('span', { class: 'slot' }, pattern.slots[lang][slot]) : null);
        }));
    const rows = [];
    for (let w = 1; w <= nWeeks; w++) {
        const monday = raceMonday - (nWeeks - w) * 7;
        const cells = cols.map((d) => {
            const day = monday + d;
            const dnum = el('span', { class: 'dnum' }, formatDay(day, { day: 'numeric' }));
            if (day === plan.race) {
                return el('td', { class: 'race' + (day === nextDay ? ' next' : '') }, dnum, raceLabel(o));
            }
            const s = byDay.get(day);
            if (!s) return el('td', { class: 'rest' + (day > plan.race ? ' after' : '') });
            return el('td', { class: dayClass(day, ctx) }, dnum,
                annotateZones(s.text, vma, ZONES, formatPace));
        });
        rows.push(el('tr', {},
            el('th', { class: 'wk' }, t.planWeekShort(w),
                el('span', { class: 'slot' }, formatDay(monday, { day: 'numeric', month: 'short' }))),
            ...cells));
    }
    return el('div', { class: 'grid-wrap' }, el('table', { class: 'plan-grid' }, el('thead', {}, head), el('tbody', {}, ...rows)));
}

planObjective.addEventListener('change', () => {
    planObjectiveId = planObjective.value;
    renderPlan();
});

planPattern.addEventListener('change', () => {
    const o = currentPlanObjective();
    const pattern = findPattern(planPattern.value);
    o.pattern = pattern ? pattern.id : '';
    o.days = pattern ? [...pattern.days] : [];
    saveData();
    renderPlan();
});

function download(filename, type, text) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = el('a', { href: url, download: filename });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function slug(s) {
    return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
        .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'plan';
}

function downloadIcs(o, pattern, plan, vma) {
    const t = I18N[lang];
    const events = plan.sessions.map((s) => ({
        iso: s.iso,
        summary: annotateZones(s.text, vma, ZONES, formatPace),
        description: pattern.slots[lang][s.slot] + ' — ' + pattern.name[lang],
    }));
    events.push({
        iso: o.date,
        summary: t.planRace + ' : ' + o.name + (o.time ? ' (' + o.time + ')' : ''),
        description: o.url || '',
    });
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    download('plan-' + slug(o.name) + '.ics', 'text/calendar', toICS(events, stamp));
}

// --- import / export ------------------------------------------------------

dataExport.addEventListener('click', () => {
    const payload = {
        app: 'pwilke.fr/run',
        version: 1,
        exported: new Date().toISOString(),
        lang,
        style: isSport() ? 'sport' : 'raw',
        settings: data.settings,
        objectives: data.objectives,
    };
    download('run-' + dayToIso(today()) + '.json', 'application/json',
        JSON.stringify(payload, null, 2) + '\n');
});

dataImportBtn.addEventListener('click', () => dataImport.click());

dataImport.addEventListener('change', async () => {
    const t = I18N[lang];
    const file = dataImport.files[0];
    dataImport.value = '';
    if (!file) return;
    let imported;
    try {
        imported = sanitizeData(JSON.parse(await file.text()));
    } catch (e) {
        dataMsg.textContent = t.dataImportError;
        return;
    }
    if (!confirm(t.dataImportConfirm)) return;
    data = { settings: imported.settings, objectives: imported.objectives };
    saveData();
    applySettings();
    try {
        if (imported.lang) localStorage.setItem('run-lang', imported.lang);
        if (imported.style) localStorage.setItem('run-style', imported.style);
    } catch (e) {
        // storage unavailable: apply for this page load only
    }
    if (imported.lang) lang = imported.lang;
    if (imported.style) document.documentElement.classList.toggle('sport', imported.style === 'sport');
    planObjectiveId = null;
    applyLang();
    dataMsg.textContent = I18N[lang].dataImported(data.objectives.length);
});

// --------------------------------------------------------------------------

function renderAll() {
    renderObjectives();
    renderPlan();
}

updateHooks.push(renderAll);
renderAll();
