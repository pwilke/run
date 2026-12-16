"use strict";

// Training patterns, from the plans in ~/Documents/dev/runs/mkcal.
//
// To add one, push an object to PATTERNS:
//   id        unique, stays stable (objectives remember it)
//   name      { fr, en }
//   distance  race distance in km, used to suggest patterns for an objective
//   days      proposed weekday of each slot, 0 = Monday ... 6 = Sunday
//   slots     { fr, en } label of each slot, same length as days
//   weeks     one array per week, oldest first; one session per slot, or
//             null for none. The last week is the race week: the race itself
//             is added on the objective's date, and sessions falling on or
//             after it are dropped.
// Sessions are free text. Zones EF, AS42, AS21, AS10 and AS5 get the
// runner's pace appended, from their VMA and the percentages in ZONES.

// Percent of VMA held in each zone.
const ZONES = { EF: 70, AS42: 80, AS21: 85, AS10: 90, AS5: 95 };

const PATTERNS = [
    {
        id: 'marathon-12w-5',
        name: {
            fr: 'Marathon — 12 semaines, 5 séances',
            en: 'Marathon — 12 weeks, 5 sessions',
        },
        source: 'prepa.csv (Marathon de Nantes 2026)',
        distance: 42.195,
        days: [0, 1, 3, 4, 6],
        slots: {
            fr: ['Footing', 'Fractionné', 'Footing', 'Côtes / lignes droites', 'Sortie longue'],
            en: ['Easy run', 'Intervals', 'Easy run', 'Hills / strides', 'Long run'],
        },
        weeks: [
            ["45' EF", "20' EF + 8x1'30 AS5 + 5' EF", "40' EF", "20' EF + 6x10s côte r=1'30 + 5' EF", "40' EF + 5x5' AS42 r=3' EF + 5' EF"],
            ["50' EF", "20' EF + 10x1'30 AS5 + 5' EF", "40' EF", "20' EF + 8x10s côte r=1'30 + 5' EF", "50' EF + 4x7' AS42 r=2' EF + 5' EF"],
            ["55' EF", "20' EF + 12x1'30 AS5 + 5' EF", "40' EF", "20' EF + 10x10s côte r=1'30 + 5' EF", "1h EF + 3x10' AS42 r=2' EF + 5' EF"],
            ["40' EF", "15' EF + 5x2' AS10 + 10' EF", "40' EF", "30' EF + 8x100m", "1h20 EF"],
            ["1h EF", "20' EF + 6x3' AS10 r=2' EF + 10' EF", "40' EF", "30' EF + 10x30\" côte + 5' EF", "1h EF + 4x10' AS42 r=2' EF + 5' EF"],
            ["1h05 EF", "20' EF + 3x8' AS21 r=2' EF + 10' EF", "40' EF", "30' EF + 12x30\" côte + 5' EF", "1h EF + 5x10' AS42 r=2' EF + 5' EF"],
            ["1h10 EF", "20' EF + 4x5' AS10 r=2' EF + 10' EF", "40' EF", "30' EF + 14x30\" côte + 5' EF", "1h10 EF + 4x15' AS42 r=2' EF + 5' EF"],
            ["40' EF", "15' EF + 5x2' AS10 r=1' EF + 10' EF", "40' EF", "30' EF + 8x100m", "1h30 EF"],
            ["1h15 EF", "20' EF + 3x10' AS21 + 10' EF", "40' EF", "30' EF + 8x45s côtes + 5' EF", "1h20 EF + 2x30' AS42 + 5' EF"],
            ["50' EF", "20' EF + 2x15' AS21 + 10' EF", "40' EF", "30' EF + 8x100m", "1h10 EF + 2x15' AS42 r=2' EF + 5' EF"],
            ["45' EF", "15' EF + 10x2' AS21 r=1' EF + 10' EF", "40' EF", "25' EF", "30' EF + 3x5' AS42 r=2'30 EF + 10' EF"],
            ["30' EF", null, "10' EF + 3x2' AS42 r=2' + 5' EF", "20' EF + 6x100m", null],
        ],
    },
    {
        id: 'marathon-8w-5',
        name: {
            fr: 'Marathon — 8 semaines (après un semi), 5 séances',
            en: 'Marathon — 8 weeks (after a half), 5 sessions',
        },
        source: 'prepa-2023-aout-semi-cancale-saint-malo.csv (Marathon Vert 2023)',
        distance: 42.195,
        days: [1, 2, 3, 5, 6],
        slots: {
            fr: ['Footing', 'Fractionné', 'Footing', 'Côtes / lignes droites', 'Sortie longue'],
            en: ['Easy run', 'Intervals', 'Easy run', 'Hills / strides', 'Long run'],
        },
        weeks: [
            ["1h EF + renfo musculaire", "20' EF + 6x3' AS10 r=2' EF + 10' EF", "40' EF", "30' EF + 10x30\" côtes + 5' EF", "1h EF + 4x10' AS42 r=2' EF + 5' EF"],
            ["1h05 EF", "20' EF + 3x8' AS21 r=2' EF + 10' EF", "40' EF", "30' EF + 12x30\" côtes + 5' EF", "1h EF + 5x10' AS42 r=2' EF + 5' EF"],
            ["1h10 EF", "20' EF + 4x5' AS10 r=2' EF + 10' EF", "40' EF", "30' EF + 14x30\" côtes + 5' EF", "1h10 EF + 4x15' AS42 r=2' EF + 5' EF"],
            ["40' EF", "15' EF + 5x2' AS10 r=1' EF + 10' EF", "40' EF", "30' EF + 8x100m accélérations", "1h30 EF"],
            ["1h15 EF", "20' EF + 3x10' AS21 r=2' EF + 10' EF", "40' EF", "30' EF + 8x45\" côtes + 5' EF", "1h20 EF + 2x30' AS42 r=5' EF + 5' EF"],
            ["50' EF", "20' EF + 2x15' AS21 r=2' EF + 10' EF", "40' EF", "30' EF + 8x100m accélérations", "1h10 EF + 2x15' AS42 r=2' EF + 5' EF"],
            ["45' EF", "15' EF + 10x2' AS10 r=1' EF + 10' EF", "40' EF", "25' EF", "30' EF + 3x5' AS42 r=2'30 EF + 10' EF"],
            ["30' EF", "Repos", "10' EF + 3x2' AS42 r=2' EF + 5' EF", "20' EF + 6x100m accélérations", null],
        ],
    },
    {
        id: 'half-8w-4',
        name: {
            fr: 'Semi-marathon — 8 semaines, 4 séances',
            en: 'Half marathon — 8 weeks, 4 sessions',
        },
        source: 'prepa-st-gilles.csv (Semi de Saint-Gilles 2024)',
        distance: 21.1,
        days: [0, 2, 4, 6],
        slots: {
            fr: ['Footing', 'Fractionné', 'Footing / côtes', 'Sortie longue'],
            en: ['Easy run', 'Intervals', 'Easy run / hills', 'Long run'],
        },
        weeks: [
            ["55' EF", "20' EF + 5x4' AS10 + 5' EF", "40' EF", "50' EF + 4x5' AS21 r=2' + 15' EF"],
            ["1h EF", "20' EF + 5x5' AS10 r=1'30 EF + 5' EF", "30' EF + 10x30\" côtes + 5' EF", "50' EF + 4x6' AS21 r=2' + 15' EF"],
            ["1h EF", "20' EF + 5x6' AS10 + 5' EF", "40' EF", "50' EF + 4x7' AS21 r=2' + 15' EF"],
            ["40' EF", "15' EF + 5x2' AS10 r=1' EF + 10' EF", "30' EF + 8x100m accélérations", "1h15 EF"],
            ["1h EF", "20' EF + 3x10' AS21 + 10' EF", "40' EF", "1h20 EF + 15' AS42 > AS10 + 5' EF"],
            ["50' EF", "20' EF + 2x15' AS21 r=2' EF + 10' EF", "20' EF + 10x45\" côtes + 5' EF", "1h20 EF + 20' AS42 > AS10 + 5' EF"],
            ["45' EF", "20' EF + 2x20' AS21 + 5' EF", "40' EF", "30' EF + 3x5' AS21 r=5' + 5' EF"],
            ["30' EF", "15' EF + 3x2' AS21 r=2' EF lent + 5' EF", "20' EF + 6x100m accélérations", null],
        ],
    },
    {
        // The source plan gave absolute paces for a 1h27 goal; they are
        // written here as zones so they follow the runner's VMA.
        id: 'half-6w-4',
        name: {
            fr: 'Semi-marathon — 6 semaines (après une course), 4 séances',
            en: 'Half marathon — 6 weeks (after a race), 4 sessions',
        },
        source: 'do.py (Semi Tout Rennes Court 2026)',
        distance: 21.1,
        days: [0, 1, 3, 4],
        slots: {
            fr: ['Fractionné', 'Footing', 'Footing', 'Séance spécifique / longue'],
            en: ['Intervals', 'Easy run', 'Easy run', 'Race pace / long run'],
        },
        weeks: [
            ["Repos complet après la course précédente", "30 à 40 min très facile (EF)", "35 à 40 min très facile (EF)", "45 à 50 min EF"],
            ["5 × 1000 m AS10, récupération 1'30. Réduire à 4 répétitions si les jambes sont encore lourdes", "45 à 50 min EF", "50 min EF + 6 × 20 s d'accélérations progressives", "Sortie longue 1h25 EF avec 15 min AS42 en fin de sortie"],
            ["4 × 2 km AS10, récupération 2 min", "45 à 50 min EF", "50 à 55 min EF", "3 × 3 km AS21, récupération 2'30. Chercher avant tout la régularité"],
            ["6 × 1000 m entre AS10 et AS5, récupération 1'30", "50 min très facile (EF)", "45 à 50 min EF + 4 × 20 s d'accélérations progressives", "Séance test clé : 2 × 5 km AS21, récupération 3 min en trot lent. Second bloc un peu plus vite si les sensations sont bonnes"],
            ["3 × 2 km AS10, récupération 2 min", "45 à 50 min EF", "40 à 45 min très facile (EF) + 4 × 20 s d'accélérations progressives", "3 × 2 km AS21, récupération 2 min. Séance spécifique légère, sans finir à bloc"],
            ["4 × 1000 m AS10, récupération 2 min", "40 min très facile (EF)", "35 min EF + 4 × 20 s d'accélérations progressives", "20 à 25 min très facile (EF)"],
        ],
    },
];

if (typeof module !== 'undefined') {
    module.exports = { ZONES, PATTERNS };
}
