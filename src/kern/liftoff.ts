import { UEBUNGEN, uebung } from '../daten/uebungen';
import { minuten } from './plan';
import type { Eintrag, Lauf, Satz, Training } from './typen';
import { tagKey } from './zeit';

/** Kennung aller importierten Trainings und Läufe beginnt so. Darüber lassen sie sich wiederfinden und entfernen. */
export const VON_LIFTOFF = 'lo-';
export const PFUND = 0.45359237;
export type Einheit = 'lb' | 'kg';

/** Liftoff-Name | Kennung. Ein ~ davor heißt: nur ähnlich, das Gewicht ist nicht vergleichbar */
const NAMEN = new Map(`
Assisted Pull Ups|band-assisted-pull-up
Barbell Shrug|barbell-shrug
Bench Press|barbell-bench-press
Cable Overhead Tricep Extension|cable-rope-overhead-triceps-extension
Chest Press|machine-chest-press
Decline Push Up|feet-elevated-push-up
Dumbbell Concentration Curl|concentration-curl
Dumbbell Curl|dumbbell-biceps-curl
Dumbbell Row|one-arm-dumbbell-row
Dumbbell Shoulder Press|seated-dumbbell-shoulder-press
Dumbbell Tricep Extension|standing-dumbbell-triceps-extension
Seated Dumbbell Tricep Extension|standing-dumbbell-triceps-extension
EZ Bar Preacher Curl|preacher-curl
Hip Abduction|hip-abduction-machine
Hip Adduction|hip-adduction-machine
Horizontal Leg Press|leg-press
Incline Bench Press|incline-barbell-bench-press
Incline Dumbbell Bench Press|incline-dumbbell-press
Incline Machine Bench Press|lever-incline-chest-press
Lat Pulldown|wide-grip-lat-pulldown
Neutral Grip Lat Pulldown|v-bar-lat-pulldown
Machine Calf Press|leg-press-calf-raise
Machine Reverse Fly|reverse-machine-fly
Machine Row|~lever-seated-row
Machine Shoulder Press|lever-shoulder-press
Squat|barbell-back-squat
Front Squat|barbell-front-squat
Romanian Deadlift|barbell-romanian-deadlift
Dumbbell Romanian Deadlift|dumbbell-stiff-leg-deadlift
Overhead Press|standing-military-press
Barbell Row|bent-over-barbell-row
Bent Over Row|bent-over-barbell-row
Chest Fly|pec-deck-fly
Machine Chest Fly|pec-deck-fly
Cable Fly|cable-crossover
Dip|chest-dip
Hip Thrust|barbell-hip-thrust
Standing Calf Raise|standing-calf-raise-machine
Tricep Rope Pushdown|rope-triceps-pushdown
Bulgarian Split Squat|dumbbell-bulgarian-split-squat
Abcoaster|~captains-chair-leg-raise
Barbell Concentration Curl|~concentration-curl
Decline Crunch|~crunch
Iso-Lateral Row|~lever-seated-row
Machine Back Extension|~back-extension
Machine Lateral Raise|~cable-lateral-raise
Preacher Hammer Curl|~hammer-curl
`.trim().split('\n').map((z) => { const [n, id] = z.split('|'); return [worte(n), id] as const; }));
const SPORT: Record<string, string> = { running: 'Laufen', treadmill: 'Laufen', cycling: 'Radfahren', 'stationary bike': 'Radfahren', walking: 'Gehen', hiking: 'Wandern', tennis: 'Tennis', swimming: 'Schwimmen', rowing: 'Rudern', 'rowing machine': 'Rudern', elliptical: 'Crosstrainer' };

/** Reihenfolge, Mehrzahl und Schreibweise egal: "Tricep Pushdowns" = "triceps-pushdown" */
function worte(x: string) { return x.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').map((w) => (w === 'triceps' || w === 'biceps' ? w.slice(0, -1) : w.length > 2 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w)).sort().join(' '); }
const IDS = new Map(UEBUNGEN.map((u) => [worte(u.id), u.id]));
export interface Ziel { id: string; /** nur ähnlich */ fremd: boolean }
export function finde(name: string): Ziel | null {
  const w = worte(name), fest = NAMEN.get(w); if (fest) return { id: fest.replace('~', ''), fremd: fest.startsWith('~') };
  for (const zusatz of ['', ' machine', ' barbell', ' dumbbell']) { const id = IDS.get(worte(w + zusatz)); if (id) return { id, fremd: false }; }
  return null;
}

/** CSV mit Anführungszeichen, auch über Zeilen hinweg */
export function csv(text: string): string[][] {
  const out: string[][] = []; let z: string[] = [], f = '', q = false; const t = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += c; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === ',') { z.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; z.push(f); out.push(z); z = []; f = ''; }
    else f += c;
  }
  if (f || z.length) { z.push(f); out.push(z); }
  return out.filter((x) => x.some((y) => y.trim()));
}

interface Zeile { name: string; nr: number; last: number; wdh: number; km: number; sek: number; rpe: number | null }
export interface Datei { einheiten: { zeit: string; beginn: number; dauer: number; name: string; zeilen: Zeile[] }[]; namen: { name: string; saetze: number }[]; kaputt: number }
const zahl = (x: string | undefined) => { const n = Number((x ?? '').trim() || 0); return Number.isFinite(n) && n >= 0 ? n : NaN; };
const zeitVon = (x: string) => { const m = /^(\d{4})-(\d\d)-(\d\d)[ T](\d\d):(\d\d)(?::(\d\d))?/.exec(x.trim()); if (!m) return NaN; const [j, mo, d, h, mi, s] = m.slice(1).map((y) => Number(y ?? 0)), t = new Date(j, mo - 1, d, h, mi, s); return t.getMonth() === mo - 1 && t.getDate() === d ? t.getTime() : NaN; };
const dauerVon = (x: string) => { const n = (r: RegExp) => Number(r.exec(x)?.[1] ?? 0); return (n(/(\d+)\s*hour/) * 3600 + n(/(\d+)\s*min/) * 60 + n(/(\d+)\s*sec/)) * 1000; };
const istSport = (z: Zeile) => z.wdh === 0 && (z.sek > 0 || z.km > 0) && !(finde(z.name) && uebung(finde(z.name)!.id).zeit);

/** null = kein Export aus Liftoff */
export function lies(text: string, jetzt: number): Datei | null {
  const [kopf, ...rest] = csv(text); if (!kopf) return null;
  const spalte = (n: string) => kopf.findIndex((k) => k.trim().toLowerCase() === n), s = { zeit: spalte('date'), dauer: spalte('duration'), titel: spalte('workout name'), name: spalte('exercise name'), nr: spalte('set order'), last: spalte('weight'), wdh: spalte('reps'), km: spalte('distance'), sek: spalte('seconds'), rpe: spalte('rpe') };
  if ([s.zeit, s.name, s.last, s.wdh].some((i) => i < 0)) return null;
  const je = new Map<string, Datei['einheiten'][number]>(), namen = new Map<string, number>(); let kaputt = 0;
  for (const r of rest) {
    const beginn = zeitVon(r[s.zeit] ?? ''), name = (r[s.name] ?? '').trim(), rpe = zahl(r[s.rpe]);
    const z: Zeile = { name, nr: zahl(r[s.nr]), last: zahl(r[s.last]), wdh: Math.round(zahl(r[s.wdh])), km: zahl(r[s.km]), sek: zahl(r[s.sek]), rpe: rpe >= 1 && rpe <= 10 ? rpe : null };
    if (!name || !(beginn > 0) || beginn > jetzt || [z.nr, z.last, z.wdh, z.km, z.sek].some(Number.isNaN) || z.last > 2000 || z.wdh > 1000 || (!z.wdh && !z.sek && !z.km)) { kaputt++; continue; }
    const k = r[s.zeit].trim(), e = je.get(k) ?? { zeit: k, beginn, dauer: dauerVon(r[s.dauer] ?? ''), name: (r[s.titel] ?? '').trim(), zeilen: [] }; e.zeilen.push(z); je.set(k, e);
    if (!istSport(z)) namen.set(name, (namen.get(name) ?? 0) + 1);
  }
  return je.size ? { einheiten: [...je.values()].sort((a, b) => a.beginn - b.beginn), namen: [...namen].map(([name, saetze]) => ({ name, saetze })).sort((a, b) => b.saetze - a.saetze), kaputt } : null;
}

const UNTEN = ['vorne', 'hinten', 'waden'];
const benenne = (l: Eintrag[]) => { let u = 0, n = 0; for (const e of l) { const h = uebung(e.uebung).haupt[0]; if (h === 'rumpf') continue; n += e.saetze.length; if (UNTEN.includes(h)) u += e.saetze.length; } return !n ? 'Rumpf' : u / n >= 0.7 ? 'Unterkörper' : u / n <= 0.3 ? 'Oberkörper' : 'Ganzkörper'; };
export interface Ergebnis { trainings: Training[]; laeufe: Lauf[]; /** Dauer war unmöglich kurz und ist geschätzt */ geschaetzt: number }
export function wandle(d: Datei, ziele: Record<string, Ziel | null>, o: { einheit: Einheit; gym: string; koerper: number }): Ergebnis {
  const trainings: Training[] = [], laeufe: Lauf[] = []; let geschaetzt = 0;
  // Auf 50 g runden, damit aus 88,18 lb wieder glatte 40 kg werden
  const kg = (x: number) => Math.round(Math.round(x * (o.einheit === 'lb' ? PFUND : 1) * 20) * 5) / 100;
  for (const e of d.einheiten) {
    const id = VON_LIFTOFF + e.zeit.replace(/\D/g, ''), sport = e.zeilen.filter(istSport).sort((a, b) => a.nr - b.nr);
    sport.forEach((z, i) => laeufe.push({ id: `${id}-${i}`, beginn: e.beginn, minuten: Math.round(z.sek / 60), km: Math.round(z.km * 100) / 100, art: SPORT[z.name.toLowerCase()] ?? z.name }));
    const eintraege: Eintrag[] = [];
    for (const name of new Set(e.zeilen.map((z) => z.name))) {
      const ziel = ziele[name], alle = e.zeilen.filter((z) => z.name === name && !istSport(z)).sort((a, b) => a.nr - b.nr); if (!ziel || !alle.length) continue;
      const u = uebung(ziel.id);
      // Bei Übungen mit Körpergewicht zählt das eingetragene Gewicht nicht, bei Klimmzügen mit Hilfe ist es die Unterstützung
      const saetze = alle.flatMap((z): Satz[] => { const wdh = u.zeit ? z.sek || z.wdh : z.wdh; return wdh ? [{ kg: u.schritt || ziel.fremd ? kg(z.last) : 0, wdh, rir: z.rpe === null ? 1 : Math.max(0, Math.min(4, Math.round(10 - z.rpe))), zeit: e.beginn }] : []; });
      const da = ziel.fremd ? undefined : eintraege.find((x) => x.uebung === ziel.id && !x.fremd);
      if (da) da.saetze.push(...saetze); else if (saetze.length) eintraege.push({ uebung: ziel.id, saetze, ...(ziel.fremd ? { fremd: name } : {}) });
    }
    if (!eintraege.length) continue;
    const n = eintraege.reduce((a, x) => a + x.saetze.length, 0), kurz = e.dauer < n * 60_000; if (kurz) geschaetzt++;
    trainings.push({ id, name: e.name || benenne(eintraege), einheit: null, beginn: e.beginn, ende: e.beginn + (kurz ? minuten(n) * 60_000 : Math.min(e.dauer, 6 * 3600_000)), gym: o.gym, koerper: o.koerper, eintraege });
  }
  return { trainings, laeufe, geschaetzt };
}
/** Dieselbe Einheit kann auch aus Apple Health kommen: gleicher Tag, gleiche Art, fast gleich lang */
export const ohneDoppelte = (neu: Lauf[], da: Lauf[]) => neu.filter((l) => !da.some((x) => x.id === l.id || (x.art === l.art && tagKey(x.beginn) === tagKey(l.beginn) && Math.abs(x.minuten - l.minuten) <= 3)));
