import type { Mahlzeit, Profil, Training, Wiegen } from './typen';
import { TAG, plusTage, tagKey, tagesbeginn } from './zeit';

/** Grundumsatz nach Mifflin-St Jeor. Ohne Angabe zum Geschlecht zählt die Mitte beider Formeln. */
export const grundumsatz = (p: Profil, jahr: number) => 10 * p.gewicht + 6.25 * p.groesse - 5 * (jahr - p.geburtsjahr) + { m: 5, w: -161, x: -78 }[p.geschlecht];
export interface Bedarf { erhalt: number; ziel: number; eiweiss: number; gelernt: boolean }
/** Gewicht zum Tag, linear aus den Messungen */
function trend(w: Wiegen[]): number | null {
  const p = w.map((x) => [new Date(x.tag + 'T12:00:00').getTime() / TAG, x.kg]); if (p.length < 4 || p[p.length - 1][0] - p[0][0] < 10) return null;
  const mx = p.reduce((a, x) => a + x[0], 0) / p.length, my = p.reduce((a, x) => a + x[1], 0) / p.length;
  return p.reduce((a, x) => a + (x[0] - mx) * (x[1] - my), 0) / p.reduce((a, x) => a + (x[0] - mx) ** 2, 0);
}
/** Erst Formel, dann echter Verlauf: gegessene Kalorien minus Gewichtsänderung (7.700 kcal pro kg) */
export function bedarf(p: Profil, trainings: Training[], essen: Mahlzeit[], wiegen: Wiegen[], jetzt: number): Bedarf {
  const ab = plusTage(tagesbeginn(jetzt), -28), heute = tagesbeginn(jetzt), min = trainings.filter((t) => t.beginn >= ab).reduce((a, t) => a + Math.min(150, (t.ende - t.beginn) / 60000), 0) / 28;
  let erhalt = grundumsatz(p, new Date(jetzt).getFullYear()) * [1.35, 1.5, 1.7][p.alltag] + min * p.gewicht * 0.07;
  const tage = new Map<string, number>(); for (const m of essen) if (m.zeit >= ab && m.zeit < heute) tage.set(tagKey(m.zeit), (tage.get(tagKey(m.zeit)) ?? 0) + m.kcal);
  const voll = [...tage.values()].filter((k) => k > erhalt * 0.4), st = trend(wiegen.filter((w) => w.tag >= tagKey(ab)).sort((a, b) => a.tag.localeCompare(b.tag)));
  const gelernt = voll.length >= 14 && st !== null;
  if (gelernt) { const echt = voll.reduce((a, b) => a + b, 0) / voll.length - st! * 7700; erhalt = Math.max(erhalt * 0.75, Math.min(erhalt * 1.25, echt)); }
  const ziel = erhalt * { aufbau: 1.08, halten: 1, abnehmen: 0.82 }[p.ziel];
  return { erhalt: Math.round(erhalt / 10) * 10, ziel: Math.round(Math.max(1200, ziel) / 10) * 10, eiweiss: Math.round((p.gewicht * (p.ziel === 'abnehmen' ? 2 : 1.6)) / 5) * 5, gelernt };
}
