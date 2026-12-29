import type { Lauf, Muskel } from './typen';
import { TAG, tagKey, tagesbeginn } from './zeit';

/**
 * Sportarten zum Eintragen. met = Energieumsatz nach dem Compendium of Physical Activities 2024 (pacompendium.com),
 * Padel ist dort nicht aufgeführt und wie Tennis-Doppel gerechnet. last = wie stark der Sport Muskeln ermüdet,
 * eine Schätzung ohne eigene Studie, 1 entspricht Laufen für Oberschenkel und Waden. hk = Nummern in Apple Health.
 */
export interface Sportart { name: string; met: number; km?: true; last: Partial<Record<Muskel, number>>; hk?: number[] }
const beine = (f: number): Sportart['last'] => ({ vorne: f, hinten: f * 0.7, waden: f });
export const SPORTARTEN = [
  { name: 'Laufen', met: 9, km: true, last: beine(1), hk: [37] },
  { name: 'Radfahren', met: 7, km: true, last: { vorne: 0.8, hinten: 0.4, waden: 0.3 }, hk: [13] },
  { name: 'Schwimmen', met: 5.8, km: true, last: { ruecken: 0.6, schultern: 0.6, arme: 0.4, rumpf: 0.3 }, hk: [46] },
  { name: 'Tennis', met: 6.8, last: { ...beine(0.6), schultern: 0.4, arme: 0.4, rumpf: 0.3 }, hk: [48] },
  { name: 'Squash', met: 7.3, last: { ...beine(0.8), schultern: 0.3, arme: 0.4, rumpf: 0.3 }, hk: [43] },
  { name: 'Fußball', met: 7, last: beine(0.8), hk: [41] },
  { name: 'Wandern', met: 6, km: true, last: beine(0.4), hk: [24] },
  { name: 'Gehen', met: 3.8, km: true, last: beine(0.1), hk: [52] },
  { name: 'Badminton', met: 5.5, last: { ...beine(0.6), schultern: 0.3, arme: 0.3 }, hk: [4] },
  { name: 'Padel', met: 6, last: { ...beine(0.6), schultern: 0.3, arme: 0.4, rumpf: 0.3 } },
  { name: 'Tischtennis', met: 4, last: { ...beine(0.2), arme: 0.2 }, hk: [47] },
  { name: 'Basketball', met: 7.5, last: { ...beine(0.8), schultern: 0.2 }, hk: [6] },
  { name: 'Volleyball', met: 4, last: { ...beine(0.5), schultern: 0.4 }, hk: [51] },
  { name: 'Handball', met: 8, last: { ...beine(0.8), schultern: 0.5, arme: 0.3 }, hk: [23] },
  { name: 'Hockey', met: 7.8, last: { ...beine(0.8), rumpf: 0.4 }, hk: [25] },
  { name: 'Rudern', met: 5, km: true, last: { ruecken: 0.8, arme: 0.4, vorne: 0.6, hinten: 0.4, rumpf: 0.4 }, hk: [35] },
  { name: 'Crosstrainer', met: 5, last: beine(0.4), hk: [16] },
  { name: 'HIIT', met: 7, last: { ...beine(0.7), brust: 0.3, schultern: 0.3, rumpf: 0.5 }, hk: [63] },
  { name: 'Klettern', met: 8, last: { ruecken: 0.8, arme: 1, schultern: 0.4, rumpf: 0.5, vorne: 0.3, waden: 0.3 }, hk: [9] },
  { name: 'Kampfsport', met: 7.3, last: { ...beine(0.6), schultern: 0.5, arme: 0.4, rumpf: 0.6 }, hk: [28, 65, 56] },
  { name: 'Boxen', met: 7.8, last: { schultern: 0.8, arme: 0.6, rumpf: 0.6, waden: 0.4 }, hk: [8] },
  { name: 'Yoga', met: 2.3, last: { rumpf: 0.15 }, hk: [57] },
  { name: 'Pilates', met: 2.8, last: { rumpf: 0.4 }, hk: [66] },
  { name: 'Tanzen', met: 4.8, last: beine(0.4), hk: [14, 77, 78] },
  { name: 'Golf', met: 4.5, last: { rumpf: 0.2, waden: 0.1 }, hk: [21] },
  { name: 'Skifahren', met: 6.3, last: { vorne: 0.8, hinten: 0.5, waden: 0.3 }, hk: [61] },
  { name: 'Snowboard', met: 6.3, last: { vorne: 0.7, hinten: 0.4, waden: 0.5 }, hk: [67] },
  { name: 'Eislaufen', met: 7, last: { vorne: 0.7, hinten: 0.6, waden: 0.3 }, hk: [39] },
] as const satisfies readonly Sportart[];
export type SportName = (typeof SPORTARTEN)[number]['name'];
const JE = new Map<string, Sportart>(SPORTARTEN.map((s) => [s.name, s])), HK = new Map<number, string>(SPORTARTEN.flatMap((s) => ('hk' in s ? s.hk.map((n) => [n, s.name] as const) : [])));
/** Eigene Namen und Unbekanntes rechnen mit mittlerer Belastung für die Beine */
export const sportart = (name: string): Sportart => JE.get(name) ?? { name, met: 5, km: true, last: beine(0.4) };
export const ausHealth = (nr: number) => HK.get(nr);

/** Von Hand eingetragen. Nur solche Einträge lassen sich ändern. */
export const VON_HAND = 'eigen-';
export const eigener = (l: Lauf) => l.id.startsWith(VON_HAND);
export type Anstrengung = -1 | 0 | 1;
const HART = { [-1]: 0.8, 0: 1, 1: 1.2 };
/** Beim Laufen mit Strecke zählt das Tempo: etwa 1 kcal pro kg und km. 1 MET ist die Ruhe, die zählt nicht als verbrannt. */
const met = (l: Lauf) => (l.art === 'Laufen' && l.km > 0 && l.minuten > 0 ? Math.max(6, Math.min(16, l.km / (l.minuten / 60))) : sportart(l.art).met * HART[l.hart ?? 0]);
export const sportKcal = (l: Lauf, kg: number) => l.kcal ?? Math.max(0, met(l) - 1) * kg * (l.minuten / 60);
/** Ermüdung in "Sätzen" je Muskel, höchstens 12 */
export function sportLast(l: Lauf): [Muskel, number][] {
  const n = Math.min(12, l.minuten / 8) * HART[l.hart ?? 0]; return Object.entries(sportart(l.art).last).map(([m, f]) => [m as Muskel, n * f]);
}

/** Beginn: heute endet der Sport jetzt, an früheren Tagen zählt 18 Uhr. Beim Ändern bleibt die Uhrzeit, wenn der Tag bleibt. */
export function beginnFuer(tageHer: number, minuten: number, jetzt: number, alt?: number): number {
  const d = new Date(jetzt); d.setDate(d.getDate() - tageHer);
  if (alt && tagKey(alt) === tagKey(d.getTime())) return alt;
  if (!tageHer) return Math.max(tagesbeginn(jetzt), jetzt - minuten * 60_000);
  d.setHours(18, 0, 0, 0); return d.getTime();
}
/** Von Hand eingetragen und später von der Uhr gemessen: dann zählt die Messung. Von Hand schätzt man grob, deshalb mehr Spielraum. */
export const ohneGemessene = (hand: Lauf[], gemessen: Lauf[]) => hand.filter((l) => !gemessen.some((x) => x.art === l.art && tagKey(x.beginn) === tagKey(l.beginn) && Math.abs(x.minuten - l.minuten) <= Math.max(10, l.minuten * 0.25)));
/** Häufigste Sportarten zuerst, dann die übliche Reihenfolge */
export function sortiert(laeufe: Lauf[], jetzt: number): string[] {
  const n = new Map<string, number>(); for (const l of laeufe) if (l.beginn > jetzt - 180 * TAG) n.set(l.art, (n.get(l.art) ?? 0) + 1);
  const namen = SPORTARTEN.map((s) => s.name as string), eigene = [...n.keys()].filter((x) => !JE.has(x));
  return [...eigene, ...namen].sort((a, b) => (n.get(b) ?? 0) - (n.get(a) ?? 0));
}
