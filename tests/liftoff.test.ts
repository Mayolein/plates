import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { gibtEs, uebung } from '../src/daten/uebungen';
import { leer, pruefe } from '../src/kern/bestand';
import { fortschritt } from '../src/kern/level';
import { csv, finde, lies, ohneDoppelte, wandle, type Datei, type Ziel } from '../src/kern/liftoff';
import { vorschlag } from '../src/kern/gewicht';
import { rekorde, volumen } from '../src/kern/statistik';
import type { Profil } from '../src/kern/typen';

const JETZT = new Date(2026, 11, 29, 12).getTime(), KOPF = 'Date,Duration,Workout Name,Exercise Name,Set Order,Weight,Reps,Distance,Seconds,RPE,Notes';
const P: Profil = { name: '', geschlecht: 'm', geburtsjahr: 1995, groesse: 182, gewicht: 80, erfahrung: 1, tage: 2, ziel: 'aufbau', alltag: 1 };
const z = (name: string, nr: number, last: number, wdh: number, x: { t?: string; d?: string; km?: number; sek?: number; rpe?: string; titel?: string } = {}) => `${x.t ?? '2026-12-20 18:00:00'},${x.d ?? '00 hours 50 minutes 00 seconds'},${x.titel ?? ''},${name},${nr},${last},${wdh},${x.km ?? 0},${x.sek ?? 0},${x.rpe ?? ''},`;
const datei = (...l: string[]) => lies([KOPF, ...l].join('\n'), JETZT)!;
const ziele = (d: Datei): Record<string, Ziel | null> => Object.fromEntries(d.namen.map((n) => [n.name, finde(n.name)]));
const los = (d: Datei, einheit: 'lb' | 'kg' = 'lb') => wandle(d, ziele(d), { einheit, gym: 'stamm', koerper: 80 });

describe('Liftoff-Import', () => {
  it('liest CSV mit Anführungszeichen, BOM und Windows-Zeilen', () => { expect(csv('\uFEFFa,"b, ""c""\nd",e\r\n1,,2\r\n\r\n')).toEqual([['a', 'b, "c"\nd', 'e'], ['1', '', '2']]); });
  it('lehnt fremde Dateien ab', () => { for (const x of ['', '{}', 'a,b\n1,2', KOPF]) expect(lies(x, JETZT)).toBeNull(); });
  it('rechnet Pfund in glatte Kilo um und sortiert die Sätze', () => {
    const t = los(datei(z('Bench Press', 1, 110.2311310925, 8), z('Bench Press', 0, 88.184904874, 10), z('Bench Press', 2, 137.788913865, 5))).trainings[0];
    expect(t.eintraege).toHaveLength(1); expect(t.eintraege[0].saetze.map((s) => [s.kg, s.wdh])).toEqual([[40, 10], [50, 8], [62.5, 5]]); expect(t.einheit).toBeNull(); expect(t.name).toBe('Oberkörper');
    expect(new Date(t.beginn).getHours()).toBe(18); expect(t.ende - t.beginn).toBe(50 * 60_000);
    expect(los(datei(z('Bench Press', 0, 61.25, 8)), 'kg').trainings[0].eintraege[0].saetze[0].kg).toBe(61.25);
  });
  it('nimmt RPE als Reserve und den Namen aus der Datei', () => { const t = los(datei(z('Squat', 0, 100, 8, { rpe: '7', titel: 'Beintag' }), z('Squat', 1, 100, 8))).trainings[0]; expect(t.name).toBe('Beintag'); expect(t.eintraege[0].saetze.map((s) => s.rir)).toEqual([3, 1]); });
  it('schätzt nur unmögliche Dauern', () => { const x = los(datei(...[0, 1, 2].map((i) => z('Squat', i, 100, 8, { d: '00 hours 01 minutes 40 seconds' })), z('Squat', 0, 100, 8, { t: '2026-12-22 18:00:00', d: '01 hours 10 minutes 00 seconds' }))); expect(x.geschaetzt).toBe(1); expect(x.trainings.map((t) => (t.ende - t.beginn) / 60_000)).toEqual([15, 70]); });
  it('macht aus Laufen und Tennis Ausdauer', () => { const x = los(datei(z('Running', 0, 0, 0, { km: 3, sek: 1320 }), z('Tennis', 0, 0, 0, { sek: 3000, t: '2026-12-21 10:00:00' }))); expect(x.trainings).toEqual([]); expect(x.laeufe.map((l) => [l.art, l.km, l.minuten])).toEqual([['Laufen', 3, 22], ['Tennis', 0, 50]]); });
  it('Unterstützung bei Klimmzügen ist keine Last, Ähnliches zählt nicht als Bestwert', () => {
    const t = los(datei(z('Assisted Pull Ups', 0, 70.5, 8), z('Machine Lateral Raise', 0, 66.14, 10), z('Cable Lateral Raise', 0, 11.02, 10))).trainings, e = t[0].eintraege;
    expect(e.map((x) => [x.uebung, x.fremd, x.saetze[0].kg])).toEqual([['band-assisted-pull-up', undefined, 0], ['cable-lateral-raise', 'Machine Lateral Raise', 30], ['cable-lateral-raise', undefined, 5]]);
    expect(rekorde(t).map((x) => x.kg)).toEqual([5]); expect(vorschlag('cable-lateral-raise', t, leer().gyms[0], P, JETZT).kg).toBeLessThan(8); expect(volumen(t[0])).toBeGreaterThan(8 * 80 * 0.6 + 300);
  });
  it('Rudermaschine aus Liftoff bestimmt kein Gewicht, bis man sie selbst zuordnet', () => {
    const d = datei(...[0, 1, 2].map((i) => z('Machine Row', i, 242.5, 8))), v = (t: ReturnType<typeof los>['trainings']) => vorschlag('lever-seated-row', t, leer().gyms[0], P, JETZT).kg;
    expect(v(los(d).trainings)).toBeLessThan(50); expect(volumen(los(d).trainings[0])).toBeCloseTo(110 * 24, 0); expect(v(wandle(d, { 'Machine Row': { id: 'lever-seated-row', fremd: false } }, { einheit: 'lb', gym: 'stamm', koerper: 80 }).trainings)).toBeGreaterThan(80);
  });
  it('erkennt auch andere Schreibweisen, Unbekanntes bleibt offen', () => { for (const [n, id] of [['Triceps Pushdowns', 'triceps-pushdown'], ['Leg Press', 'leg-press'], ['Hip Thrusts', 'barbell-hip-thrust'], ['Pull Up', 'pull-up'], ['Goblet Squat', 'goblet-squat']]) expect(finde(n)?.id, n).toBe(id); expect(finde('Turkish Get Up')).toBeNull(); const d = datei(z('Turkish Get Up', 0, 20, 5), z('Squat', 0, 100, 5)); expect(los(d).trainings[0].eintraege).toHaveLength(1); });
  it('zählt kaputte Zeilen und lässt Zukunft weg', () => { const d = datei(z('Squat', 0, 100, 5), z('Squat', 1, 100, 5, { t: 'gestern' }), z('Squat', 1, 100, 5, { t: '2030-01-01 10:00:00' }), z('Squat', 1, -5, 5), 'x'); expect(d.kaputt).toBe(4); expect(los(d).trainings).toHaveLength(1); });
  it('Läufe aus Health kommen nicht doppelt', () => { const l = los(datei(z('Running', 0, 0, 0, { km: 3, sek: 1320 }))).laeufe; expect(ohneDoppelte(l, [{ id: 'h', beginn: new Date(2026, 11, 20, 7).getTime(), minuten: 23, km: 3.1, art: 'Laufen' }])).toEqual([]); expect(ohneDoppelte(l, [{ id: 'h', beginn: new Date(2026, 11, 19, 7).getTime(), minuten: 23, km: 3.1, art: 'Laufen' }])).toHaveLength(1); });
  // Echte Datei liegt nicht im Projekt: LIFTOFF=/pfad/zur/datei.csv npx vitest run tests/liftoff.test.ts
  it.skipIf(!process.env.LIFTOFF || !existsSync(process.env.LIFTOFF))('echte Datei: nichts geht verloren', () => {
    const text = readFileSync(process.env.LIFTOFF!, 'utf8'), d = lies(text, JETZT)!, x = los(d), roh = csv(text).slice(1), kraft = roh.filter((r) => Number(r[6]) > 0);
    expect(d.kaputt).toBe(0); expect(d.namen.filter((n) => !finde(n.name))).toEqual([]); for (const n of d.namen) expect(gibtEs(finde(n.name)!.id)).toBe(true);
    expect(x.trainings.reduce((a, t) => a + t.eintraege.reduce((b, e) => b + e.saetze.length, 0), 0)).toBe(kraft.length); expect(x.laeufe).toHaveLength(roh.length - kraft.length);
    const b = { ...leer(), profil: P, trainings: x.trainings, laeufe: x.laeufe }; expect(pruefe(JSON.parse(JSON.stringify(b)))).toEqual(b);
    const f = fortschritt(x.trainings, 2);
    console.log(x.trainings.length, 'Trainings', x.laeufe.length, 'Ausdauer', x.geschaetzt, 'geschätzt', Math.round(f.total / 1000), 't Level', f.level, '|', x.trainings.map((t) => t.name[0]).join(''), '| krumme kg:', [...new Set(x.trainings.flatMap((t) => t.eintraege.flatMap((e) => e.saetze.map((s) => s.kg))).filter((k) => (k * 2) % 1))].join(' '));
    for (const id of ['barbell-bench-press', 'wide-grip-lat-pulldown', 'barbell-back-squat', 'incline-dumbbell-press', 'lever-seated-row', 'leg-extension', 'dumbbell-lateral-raise']) { const v = vorschlag(id, x.trainings, leer().gyms[0], P, JETZT); console.log(uebung(id).name, v.kg, v.ziel, v.art, v.grund); }
  });
});
