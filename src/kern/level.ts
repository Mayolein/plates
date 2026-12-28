import { MUSKELN, uebung } from '../daten/uebungen';
import type { Muskel, Training } from './typen';
import { bewegt, e1rm, neueRekorde, volumen } from './statistik';
import { tageZwischen, wochenbeginn } from './zeit';

export const JE_LEVEL = 25_000;
export const hantelKg = (level: number) => 20 + 2.5 * level;
export interface Bonus { name: string; kg: number }
export interface Stand { total: number; level: number; inLevel: number; rest: number; anteil: number; hantel: number }
export const stand = (total: number): Stand => { const level = Math.floor(total / JE_LEVEL), inLevel = total - level * JE_LEVEL; return { total, level, inLevel, rest: JE_LEVEL - inLevel, anteil: inLevel / JE_LEVEL, hantel: hantelKg(level) }; };

/** Bonus-Kilos einer Einheit, allein aus dem Verlauf berechnet */
export function boni(vorher: Training[], t: Training, tage: number, rekord = neueRekorde(vorher, t).length > 0): Bonus[] {
  const out: Bonus[] = [], letzte = vorher.at(-1), lang = (i: number) => i > 0 && tageZwischen(vorher[i - 1].beginn, vorher[i].beginn) >= 14;
  if (letzte && tageZwischen(letzte.beginn, t.beginn) >= 14) out.push({ name: 'Comeback', kg: 1000 });
  if (lang(vorher.length - 2) && tageZwischen(vorher[vorher.length - 2].beginn, t.beginn) <= 14 && !lang(vorher.length - 1)) out.push({ name: 'Drei nach der Pause', kg: 2000 });
  const w = wochenbeginn(t.beginn);
  if (vorher.filter((x) => x.beginn >= w).length === tage - 1) out.push({ name: 'Volle Woche', kg: 1000 });
  if (vorher.length && !vorher.some((x) => x.gym === t.gym)) out.push({ name: 'Neues Gym', kg: 500 });
  if (rekord) out.push({ name: 'Neuer Bestwert', kg: 500 });
  return out;
}
export const summe = (b: Bonus[]) => b.reduce((a, x) => a + x.kg, 0);

export interface Fortschritt extends Stand { muskeln: Record<Muskel, number>; jeTraining: Map<string, { kg: number; boni: Bonus[] }> }
export function fortschritt(trainings: Training[], tage: number): Fortschritt {
  let total = 0; const jeTraining: Fortschritt['jeTraining'] = new Map(), muskeln = Object.fromEntries(MUSKELN.map((m) => [m, 0])) as Record<Muskel, number>;
  const best = new Map<string, number>();
  trainings.forEach((t, i) => {
    let rekord = false; const hier = new Map<string, number>();
    for (const e of t.eintraege) for (const s of e.saetze) hier.set(e.uebung, Math.max(hier.get(e.uebung) ?? 0, e1rm(s)));
    for (const [id, w] of hier) { if (!w) continue; const a = best.get(id); if (a && w > a + 0.05) rekord = true; best.set(id, Math.max(a ?? 0, w)); }
    const kg = volumen(t), b = boni(trainings.slice(0, i), t, tage, rekord); total += kg + summe(b); jeTraining.set(t.id, { kg, boni: b });
    for (const e of t.eintraege) { const u = uebung(e.uebung); muskeln[u.haupt[0]] += e.saetze.reduce((a, s) => a + bewegt(u, s, t.koerper), 0); }
  });
  return { ...stand(total), muskeln, jeTraining };
}

/** Jeder Muskel verdient sich Scheiben */
export const STUFEN = [{ ab: 0, kg: 5 }, { ab: 25_000, kg: 10 }, { ab: 75_000, kg: 15 }, { ab: 150_000, kg: 20 }, { ab: 250_000, kg: 25 }, { ab: 400_000, kg: 50 }] as const;
export function muskelScheibe(kg: number): { scheibe: number; gold: boolean; anteil: number; rest: number; naechste: number | null } {
  let i = 0; while (i < STUFEN.length - 1 && kg >= STUFEN[i + 1].ab) i++;
  const a = STUFEN[i], b = STUFEN[i + 1];
  return { scheibe: a.kg, gold: a.kg === 50, anteil: b ? (kg - a.ab) / (b.ab - a.ab) : 1, rest: b ? b.ab - kg : 0, naechste: b ? b.kg : null };
}

/** Wie viele Einheiten bis zum nächsten Level, gemessen am Schnitt der letzten acht */
export function bisLevel(rest: number, trainings: Training[], f: Fortschritt, geschaetzt: number): number {
  const l = trainings.slice(-8).map((t) => { const x = f.jeTraining.get(t.id)!; return x.kg + summe(x.boni); }), m = l.length >= 3 ? l.reduce((a, b) => a + b, 0) / l.length : geschaetzt;
  return Math.max(1, Math.ceil(rest / Math.max(500, m)));
}

export interface Abzeichen { id: string; name: string; text: string; da: boolean; anteil: number }
export function abzeichen(trainings: Training[], f: Fortschritt, streakRekord: number): Abzeichen[] {
  const n = trainings.length, gyms = new Set(trainings.map((t) => t.gym)).size, comeback = trainings.some((t, i) => i > 0 && tageZwischen(trainings[i - 1].beginn, t.beginn) >= 14);
  const max = (id: string) => Math.max(0, ...trainings.flatMap((t) => t.eintraege.filter((e) => e.uebung === id).flatMap((e) => e.saetze.filter((s) => s.wdh > 0).map((s) => s.kg))));
  const z = (id: string, name: string, text: string, ist: number, soll: number): Abzeichen => ({ id, name, text, da: ist >= soll, anteil: Math.min(1, ist / soll) });
  return [
    z('erstes', 'Erster Satz', 'Dein erstes Training', n, 1), z('zehn', 'Zehnerpack', '10 Trainings', n, 10), z('fuenfzig', 'Stammgast', '50 Trainings', n, 50),
    z('hundert', 'Hundert', '100 Trainings', n, 100), z('tonnen', 'Blauwal', '150 t bewegt', f.total, 150_000), z('woche', 'Eiserner Monat', 'Streak von 4 Wochen', streakRekord, 4),
    z('comeback', 'Wieder da', 'Nach 2 Wochen Pause zurück', comeback ? 1 : 0, 1), z('reise', 'Unterwegs', 'In 3 Gyms trainiert', gyms, 3), z('bank', 'Dreistellig', '100 kg Bankdrücken', max('barbell-bench-press'), 100),
  ];
}
