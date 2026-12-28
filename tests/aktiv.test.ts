import { describe, expect, it } from 'vitest';
import * as A from '../src/kern/aktiv';
import { einheit, leer, pruefe } from '../src/kern/bestand';
import { liesPuls, maxPuls, zone } from '../src/kern/puls';
import type { Profil } from '../src/kern/typen';
import { TECHNIK, studieZu } from '../src/daten/technik';
import { UEBUNGEN } from '../src/daten/uebungen';

const profil: Profil = { name: '', geschlecht: 'm', geburtsjahr: 1995, groesse: 182, gewicht: 80, erfahrung: 1, tage: 3, ziel: 'aufbau', alltag: 1 };
const jetzt = new Date(2026, 11, 29, 18).getTime();
const gym = leer().gyms[0], um = { trainings: [], gym, profil, jetzt };
const neu = () => A.starte('t1', 'Test', 0, [{ uebung: 'barbell-bench-press', saetze: 2 }, { uebung: 'wide-grip-lat-pulldown', saetze: 2 }, { uebung: 'plank', saetze: 1 }], um);

describe('Laufendes Training', () => {
  it('führt durch alle Sätze und schließt ab', () => {
    let a = neu(); expect(A.offen(a)).toBe(5);
    a = A.satzFertig(a, 0, 2, jetzt, gym).a; expect(a.jetzt).toBe(0); expect(a.pause?.dauer).toBe(150);
    a = A.satzFertig(a, 0, 2, jetzt, gym).a; expect(a.jetzt).toBe(1);
    a = A.satzFertig(a, 1, 2, jetzt, gym).a; a = A.satzFertig(a, 1, 2, jetzt, gym).a;
    const r = A.satzFertig(a, 2, 2, jetzt + 60000, gym); expect(r.text).toBe('Alles geschafft'); expect(r.a.pause).toBeNull(); expect(A.allesFertig(r.a)).toBe(true);
    const t = A.abschluss(r.a, 80, jetzt + 120000)!; expect(t.eintraege.map((e) => e.saetze.length)).toEqual([2, 2, 1]); expect(t.eintraege[2].saetze[0].kg).toBe(0);
  });
  it('passt das Gewicht nach einem leichten Satz an', () => { const a = neu(), r = A.satzFertig(a, 0, 4, jetzt, gym); expect(r.a.zeilen[0].kg).toBe(a.zeilen[0].kg + 5); });
  it('lässt Sätze und den Rest weg, auch bei angefangener Übung', () => {
    let a = A.sollAendern(neu(), 0, -1); expect(a.zeilen[0].soll).toBe(1);
    a = A.satzFertig(neu(), 0, 2, jetzt, gym).a; a = A.restWeglassen(a, 0); expect(a.zeilen[0].soll).toBe(1); expect(a.jetzt).toBe(1);
    expect(A.restWeglassen(neu(), 0).zeilen).toHaveLength(2);
  });
  it('gelöschter Satz ist wieder offen', () => { let a = A.satzFertig(neu(), 0, 2, jetzt, gym).a; a = A.satzLoeschen(a, 0, 0); expect(a.zeilen[0].fertig).toHaveLength(0); expect(A.offen(a)).toBe(5); });
  it('tauschen behält gemachte Sätze', () => {
    const a = A.satzFertig(neu(), 0, 2, jetzt, gym).a, b = A.tausche(a, 0, 'machine-chest-press', um);
    expect(b.zeilen.map((z) => z.uebung)).toEqual(['barbell-bench-press', 'machine-chest-press', 'wide-grip-lat-pulldown', 'plank']); expect(b.jetzt).toBe(1); expect(b.zeilen[1].soll).toBe(1); expect(A.offen(b)).toBe(4);
    expect(A.tausche(neu(), 1, 'pull-up', um).zeilen).toHaveLength(3);
  });
  it('verschieben behält die aktive Übung', () => { const a = A.verschiebe(neu(), 0, 2); expect(a.zeilen[a.jetzt].uebung).toBe('barbell-bench-press'); expect(a.jetzt).toBe(2); });
  it('letzte Übung entfernen, auch wenn nichts übrig bleibt', () => { let a = neu(); for (let i = 0; i < 3; i++) a = A.uebungWeg(a, 0); expect(a.zeilen).toHaveLength(0); expect(a.jetzt).toBe(0); expect(A.abschluss(a, 80, jetzt)).toBeNull(); });
  it('hängt eine Übung an, auch wenn schon alles fertig ist', () => { let a = A.starte('x', 'X', null, [{ uebung: 'plank', saetze: 1 }], um); a = A.satzFertig(a, 0, 2, jetzt, gym).a; a = A.uebungDazu(a, 'crunch', um); expect(a.jetzt).toBe(1); expect(A.allesFertig(a)).toBe(false); });
  it('vergessenes Beenden verfälscht die Dauer nicht', () => { const a = A.satzFertig(neu(), 0, 2, jetzt, gym).a; expect(A.abschluss(a, 80, jetzt + 9 * 3600_000)!.ende).toBe(jetzt + 300_000); });
  it('Puls nur mit genug Werten', () => { let a = A.satzFertig(neu(), 0, 2, jetzt, gym).a; a = A.pulsDazu(a, 120); expect(A.abschluss(a, 80, jetzt)!.puls).toBeUndefined(); for (let i = 0; i < 10; i++) a = A.pulsDazu(a, 140); expect(A.abschluss(a, 80, jetzt)!.puls).toEqual({ mittel: 138, max: 140 }); });
});

describe('Garmin-Puls', () => {
  const b = (...x: number[]) => Buffer.from(x).toString('base64');
  it('liest ein und zwei Bytes', () => { expect(liesPuls(b(0, 142))).toBe(142); expect(liesPuls(b(0x16, 98, 1, 2))).toBe(98); expect(liesPuls(b(1, 0x90, 0))).toBe(144); });
  it('verwirft Unsinn', () => { expect(liesPuls(b(0, 0))).toBeNull(); expect(liesPuls(b(0))).toBeNull(); expect(liesPuls('??')).toBeNull(); expect(liesPuls(b(1, 5))).toBeNull(); });
  it('Zonen', () => { const m = maxPuls(31); expect(m).toBe(186); expect(zone(100, m)).toBe(1); expect(zone(180, m)).toBe(5); });
});

describe('Bestand', () => {
  it('übersteht Speichern und Laden', () => { const x = { ...leer(), profil, aktiv: neu(), trainings: [A.abschluss(A.satzFertig(neu(), 0, 2, jetzt, gym).a, 80, jetzt)!] }; expect(pruefe(JSON.parse(JSON.stringify(x)))).toEqual(JSON.parse(JSON.stringify(x))); });
  it('lehnt Fremdes ab und rettet den Rest', () => {
    for (const x of [null, 5, 'x', [], {}, { version: 2 }]) expect(pruefe(x)).toBeNull();
    const r = pruefe({ version: 1, profil: { gewicht: 'viel' }, trainings: [null, { id: 1, beginn: 5, ende: 3, eintraege: [{ uebung: 'gibt-es-nicht', saetze: [{ kg: 1, wdh: 1 }] }, { uebung: 'plank', saetze: [{ kg: 0, wdh: 30 }, { kg: NaN, wdh: 2 }] }] }], gyms: 'x', aktiv: { id: 'a' }, plaene: { '3:0': [{ uebung: 'weg', saetze: 3 }], '__proto__': [] } })!;
    expect(r.profil).toBeNull(); expect(r.trainings).toHaveLength(1); expect(r.trainings[0].eintraege).toHaveLength(1); expect(r.trainings[0].eintraege[0].saetze).toHaveLength(1); expect(r.aktiv).toBeNull(); expect(r.plaene).toEqual({}); expect(r.gyms).toHaveLength(1);
  });
  it('"Nur heute" gilt nur heute', () => {
    const b = { ...leer(), profil, heute: { key: '3:0', tag: '2026-12-29', zeilen: [{ uebung: 'plank', saetze: 2 }] } };
    expect(einheit(b, 0, jetzt).zeilen).toHaveLength(1); expect(einheit(b, 0, jetzt + 86_400_000).zeilen).toHaveLength(5); expect(einheit(b, 1, jetzt).zeilen).toHaveLength(5); expect(einheit(b, 0, jetzt, false).zeilen).toHaveLength(5);
  });
});
it('jede Übung hat Technik und Quelle', () => { for (const u of UEBUNGEN) { expect(TECHNIK[u.muster].schritte).toHaveLength(3); expect(studieZu(u).url).toMatch(/^https:/); } });
