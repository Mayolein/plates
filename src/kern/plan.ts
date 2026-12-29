import { ROLLEN, UEBUNGEN, uebung } from '../daten/uebungen';
import type { Ausstattung, Einheit, Geraet, Gym, PlanZeile, Profil, Training, Uebung } from './typen';
import { TAG, plusTage, tagesbeginn, wochenbeginn } from './zeit';

const r = (rolle: string, saetze: number): PlanZeile => ({ rolle, uebung: ROLLEN[rolle][0], saetze });
/** Jeder große Muskel mindestens zweimal pro Woche, meist um 10 Sätze */
export const PROGRAMME: Record<2 | 3 | 4, Einheit[]> = {
  2: [
    { name: 'Ganzkörper A', zeilen: [r('knie', 4), r('druck', 4), r('latzug', 4), r('huefte', 3), r('rumpf', 3)] },
    { name: 'Ganzkörper B', zeilen: [r('huefte', 4), r('schraeg', 4), r('rudern', 4), r('knie', 3), r('seit', 3)] },
  ],
  3: [
    { name: 'Oberkörper', zeilen: [r('druck', 4), r('latzug', 4), r('schulter', 3), r('rudern', 3), r('trizeps', 3)] },
    { name: 'Unterkörper', zeilen: [r('knie', 4), r('huefte', 3), r('curl', 3), r('waden', 3), r('rumpf', 3)] },
    { name: 'Ganzkörper', zeilen: [r('schraeg', 4), r('rudern', 4), r('knie', 4), r('huefte', 3), r('bizeps', 3)] },
  ],
  4: [
    { name: 'Oberkörper A', zeilen: [r('druck', 4), r('latzug', 4), r('schulter', 3), r('rudern', 3), r('trizeps', 3)] },
    { name: 'Unterkörper A', zeilen: [r('knie', 4), r('huefte', 3), r('curl', 3), r('waden', 3), r('rumpf', 3)] },
    { name: 'Oberkörper B', zeilen: [r('rudern', 4), r('schraeg', 4), r('seit', 3), r('latzug', 3), r('bizeps', 3)] },
    { name: 'Unterkörper B', zeilen: [r('huefte', 4), r('knie', 4), r('curl', 3), r('waden', 3), r('rumpf', 3)] },
  ],
};

/** Push, Pull, Beine: läuft unabhängig von den Tagen pro Woche reihum. Mehr Sätze je Muskel und Einheit, dafür seltener */
export const PPL: Einheit[] = [
  { name: 'Push', zeilen: [r('druck', 4), r('schraeg', 3), r('flieg', 3), r('schulter', 3), r('seit', 3), r('trizeps', 3)] },
  { name: 'Pull', zeilen: [r('latzug', 4), r('rudern', 4), r('hinten', 3), r('bizeps', 3), r('hammer', 3)] },
  { name: 'Beine', zeilen: [r('knie', 4), r('huefte', 3), r('strecker', 3), r('curl', 3), r('waden', 3), r('rumpf', 3)] },
];
export type Wahl = Pick<Profil, 'tage' | 'split'>;
export const programm = (p: Wahl): Einheit[] => (p.split === 'ppl' ? PPL : PROGRAMME[p.tage]);

const BRAUCHT: Record<Geraet, Ausstattung | null> = { lang: 'lang', sz: 'lang', scheibe: 'lang', kurz: 'kurz', kurz1: 'kurz', kabel: 'kabel', masch: 'masch', kettle: 'kettle', kettle1: 'kettle', stange: 'stange', koerper: null };
export const geht = (u: Uebung, gym: Gym) => { const b = u.id === 'back-extension' ? 'masch' : BRAUCHT[u.geraet]; return !b || gym.hat.includes(b); };

/** Gleichwertige Übungen: erst die Rolle im Plan, dann gleiches Muster, dann gleicher Hauptmuskel */
export function alternativen(id: string, gym: Gym, rolle?: string): Uebung[] {
  const u = uebung(id), rollen = rolle ? [rolle] : Object.keys(ROLLEN).filter((k) => ROLLEN[k].includes(id)), raus = new Set([id]);
  const liste = [
    ...rollen.flatMap((k) => ROLLEN[k].map(uebung)),
    ...UEBUNGEN.filter((x) => x.muster === u.muster),
    ...UEBUNGEN.filter((x) => x.haupt[0] === u.haupt[0] && x.muster !== 'sprung' && x.muster !== 'strecken' && x.zeit === u.zeit),
  ];
  return liste.filter((x) => { if (raus.has(x.id) || !geht(x, gym)) return false; raus.add(x.id); return true; });
}

export interface Zeile extends PlanZeile { /** steht eigentlich im Plan */ statt?: string }
/** Plan an die Geräte im Gym anpassen, ohne Übungen doppelt zu vergeben */
export function fuerGym(zeilen: PlanZeile[], gym: Gym): Zeile[] {
  const belegt = new Set(zeilen.filter((z) => geht(uebung(z.uebung), gym)).map((z) => z.uebung));
  return zeilen.flatMap((z): Zeile[] => {
    if (geht(uebung(z.uebung), gym)) return [z];
    const neu = alternativen(z.uebung, gym, z.rolle).find((x) => !belegt.has(x.id));
    if (!neu) return [];
    belegt.add(neu.id);
    return [{ ...z, uebung: neu.id, statt: z.uebung }];
  });
}

export const saetzeSumme = (z: PlanZeile[]) => z.reduce((a, x) => a + x.saetze, 0);
export const minuten = (saetze: number) => Math.max(5, Math.round((saetze * 3 + 5) / 5) * 5);

/** Reihum: nach der letzten Einheit aus diesem Plan kommt die nächste. Andere Pläne und freie Trainings zählen nicht */
export function naechsteEinheit(trainings: Training[], p: Wahl): number {
  const plan = programm(p);
  for (let i = trainings.length - 1; i >= 0; i--) { const { einheit: e, name } = trainings[i]; if (e !== null && plan[e]?.name === name) return (e + 1) % plan.length; }
  return 0;
}

/** Vorschlag, an welchen Tagen die nächsten Einheiten liegen. Mindestens ein Tag Abstand bei 2 und 3 Tagen. */
export function naechsteTermine(trainings: Training[], tage: 2 | 3 | 4, jetzt: number, anzahl: number): number[] {
  const muster = { 2: [3, 4], 3: [2, 2, 3], 4: [1, 2, 1, 3] }[tage], heute = tagesbeginn(jetzt), letzte = trainings.at(-1);
  const wo = wochenbeginn(jetzt), inWoche = trainings.filter((t) => t.beginn >= wo).length;
  let t = heute;
  if (letzte) t = Math.max(heute, plusTage(tagesbeginn(letzte.beginn), muster[(Math.max(1, inWoche) - 1) % tage]));
  const out: number[] = [];
  for (let k = 0; k < anzahl; k++) { out.push(t); t = plusTage(t, muster[(inWoche + k) % tage]); }
  return out;
}
export const TAGE_MS = TAG;
