import { GERAETNAME, MUSKELNAME } from '../daten/uebungen';
import { schlicht } from './format';
import { geht } from './plan';
import type { Gym, Muskel, Uebung } from './typen';

/** Andere Namen, unter denen man sucht */
const AUCH: [RegExp, string][] = [[/bench-press/, 'bench press bankdruecken flachbank'], [/squat/, 'squat kniebeugen'], [/deadlift/, 'deadlift kreuzheben'], [/pull-up|chin-up/, 'pullup klimmzug'], [/lat-pulldown/, 'lat pulldown latziehen'], [/row/, 'row rudern'], [/push-up/, 'pushup liegestuetz'], [/lateral-raise/, 'lateral raise seitheben'], [/calf/, 'calf wade'], [/hip-thrust/, 'hip thrust po gluteus'], [/glute|kickback/, 'po gluteus glutes'], [/lunge|split-squat/, 'lunge ausfallschritt'], [/crunch|sit-up|plank|leg-raise/, 'bauch abs core'], [/curl/, 'curl'], [/triceps|skull/, 'triceps trizeps'], [/leg-press/, 'leg press beinpresse'], [/fly|pec/, 'fly butterfly flys'], [/plank/, 'plank planke']];
const merk = new Map<string, { n: string; alles: string }>();
const texte = (u: Uebung) => { let t = merk.get(u.id); if (!t) { t = { n: schlicht(u.name), alles: schlicht([u.name, GERAETNAME[u.geraet], ...u.haupt.map((m) => MUSKELNAME[m]), u.id.replace(/-/g, ' '), ...AUCH.filter(([r]) => r.test(u.id)).map(([, s]) => s)].join(' ')) }; merk.set(u.id, t); } return t; };
export function suche(alle: Uebung[], q: string, f: { muskel: Muskel | null; gym: Gym | null; ohne: string[]; zuletzt: Set<string> }): Uebung[] {
  const w = schlicht(q).split(/[\s,-]+/).filter(Boolean), ganz = w.join(' '), ohne = new Set(f.ohne);
  return alle.filter((u) => !ohne.has(u.id) && (!f.muskel || u.haupt.includes(f.muskel)) && (!f.gym || geht(u, f.gym)) && w.every((x) => texte(u).alles.includes(x)))
    .map((u, i) => { const n = texte(u).n; return { u, p: (!w.length ? 0 : n === ganz ? 0 : n.startsWith(ganz) ? 1 : w.every((x) => n.includes(x)) ? 2 : 3) * 1000 - (f.zuletzt.has(u.id) ? 500 : 0) + i }; }).sort((a, b) => a.p - b.p).map((x) => x.u);
}
