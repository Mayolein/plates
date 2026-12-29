import { MUSKELN, uebung } from '../daten/uebungen';
import { sportLast } from './sport';
import type { Eintrag, Lauf, Muskel, Satz, Training, Uebung } from './typen';
import { STUNDE, plusTage, wochenbeginn, wochenZwischen } from './zeit';

/** Anteil des Körpergewichts, den eine Wiederholung bewegt. Grobe Annahmen. */
function anteil(u: Uebung): number {
  if (u.id === 'band-assisted-pull-up') return 0.6;
  if (u.id === 'inverted-row' || u.id === 'bench-dip' || u.id === 'nordic-curl') return 0.6;
  if (u.id === 'band-row' || u.id === 'band-pull-apart') return 0.2;
  const m: Partial<Record<Uebung['muster'], number>> = { latzug: 1, dip: 1, liege: 0.64, schulter: 0.6, knie: 0.7, ausfall: 0.8, sprung: 0.8, waden: 0.9, thrust: 0.5, strecken: 0.4, rumpf: 0.3, beinheben: 0.35, rotation: 0.3, stabil: 0.3 };
  return m[u.muster] ?? 0.4;
}
/** Bewegte kg eines Satzes. Zwei Kurzhanteln zählen doppelt, 4 Sekunden Halten wie eine Wiederholung. */
export function bewegt(u: Uebung, s: Satz, koerper: number): number {
  const n = u.zeit ? s.wdh / 4 : s.wdh;
  return n * (u.schritt ? s.kg * (u.geraet === 'kurz' || u.geraet === 'kettle' ? 2 : 1) : koerper * anteil(u));
}
export const eintragKg = (e: Eintrag, koerper: number) => { const u = uebung(e.uebung); return e.saetze.reduce((b, s) => b + (e.fremd && s.kg && !u.schritt ? s.kg * s.wdh : bewegt(u, s, koerper)), 0); };
export const volumen = (t: Training) => t.eintraege.reduce((a, e) => a + eintragKg(e, t.koerper), 0);
export const satzZahl = (t: Training) => t.eintraege.reduce((a, e) => a + e.saetze.length, 0);

/** Geschätzte Maximalkraft nach Epley, Reserve eingerechnet. Über 12 Wiederholungen wird die Schätzung unbrauchbar. */
export const e1rm = (s: Satz) => { const n = s.wdh + s.rir; return s.kg <= 0 || s.wdh < 1 || n > 15 ? 0 : n === 1 ? s.kg : s.kg * (1 + n / 30); };
export interface Punkt { t: number; wert: number }
export function kraftkurve(trainings: Training[], id: string): Punkt[] {
  return trainings.flatMap((t) => { const w = Math.max(0, ...t.eintraege.filter((e) => e.uebung === id && !e.fremd).flatMap((e) => e.saetze.map(e1rm))); return w ? [{ t: t.beginn, wert: w }] : []; });
}
/** Trend der letzten 10 Wochen, abgeflacht weitergeschrieben. Erst ab 4 Einheiten über mindestens 2 Wochen. */
export function prognose(p: Punkt[], wochen = 6): { t: number; wert: number; unsicher: number }[] {
  if (p.length < 4) return [];
  const ende = p[p.length - 1], q = p.filter((x) => ende.t - x.t <= 70 * 24 * STUNDE), W = 7 * 24 * STUNDE;
  if (q.length < 4 || ende.t - q[0].t < 2 * W) return [];
  const x = q.map((v) => (v.t - ende.t) / W), mx = x.reduce((a, b) => a + b, 0) / x.length, my = q.reduce((a, b) => a + b.wert, 0) / q.length;
  const sxx = x.reduce((a, v) => a + (v - mx) ** 2, 0), steig = x.reduce((a, v, i) => a + (v - mx) * (q[i].wert - my), 0) / sxx, start = my - steig * mx;
  const streu = Math.sqrt(q.reduce((a, v, i) => a + (v.wert - start - steig * x[i]) ** 2, 0) / Math.max(1, q.length - 2)), m = Math.max(-ende.wert * 0.01, Math.min(ende.wert * 0.015, steig));
  return Array.from({ length: wochen + 1 }, (_, i) => ({ t: ende.t + i * W, wert: start + m * 5 * (1 - Math.exp(-i / 5)), unsicher: streu + i * ende.wert * 0.004 }));
}

/** Sätze je Muskel in einem Zeitraum: Hauptmuskel 1, Helfer 0,5 */
export function saetzeJeMuskel(trainings: Training[], von: number, bis: number): Record<Muskel, number> {
  const o = Object.fromEntries(MUSKELN.map((m) => [m, 0])) as Record<Muskel, number>;
  for (const t of trainings) if (t.beginn >= von && t.beginn < bis) for (const e of t.eintraege) { const u = uebung(e.uebung); for (const m of u.haupt) o[m] += e.saetze.length; for (const m of u.helfer) o[m] += e.saetze.length / 2; }
  return o;
}
export interface Woche { beginn: number; kg: number; einheiten: number; minuten: number }
export function wochen(trainings: Training[], n: number, jetzt: number): Woche[] {
  const w0 = wochenbeginn(jetzt), out: Woche[] = Array.from({ length: n }, (_, i) => ({ beginn: plusTage(w0, (i - n + 1) * 7), kg: 0, einheiten: 0, minuten: 0 }));
  for (const t of trainings) { const k = n - 1 - wochenZwischen(t.beginn, jetzt); if (out[k]) { out[k].kg += volumen(t); out[k].einheiten++; out[k].minuten += (t.ende - t.beginn) / 60000; } }
  return out;
}

/** Streak zählt Wochen, nicht Tage. Bis zu 4 freie Wochen am Stück frieren ihn ein. */
export const STREAK_FROST = 4;
export function streak(trainings: Training[], tage: number, jetzt: number): { wochen: number; rekord: number; gefroren: boolean; dieseWoche: number; ziel: number } {
  const ziel = Math.min(2, tage), je = new Map<number, number>();
  for (const t of trainings) { const k = wochenZwischen(t.beginn, jetzt); if (k >= 0) je.set(k, (je.get(k) ?? 0) + 1); }
  const aelteste = Math.max(-1, ...je.keys()); let lauf = 0, rekord = 0, luecke = 0;
  for (let k = aelteste; k >= 0; k--) {
    if ((je.get(k) ?? 0) >= ziel) { if (luecke > STREAK_FROST) lauf = 0; lauf++; luecke = 0; rekord = Math.max(rekord, lauf); } else if (k > 0) luecke++;
  }
  if (luecke > STREAK_FROST) lauf = 0;
  return { wochen: lauf, rekord, gefroren: lauf > 0 && luecke > 0, dieseWoche: je.get(0) ?? 0, ziel };
}

export interface Rekord { uebung: string; kg: number; wdh: number; e1rm: number; t: number }
export function rekorde(trainings: Training[]): Rekord[] {
  const best = new Map<string, Rekord>();
  for (const t of trainings) for (const e of t.eintraege) if (!e.fremd) for (const s of e.saetze) { const w = e1rm(s); if (w > (best.get(e.uebung)?.e1rm ?? 0) + 0.01) best.set(e.uebung, { uebung: e.uebung, kg: s.kg, wdh: s.wdh, e1rm: w, t: t.beginn }); }
  return [...best.values()].sort((a, b) => b.t - a.t);
}
/** Übungen, deren Bestwert in dieser Einheit gefallen ist. Der erste Eintrag einer Übung zählt nicht. */
export function neueRekorde(vorher: Training[], t: Training): Rekord[] {
  const alt = new Map(rekorde(vorher).map((r) => [r.uebung, r.e1rm]));
  return rekorde([t]).filter((r) => (alt.get(r.uebung) ?? Infinity) + 0.05 < r.e1rm);
}

export type Zustand = 'bereit' | 'fast' | 'muede';
export interface Erholung { muskel: Muskel; last: number; zustand: Zustand; bereitIn: number }
const TAU = 30;
/** Geschätzte Ermüdung: Sätze klingen mit der Zeit ab, Sport zählt je nach Art. Kein Messwert. */
export function erholung(trainings: Training[], laeufe: Lauf[], jetzt: number): Erholung[] {
  const o = Object.fromEntries(MUSKELN.map((m) => [m, 0])) as Record<Muskel, number>, ab = (t: number) => Math.exp(-(jetzt - t) / STUNDE / TAU);
  for (const t of trainings) { if (jetzt - t.ende > 240 * STUNDE || t.ende > jetzt + STUNDE) continue; const f = Math.min(1, ab(t.ende));
    for (const e of t.eintraege) { const u = uebung(e.uebung); for (const s of e.saetze) { const h = 1.15 - s.rir * 0.075; for (const m of u.haupt) o[m] += h * f; for (const m of u.helfer) o[m] += (h * f) / 2; } } }
  for (const l of laeufe) { const t = l.beginn + l.minuten * 60000; if (jetzt - t > 240 * STUNDE || t > jetzt + STUNDE) continue; const f = Math.min(1, ab(t)); for (const [m, n] of sportLast(l)) o[m] += n * f; }
  return MUSKELN.map((muskel) => { const last = o[muskel]; return { muskel, last, zustand: last > 4 ? 'muede' : last > 1.6 ? 'fast' : 'bereit', bereitIn: last > 1.6 ? Math.ceil(TAU * Math.log(last / 1.6)) : 0 }; });
}
