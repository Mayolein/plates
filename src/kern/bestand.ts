import { gibtEs } from '../daten/uebungen';
import type { Aktiv } from './aktiv';
import { fuerGym, programm, type Wahl, type Zeile } from './plan';
import type { Einheit, Gym, Lauf, Mahlzeit, PlanZeile, Profil, Training, Wiegen } from './typen';
import { tagKey } from './zeit';

export interface Einstellungen { health: boolean; puls: { id: string; name: string } | null; hinweise: boolean; pause: number }
export interface Bestand {
  version: 1; profil: Profil | null; trainings: Training[]; /** eigene Pläne, Schlüssel "Tage:Einheit" oder "ppl:Einheit" */ plaene: Record<string, PlanZeile[]>;
  heute: { key: string; tag: string; zeilen: PlanZeile[] } | null; gyms: Gym[]; gym: string; essen: Mahlzeit[]; wiegen: Wiegen[]; laeufe: Lauf[]; aktiv: Aktiv | null; einst: Einstellungen;
}
export const ALLES_DA: Gym['hat'] = ['lang', 'kurz', 'kabel', 'masch', 'stange', 'kettle'];
export const leer = (): Bestand => ({ version: 1, profil: null, trainings: [], plaene: {}, heute: null, gyms: [{ id: 'stamm', name: 'Mein Gym', hat: ALLES_DA }], gym: 'stamm', essen: [], wiegen: [], laeufe: [], aktiv: null, einst: { health: false, puls: null, hinweise: true, pause: 0 } });

const zahl = (x: unknown, min: number, max: number): x is number => typeof x === 'number' && Number.isFinite(x) && x >= min && x <= max;
const ob = (x: unknown): x is Record<string, any> => !!x && typeof x === 'object' && !Array.isArray(x);
const liste = (x: unknown): any[] => (Array.isArray(x) ? x : []);
const zeilenOk = (x: unknown) => liste(x).filter((z) => ob(z) && gibtEs(z.uebung) && zahl(z.saetze, 1, 12)) as PlanZeile[];
/** Liest gespeicherte oder importierte Daten. Kaputte Teile fallen weg, der Rest bleibt. null = kein Datensatz dieser App */
export function pruefe(x: unknown): Bestand | null {
  if (!ob(x) || x.version !== 1) return null;
  const n = leer(), p = x.profil;
  const profil = ob(p) && zahl(p.gewicht, 25, 350) && zahl(p.groesse, 100, 250) && zahl(p.geburtsjahr, 1900, 2030) && [2, 3, 4].includes(p.tage) && [0, 1, 2].includes(p.erfahrung) && ['m', 'w', 'x'].includes(p.geschlecht)
    ? { name: String(p.name ?? ''), geschlecht: p.geschlecht, geburtsjahr: p.geburtsjahr, groesse: p.groesse, gewicht: p.gewicht, erfahrung: p.erfahrung, tage: p.tage, ...(p.split === 'ppl' ? { split: 'ppl' } : {}), ziel: ['aufbau', 'halten', 'abnehmen'].includes(p.ziel) ? p.ziel : 'aufbau', alltag: [0, 1, 2].includes(p.alltag) ? p.alltag : 1 } as Profil : null;
  const trainings = liste(x.trainings).flatMap((t): Training[] => {
    if (!ob(t) || !zahl(t.beginn, 1, 9e12) || !zahl(t.ende, 1, 9e12)) return [];
    const eintraege = liste(t.eintraege).filter((e) => ob(e) && gibtEs(e.uebung)).map((e) => ({ uebung: e.uebung as string, saetze: liste(e.saetze).filter((s) => ob(s) && zahl(s.kg, 0, 1000) && zahl(s.wdh, 0, 1000)).map((s) => ({ kg: s.kg, wdh: s.wdh, rir: zahl(s.rir, 0, 5) ? s.rir : 2, zeit: zahl(s.zeit, 1, 9e12) ? s.zeit : t.beginn })), ...(typeof e.fremd === 'string' && e.fremd ? { fremd: e.fremd.slice(0, 80) } : {}) })).filter((e) => e.saetze.length);
    return eintraege.length ? [{ id: String(t.id), name: String(t.name ?? 'Training'), einheit: zahl(t.einheit, 0, 3) ? t.einheit : null, beginn: t.beginn, ende: Math.max(t.beginn, t.ende), gym: String(t.gym ?? 'stamm'), koerper: zahl(t.koerper, 25, 350) ? t.koerper : profil?.gewicht ?? 75, eintraege, ...(ob(t.puls) && zahl(t.puls.mittel, 25, 240) && zahl(t.puls.max, 25, 240) ? { puls: { mittel: t.puls.mittel, max: t.puls.max } } : {}), ...(zahl(t.kcal, 0, 20000) ? { kcal: t.kcal } : {}) }] : [];
  }).sort((a, b) => a.beginn - b.beginn);
  const gyms = liste(x.gyms).filter((g) => ob(g) && g.id && Array.isArray(g.hat)).map((g): Gym => ({ id: String(g.id), name: String(g.name || 'Gym'), hat: g.hat.filter((h: any) => ALLES_DA.includes(h)), ...(zahl(g.kurzMax, 1, 200) ? { kurzMax: g.kurzMax } : {}) }));
  const e = ob(x.einst) ? x.einst : {}, a = x.aktiv;
  const heil = ob(a) && a.id && zahl(a.beginn, 1, 9e12) && Array.isArray(a.zeilen) && a.zeilen.length && a.zeilen.every((z: any) => ob(z) && gibtEs(z.uebung) && Array.isArray(z.fertig) && zahl(z.soll, 0, 12) && zahl(z.kg, 0, 1000) && zahl(z.wdh, 0, 1000)) && zahl(a.jetzt, 0, a.zeilen.length - 1) && ob(a.puls);
  return {
    version: 1, profil, trainings: [...new Map(trainings.map((t) => [t.id, t])).values()],
    plaene: ob(x.plaene) ? Object.fromEntries(Object.entries(x.plaene).filter(([k]) => /^([234]:[0-3]|ppl:[0-2])$/.test(k)).map(([k, v]) => [k, zeilenOk(v)] as const).filter(([, v]) => v.length)) : {},
    heute: ob(x.heute) && typeof x.heute.key === 'string' && zeilenOk(x.heute.zeilen).length ? { key: x.heute.key, tag: String(x.heute.tag), zeilen: zeilenOk(x.heute.zeilen) } : null,
    gyms: gyms.length ? gyms : n.gyms, gym: gyms.some((g) => g.id === x.gym) ? x.gym : (gyms[0] ?? n.gyms[0]).id,
    essen: liste(x.essen).filter((m) => ob(m) && zahl(m.zeit, 1, 9e12) && zahl(m.kcal, 0, 20000)).map((m) => ({ id: String(m.id), zeit: m.zeit, name: String(m.name ?? ''), kcal: m.kcal, eiweiss: zahl(m.eiweiss, 0, 1000) ? m.eiweiss : 0 })),
    wiegen: liste(x.wiegen).filter((w) => ob(w) && /^\d{4}-\d\d-\d\d$/.test(w.tag) && zahl(w.kg, 25, 350)).map((w) => ({ tag: w.tag, kg: w.kg })),
    laeufe: liste(x.laeufe).filter((l) => ob(l) && zahl(l.beginn, 1, 9e12) && zahl(l.minuten, 0, 3000)).map((l) => ({ id: String(l.id), beginn: l.beginn, minuten: l.minuten, km: zahl(l.km, 0, 1000) ? l.km : 0, art: String(l.art || 'Laufen').slice(0, 40), ...(l.hart === -1 || l.hart === 1 ? { hart: l.hart } : {}), ...(zahl(l.kcal, 0, 20000) ? { kcal: l.kcal } : {}) })),
    aktiv: heil ? (a as Aktiv) : null,
    einst: { health: e.health === true, puls: ob(e.puls) && e.puls.id ? { id: String(e.puls.id), name: String(e.puls.name ?? '') } : null, hinweise: e.hinweise !== false, pause: zahl(e.pause, -60, 120) ? e.pause : 0 },
  };
}

export const gymVon = (b: Bestand): Gym => b.gyms.find((g) => g.id === b.gym) ?? b.gyms[0];
export const planKey = (p: Wahl, i: number) => `${p.split ?? p.tage}:${i}`;
export interface EinheitHeute extends Einheit { key: string; zeilen: Zeile[]; /** vom Vorschlag abgewichen */ eigen: boolean; nurHeute: boolean; roh: PlanZeile[] }
/** Einheit so, wie sie im gewählten Gym stattfindet. mitHeute = Änderungen "Nur heute" beachten */
export function einheit(b: Bestand, i: number, jetzt: number, mitHeute = true): EinheitHeute {
  const p: Wahl = b.profil ?? { tage: 3 }, plan = programm(p), k = planKey(p, i), std = plan[i % plan.length], nurHeute = mitHeute && b.heute?.key === k && b.heute.tag === tagKey(jetzt);
  const roh = nurHeute ? b.heute!.zeilen : b.plaene[k] ?? std.zeilen;
  return { name: std.name, key: k, roh, zeilen: fuerGym(roh, gymVon(b)), eigen: !!b.plaene[k], nurHeute };
}
/** Letztes gemessenes Gewicht, sonst das aus dem Profil */
export const koerperKg = (b: Bestand) => [...b.wiegen].sort((x, y) => x.tag.localeCompare(y.tag)).at(-1)?.kg ?? b.profil?.gewicht ?? 75;
