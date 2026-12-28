import { uebung } from '../daten/uebungen';
import { mitGewicht, nachSatz, vorschlag } from './gewicht';
import type { Gym, PlanZeile, Profil, Satz, Training, Uebung } from './typen';

export interface AktivZeile { key: string; uebung: string; rolle?: string; /** so viele Sätze sind vorgesehen */ soll: number; fertig: Satz[]; /** Eingabe für den nächsten Satz */ kg: number; wdh: number }
export interface Aktiv {
  id: string; name: string; einheit: number | null; beginn: number; gym: string; zeilen: AktivZeile[]; jetzt: number;
  pause: { bis: number; dauer: number } | null; puls: { summe: number; n: number; max: number };
}

/** Pausen in Sekunden: schwere Übungen brauchen länger. Richtwerte. */
export function pausenLaenge(u: Uebung): number {
  if (u.zeit) return 60;
  if (['knie', 'heben', 'druck', 'huefte', 'presse', 'thrust'].includes(u.muster) && u.schritt > 0) return 150;
  if (['schraeg', 'latzug', 'rudern', 'schulter', 'dip', 'ausfall', 'liege', 'sprung', 'schwung'].includes(u.muster)) return 120;
  return 90;
}

let n = 0;
const key = () => `z${Date.now().toString(36)}${n++}`;
export interface Umfeld { trainings: Training[]; gym: Gym; profil: Profil; jetzt: number }
export function neueZeile(z: PlanZeile, um: Umfeld): AktivZeile {
  const v = vorschlag(z.uebung, um.trainings, um.gym, um.profil, um.jetzt);
  return { key: key(), uebung: z.uebung, rolle: z.rolle, soll: z.saetze, fertig: [], kg: v.kg, wdh: v.ziel };
}
export const starte = (id: string, name: string, einheit: number | null, zeilen: PlanZeile[], um: Umfeld): Aktiv => ({
  id, name, einheit, beginn: um.jetzt, gym: um.gym.id, zeilen: zeilen.map((z) => neueZeile(z, um)), jetzt: 0, pause: null, puls: { summe: 0, n: 0, max: 0 },
});

export const istFertig = (z: AktivZeile) => z.fertig.length >= z.soll;
export const allesFertig = (a: Aktiv) => a.zeilen.every(istFertig);
export const offen = (a: Aktiv) => a.zeilen.reduce((s, z) => s + Math.max(0, z.soll - z.fertig.length), 0);
export const geschafft = (a: Aktiv) => a.zeilen.reduce((s, z) => s + z.fertig.length, 0);
/** Nächste offene Übung ab einer Stelle, sonst von vorne */
export function naechsteOffene(a: Aktiv, ab: number): number {
  const L = a.zeilen.length;
  for (let i = 0; i < L; i++) { const k = (ab + i) % L; if (!istFertig(a.zeilen[k])) return k; }
  return Math.min(a.jetzt, Math.max(0, L - 1));
}
const mit = (a: Aktiv, i: number, z: Partial<AktivZeile>): Aktiv => ({ ...a, zeilen: a.zeilen.map((x, k) => (k === i ? { ...x, ...z } : x)) });

export function eingabe(a: Aktiv, i: number, w: { kg?: number; wdh?: number }): Aktiv { return mit(a, i, { ...w, ...(w.wdh !== undefined ? { wdh: Math.max(1, Math.min(300, w.wdh)) } : {}) }); }

/** Satz speichern: passt das Gewicht für den nächsten an, startet die Pause und springt nach dem letzten Satz weiter */
export function satzFertig(a: Aktiv, i: number, rir: number, zeit: number, gym: Gym): { a: Aktiv; text: string } {
  const z = a.zeilen[i], u = uebung(z.uebung), s: Satz = { kg: mitGewicht(u) ? z.kg : 0, wdh: z.wdh, rir, zeit }, r = nachSatz(u, s, gym);
  const fertig = [...z.fertig, s], letzter = fertig.length >= z.soll;
  let b = mit(a, i, { fertig, kg: r.kg, soll: Math.max(z.soll, fertig.length) });
  if (letzter) b = { ...b, jetzt: naechsteOffene(b, i + 1) };
  const dauer = pausenLaenge(u);
  b.pause = allesFertig(b) ? null : { bis: zeit + dauer * 1000, dauer };
  return { a: b, text: letzter ? (allesFertig(b) ? 'Alles geschafft' : 'Übung fertig') : r.text };
}
export const satzAendern = (a: Aktiv, i: number, k: number, s: Partial<Satz>) => mit(a, i, { fertig: a.zeilen[i].fertig.map((x, j) => (j === k ? { ...x, ...s } : x)) });
/** Einen gespeicherten Satz löschen. Er ist danach wieder offen. */
export const satzLoeschen = (a: Aktiv, i: number, k: number): Aktiv => ({ ...mit(a, i, { fertig: a.zeilen[i].fertig.filter((_, j) => j !== k) }), pause: null });
/** Einen offenen Satz weglassen oder dazunehmen. Gilt nur für dieses Training. */
export function sollAendern(a: Aktiv, i: number, d: number): Aktiv {
  const z = a.zeilen[i], soll = Math.max(z.fertig.length, Math.min(12, z.soll + d));
  if (soll === 0) return uebungWeg(a, i);
  const b = mit(a, i, { soll });
  return d < 0 && istFertig(b.zeilen[i]) && i === b.jetzt ? { ...b, jetzt: naechsteOffene(b, i + 1) } : b;
}
export const restWeglassen = (a: Aktiv, i: number): Aktiv => sollAendern(a, i, a.zeilen[i].fertig.length - a.zeilen[i].soll);
export function uebungWeg(a: Aktiv, i: number): Aktiv {
  const zeilen = a.zeilen.filter((_, k) => k !== i), b = { ...a, zeilen, jetzt: Math.max(0, Math.min(zeilen.length - 1, a.jetzt > i ? a.jetzt - 1 : a.jetzt)) };
  return zeilen.length && istFertig(b.zeilen[b.jetzt]) ? { ...b, jetzt: naechsteOffene(b, b.jetzt) } : b;
}
export function uebungDazu(a: Aktiv, id: string, um: Umfeld): Aktiv { const zeilen = [...a.zeilen, neueZeile({ uebung: id, saetze: 3 }, um)]; return { ...a, zeilen, jetzt: allesFertig(a) ? zeilen.length - 1 : a.jetzt }; }
/** Übung tauschen. Schon gemachte Sätze bleiben bei der alten Übung. */
export function tausche(a: Aktiv, i: number, id: string, um: Umfeld): Aktiv {
  const z = a.zeilen[i], rest = Math.max(1, z.soll - z.fertig.length), neu = neueZeile({ uebung: id, saetze: rest, rolle: z.rolle }, um);
  if (!z.fertig.length) return { ...a, zeilen: a.zeilen.map((x, k) => (k === i ? neu : x)) };
  const zeilen = a.zeilen.flatMap((x, k) => (k === i ? [{ ...x, soll: x.fertig.length }, neu] : [x]));
  return { ...a, zeilen, jetzt: a.jetzt >= i ? a.jetzt + 1 : a.jetzt };
}
export function verschiebe(a: Aktiv, von: number, nach: number): Aktiv {
  const aktiv = a.zeilen[a.jetzt]?.key, zeilen = [...a.zeilen], [x] = zeilen.splice(von, 1); zeilen.splice(nach, 0, x);
  return { ...a, zeilen, jetzt: Math.max(0, zeilen.findIndex((z) => z.key === aktiv)) };
}
export const pulsDazu = (a: Aktiv, bpm: number): Aktiv => ({ ...a, puls: { summe: a.puls.summe + bpm, n: a.puls.n + 1, max: Math.max(a.puls.max, bpm) } });

/** Fertiges Training. Leere Übungen fallen weg, gleiche werden zusammengelegt. */
export function abschluss(a: Aktiv, koerper: number, jetzt: number): Training | null {
  const je = new Map<string, Satz[]>();
  for (const z of a.zeilen) if (z.fertig.length) je.set(z.uebung, [...(je.get(z.uebung) ?? []), ...z.fertig]);
  if (!je.size) return null;
  const letzter = Math.max(...[...je.values()].flat().map((s) => s.zeit));
  // Wer vergisst zu beenden, bekommt kein stundenlanges Training
  const ende = jetzt - letzter > 30 * 60_000 ? letzter + 5 * 60_000 : jetzt;
  return { id: a.id, name: a.name, einheit: a.einheit, beginn: a.beginn, ende, gym: a.gym, koerper, eintraege: [...je].map(([u, saetze]) => ({ uebung: u, saetze })), ...(a.puls.n >= 10 ? { puls: { mittel: Math.round(a.puls.summe / a.puls.n), max: a.puls.max } } : {}) };
}
