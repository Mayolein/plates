import { describe, expect, it } from 'vitest';
import { leer, pruefe } from '../src/kern/bestand';
import { kcalText, ordneZu, trainingKcal, verbrannt, type Messung } from '../src/kern/energie';
import { bedarf } from '../src/kern/ernaehrung';
import { SPORTARTEN, ausHealth, beginnFuer, ohneGemessene, sortiert, sportKcal, sportLast, sportart } from '../src/kern/sport';
import { erholung } from '../src/kern/statistik';
import type { Lauf, Profil, Training } from '../src/kern/typen';
import { tagKey } from '../src/kern/zeit';

const JETZT = new Date(2026, 11, 29, 20, 0).getTime(), MIN = 60_000, H = 60 * MIN;
const L = (art: string, x: Partial<Lauf> = {}): Lauf => ({ id: 'eigen-1', beginn: JETZT - H, minuten: 60, km: 0, art, ...x });
const T = (x: Partial<Training> = {}): Training => ({ id: 't', name: 'A', einheit: 0, beginn: JETZT - 2 * H, ende: JETZT - H, gym: 'stamm', koerper: 80, eintraege: [{ uebung: 'barbell-bench-press', saetze: [{ kg: 80, wdh: 8, rir: 2, zeit: JETZT }] }], ...x });
const M = (x: Partial<Messung> = {}): Messung => ({ id: 'h1', beginn: JETZT - 2 * H, ende: JETZT - H, minuten: 60, km: 0, ...x });
const P: Profil = { name: '', geschlecht: 'm', geburtsjahr: 1996, groesse: 180, gewicht: 80, erfahrung: 1, tage: 3, ziel: 'halten', alltag: 1 };

describe('Sportarten', () => {
  it('Namen und Health-Nummern sind eindeutig', () => { const n = SPORTARTEN.map((s) => s.name), h = SPORTARTEN.flatMap((s) => ('hk' in s ? [...s.hk] : [])); expect(new Set(n).size).toBe(n.length); expect(new Set(h).size).toBe(h.length); });
  it('kennt die gewünschten aus Health', () => { expect([37, 48, 43, 50].map(ausHealth)).toEqual(['Laufen', 'Tennis', 'Squash', undefined]); });
  it('schätzt plausibel', () => { for (const s of SPORTARTEN) { const k = sportKcal(L(s.name), 80); expect(k, s.name).toBeGreaterThan(50); expect(k, s.name).toBeLessThan(800); } });
  it('Laufen rechnet mit dem Tempo', () => { expect(sportKcal(L('Laufen', { km: 10 }), 80)).toBeCloseTo(9 * 80); expect(sportKcal(L('Laufen', { km: 13 }), 80)).toBeGreaterThan(sportKcal(L('Laufen', { km: 10 }), 80)); expect(sportKcal(L('Laufen', { km: 90 }), 80)).toBe(15 * 80); });
  it('hart zählt mehr als locker', () => { expect(sportKcal(L('Squash', { hart: 1 }), 80)).toBeGreaterThan(sportKcal(L('Squash', { hart: -1 }), 80)); expect(sportLast(L('Squash', { hart: 1 }))[0][1]).toBeGreaterThan(sportLast(L('Squash'))[0][1]); });
  it('ermüdet die passenden Muskeln', () => {
    const z = (l: Lauf) => Object.fromEntries(erholung([], [l], JETZT).map((x) => [x.muskel, x.zustand]));
    expect(z(L('Laufen')).waden).toBe('muede'); expect(z(L('Schwimmen')).waden).toBe('bereit'); expect(z(L('Schwimmen')).ruecken).not.toBe('bereit'); expect(Object.values(z(L('Yoga'))).every((x) => x === 'bereit')).toBe(true); expect(z(L('Eigenbau')).vorne).not.toBe('bereit');
  });
  it('unbekannte Namen gehen', () => { expect(sportart('Surfen').met).toBeGreaterThan(1); });
  it('häufige zuerst, eigene Namen dabei, nichts doppelt', () => { const s = sortiert([L('Squash'), L('Squash'), L('Surfen')], JETZT); expect(s.slice(0, 3)).toEqual(['Squash', 'Surfen', 'Laufen']); expect(new Set(s).size).toBe(s.length); });
  it('legt den Beginn richtig', () => {
    expect(beginnFuer(0, 60, JETZT)).toBe(JETZT - H); const nachts = new Date(2026, 11, 29, 0, 20).getTime(); expect(tagKey(beginnFuer(0, 60, nachts))).toBe('2026-12-29');
    expect(new Date(beginnFuer(2, 60, JETZT)).getHours()).toBe(18); expect(tagKey(beginnFuer(2, 60, JETZT))).toBe('2026-12-27'); const alt = JETZT - 3 * H; expect(beginnFuer(0, 90, JETZT, alt)).toBe(alt); expect(tagKey(beginnFuer(1, 90, JETZT, alt))).toBe('2026-12-28');
  });
  it('übersteht Speichern und kaputte Werte', () => { const l = L('Squash', { hart: 1, kcal: 512 }), b = { ...leer(), laeufe: [l], trainings: [T({ kcal: 300 })] }; expect(pruefe(JSON.parse(JSON.stringify(b)))).toEqual(b); expect(pruefe({ ...b, laeufe: [{ ...l, hart: 9, kcal: 'x' }] })!.laeufe[0]).toEqual(L('Squash')); });
});
describe('Verbrannte Kalorien', () => {
  it('schätzt Krafttraining und deckelt vergessene Trainings', () => { expect(trainingKcal(T())).toBe(280); expect(trainingKcal(T({ beginn: JETZT - 20 * H }))).toBe(700); expect(kcalText(T(), 80)).toBe('~280 kcal'); expect(kcalText(T({ kcal: 341 }), 80)).toBe('341 kcal'); });
  it('Garmin-Krafttraining liefert Kalorien für das Training, keinen zweiten Eintrag', () => { const x = ordneZu([T()], [M({ beginn: JETZT - 2 * H - 5 * MIN, kcal: 341 })]); expect(x.trainings[0].kcal).toBe(341); expect(x.laeufe).toEqual([]); expect(verbrannt(x.trainings, x.laeufe, 80, 0, JETZT)).toBe(341); });
  it('auch wenn die Uhr es als Sport erfasst hat', () => { const x = ordneZu([T()], [M({ art: 'HIIT', kcal: 400 })]); expect(x.trainings[0].kcal).toBe(400); expect(x.laeufe).toEqual([]); });
  it('das eigene Training aus Health ohne Kalorien ändert nichts', () => { const t = [T()]; expect(ordneZu(t, [M()]).trainings).toBe(t); const g = [T({ kcal: 341 })]; expect(ordneZu(g, [M(), M({ id: 'h2', kcal: 341 })]).trainings).toBe(g); });
  it('Laufen nach dem Training bleibt eigener Sport', () => { const x = ordneZu([T()], [M({ art: 'Laufen', beginn: JETZT - H, ende: JETZT, kcal: 500, km: 9 })]); expect(x.trainings[0].kcal).toBeUndefined(); expect(x.laeufe).toHaveLength(1); expect(x.laeufe[0].kcal).toBe(500); });
  it('derselbe Lauf aus zwei Apps zählt einmal, mit Kalorien', () => { const x = ordneZu([], [M({ id: 'strava', art: 'Laufen' }), M({ id: 'garmin', art: 'Laufen', beginn: JETZT - 2 * H + MIN, kcal: 610 })]); expect(x.laeufe.map((l) => l.id)).toEqual(['garmin']); });
  it('Krafttraining ohne Gegenstück in Plates wird kein Sport', () => { expect(ordneZu([], [M({ kcal: 300 })]).laeufe).toEqual([]); });
  it('Messung ersetzt den Eintrag von Hand, zwei verschiedene Einheiten bleiben', () => { const h = [L('Tennis', { minuten: 90 })]; expect(ohneGemessene(h, [L('Tennis', { id: 'h', minuten: 78 })])).toEqual([]); expect(ohneGemessene(h, [L('Tennis', { id: 'h', minuten: 30 })])).toEqual(h); expect(ohneGemessene(h, [L('Laufen', { id: 'h', minuten: 90 })])).toEqual(h); });
  it('Sport hebt den Bedarf', () => { const l = Array.from({ length: 8 }, (_, i) => L('Laufen', { id: 'l' + i, km: 10, beginn: JETZT - (i * 3 + 1) * 24 * H })); expect(bedarf(P, [], [], [], JETZT, l).erhalt - bedarf(P, [], [], [], JETZT).erhalt).toBeCloseTo((8 * 720) / 28, -2); });
});
