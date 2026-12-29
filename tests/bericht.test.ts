import { expect, it } from 'vitest';
import { bericht } from '../src/kern/bericht';
import { leer, type Bestand } from '../src/kern/bestand';
import type { Satz, Training } from '../src/kern/typen';
import { plusTage } from '../src/kern/zeit';

const JETZT = new Date(2026, 11, 29, 20).getTime(), S = (kg: number, wdh: number, rir: number): Satz => ({ kg, wdh, rir, zeit: 1 });
const T = (vor: number, x: Partial<Training>): Training => { const t = plusTage(JETZT, -vor); return { id: 't' + vor, name: 'Push', einheit: 0, beginn: t, ende: t + 3600_000, gym: 'stamm', koerper: 80, eintraege: [], ...x }; };
const B: Bestand = { ...leer(), profil: { name: 'Geheim', geschlecht: 'm', geburtsjahr: 1995, groesse: 182, gewicht: 80, erfahrung: 1, tage: 2, split: 'ppl', ziel: 'aufbau', alltag: 0 },
  trainings: [T(200, { id: 'x', eintraege: [{ uebung: 'barbell-bench-press', saetze: [S(70, 8, 2)] }] }), T(3, { id: 'lo-1', kcal: 341, puls: { mittel: 121, max: 160 }, eintraege: [{ uebung: 'barbell-bench-press', saetze: [S(82.5, 7, 1), S(80, 8, 2)] }, { uebung: 'lever-seated-row', fremd: 'Machine\nRow', saetze: [S(35, 10, 1)] }] })],
  laeufe: [{ id: 'eigen-1', beginn: plusTage(JETZT, -1), minuten: 45, km: 0, art: 'Squash', hart: 1 }], wiegen: [{ tag: '2026-12-20', kg: 81.4 }], essen: [{ id: 'e', zeit: JETZT, name: 'x', kcal: 700, eiweiss: 40 }] };

it('enthält alles Wichtige, aber nicht den Namen', () => {
  const x = bericht(B, JETZT);
  expect(x).toContain('Bankdrücken: 82,5 × 7 (1), 80 × 8 (2)'); expect(x).toMatch(/341 kcal, Puls im Schnitt 121.*importiert/); expect(x).toMatch(/Squash, 45 Min\., hart, ~\d+ kcal/);
  expect(x).toContain('Machine Row (in Plates ähnlich:'); expect(x).toContain('2026-12-20 81,4 kg'); expect(x).toContain('2026-12-29: 700 kcal, 40 g'); expect(x).toMatch(/- Push.*Sätze/);
  expect(x).toMatch(/Bankdrücken: 2026-06 70 × 8 \(2\), 2026-12 80 × 8 \(2\)/); expect(x.match(/^### /gm)).toHaveLength(1);
  expect(x).not.toMatch(/Geheim|NaN|undefined|null/);
});
it('geht auch ohne Daten', () => { expect(bericht(leer(), JETZT)).toContain('Keine.'); });
