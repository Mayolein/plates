import { sportKcal } from './sport';
import type { Lauf, Training } from './typen';

/**
 * Verbrannte Kalorien immer als aktive Kalorien, also ohne den Grundumsatz. So stehen sie auch in Apple Health.
 * Krafttraining: 4,5 MET gesamt, zwischen den Werten 3,5 (allgemein) und 6 (anstrengend) im Compendium 2024, davon 1 für die Ruhe.
 */
export const trainingKcal = (t: Training) => t.kcal ?? 3.5 * t.koerper * Math.min(2.5, Math.max(0, t.ende - t.beginn) / 3_600_000);
export const einheitKcal = (e: Training | Lauf, kg: number) => ('art' in e ? sportKcal(e, kg) : trainingKcal(e));
/** Geschätzte Werte auf 10 gerundet und mit ~ davor, gemessene genau */
export const kcalText = (e: Training | Lauf, kg: number) => { const k = einheitKcal(e, kg); return e.kcal !== undefined ? `${Math.round(k)} kcal` : `~${Math.max(10, Math.round(k / 10) * 10)} kcal`; };
export const verbrannt = (trainings: Training[], laeufe: Lauf[], kg: number, ab: number, bis: number) => [...trainings, ...laeufe].filter((e) => e.beginn >= ab && e.beginn <= bis).reduce((a, e) => a + einheitKcal(e, kg), 0);

/** Eine Einheit aus Apple Health. art fehlt bei Krafttraining. */
export interface Messung { id: string; beginn: number; ende: number; minuten: number; km: number; art?: string; kcal?: number }
/** Anteil, den sich zwei Einheiten teilen, gemessen an der kürzeren */
const gleich = (a: { beginn: number; ende: number }, b: { beginn: number; ende: number }) => Math.max(0, Math.min(a.ende, b.ende) - Math.max(a.beginn, b.beginn)) / Math.max(60_000, Math.min(a.ende - a.beginn, b.ende - b.beginn));
/**
 * Jede Einheit zählt nur einmal: Liegt eine Messung in derselben Zeit wie ein Training aus Plates, liefert sie nur die Kalorien
 * dafür. Haben zwei Apps denselben Sport nach Health geschrieben, bleibt die Fassung mit Kalorien.
 */
export function ordneZu(trainings: Training[], messungen: Messung[]): { trainings: Training[]; laeufe: Lauf[] } {
  const einzeln: Messung[] = [];
  for (const m of [...messungen].sort((a, b) => Number(b.kcal !== undefined) - Number(a.kcal !== undefined) || b.minuten - a.minuten)) if (!einzeln.some((x) => x.art === m.art && gleich(x, m) >= 0.5)) einzeln.push(m);
  const je = new Map<string, Messung>(), frei: Messung[] = [];
  for (const m of einzeln) {
    const t = trainings.map((x) => ({ x, g: gleich(x, m) })).filter((x) => x.g >= 0.5).sort((a, b) => b.g - a.g)[0]?.x;
    if (!t) frei.push(m); else if (m.kcal !== undefined && (je.get(t.id)?.minuten ?? 0) < m.minuten) je.set(t.id, m);
  }
  return {
    trainings: trainings.some((t) => je.has(t.id) && je.get(t.id)!.kcal !== t.kcal) ? trainings.map((t) => (je.has(t.id) ? { ...t, kcal: je.get(t.id)!.kcal! } : t)) : trainings,
    laeufe: frei.flatMap((m) => (m.art ? [{ id: m.id, beginn: m.beginn, minuten: m.minuten, km: m.km, art: m.art, ...(m.kcal !== undefined ? { kcal: m.kcal } : {}) }] : [])),
  };
}
