import { uebung } from '../daten/uebungen';
import type { Eintrag, Gym, Muskel, Profil, Satz, Training, Uebung } from './typen';
import { kg as kgText } from './format';
import { TAG, tageZwischen } from './zeit';

/** Maschinen und Kabel ziehen in jedem Gym anders, freie Gewichte überall gleich */
export const gymGebunden = (u: Uebung) => u.geraet === 'masch' || u.geraet === 'kabel';
export const mitGewicht = (u: Uebung) => u.schritt > 0;
/** Leichte Kurzhanteln gibt es in 1-kg-Schritten */
export const schrittBei = (u: Uebung, kg: number) => ((u.geraet === 'kurz' || u.geraet === 'kurz1') && kg < 10 ? 1 : u.schritt);
export const kleinstes = (u: Uebung) => (u.geraet === 'lang' ? 20 : u.geraet === 'sz' ? 10 : u.geraet === 'kurz' || u.geraet === 'kurz1' ? 1 : u.schritt);
export const groesstes = (u: Uebung, gym: Gym) => ((u.geraet === 'kurz' || u.geraet === 'kurz1') && gym.kurzMax ? gym.kurzMax : 500);
export function runde(u: Uebung, kg: number, gym?: Gym): number {
  if (!mitGewicht(u)) return 0;
  const min = kleinstes(u), max = gym ? groesstes(u, gym) : 500, s = schrittBei(u, kg);
  return Math.min(max, Math.max(min, Math.round(Math.round(kg / s) * s * 100) / 100));
}
export function schritt(u: Uebung, kg: number, d: number, gym?: Gym): number {
  let w = kg;
  for (let i = 0; i < Math.abs(d); i++) w = runde(u, w + Math.sign(d) * schrittBei(u, d < 0 ? w - 0.01 : w), gym);
  return w;
}

/** Wochenweise Rückkehr nach einer Pause. Belegt ist nur die Größenordnung bei 2 bis 4 Wochen, der Rest ist eine vorsichtige Annahme. */
export const rampe = (tage: number): number[] => (tage < 10 ? [] : tage < 14 ? [0.9] : tage <= 28 ? [0.8] : [0.6, 0.7, 0.85]);
export interface Pause { tage: number; faktor: number; woche: number; /** letzter Trainingstag vor der Pause */ vorher: number; rueckkehr: number; laeuft: boolean }
/** Sucht die letzte Trainingspause, deren Rückkehrphase noch läuft */
export function pause(zeiten: number[], jetzt: number): Pause | null {
  const z = [...zeiten].sort((a, b) => a - b);
  if (!z.length) return null;
  for (let i = z.length; i > 0; i--) {
    const bis = i === z.length ? jetzt : z[i], tage = tageZwischen(z[i - 1], bis), stufen = rampe(tage), woche = Math.floor(tageZwischen(bis, jetzt) / 7);
    if (woche >= 3) return null;
    if (stufen[woche]) return { tage, faktor: stufen[woche], woche, vorher: z[i - 1], rueckkehr: bis, laeuft: i === z.length };
  }
  return null;
}
export const muskelZeiten = (trainings: Training[], m: Muskel) => trainings.filter((t) => t.eintraege.some((e) => e.saetze.length && uebung(e.uebung).haupt.includes(m))).map((t) => t.beginn);

const mittel = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
/** Arbeitsgewicht einer Einheit: das schwerste Gewicht mit sauberem Wiederholungsziel, sonst das letzte */
export function arbeitsgewicht(u: Uebung, s: Satz[]): number {
  const ok = s.filter((x) => x.wdh >= u.wdh[0]);
  return ok.length ? Math.max(...ok.map((x) => x.kg)) : s[s.length - 1].kg;
}
type Schritt = { kg: number; ziel: number; art: 'hoch' | 'gleich' | 'runter'; rir: number; min: number; alt: number };
/** Doppelte Progression: erst mehr Wiederholungen, dann mehr Gewicht. Reserve (RIR) beschleunigt oder bremst. */
export function progression(u: Uebung, saetze: Satz[], gym?: Gym): Schritt {
  const [lo, hi] = u.wdh, alt = arbeitsgewicht(u, saetze), S = saetze.filter((x) => x.kg === alt), min = Math.min(...S.map((x) => x.wdh)), rir = mittel(S.map((x) => x.rir));
  const kann = (min >= hi && rir >= 1) || (min >= lo && rir >= 3), zuSchwer = mittel(S.map((x) => x.wdh)) < lo && rir <= 1;
  if (mitGewicht(u) && kann) {
    let neu = schritt(u, alt, rir >= 4 ? 2 : 1, gym);
    if (neu > alt * 1.1) neu = schritt(u, alt, 1, gym);
    if (neu > alt) return { kg: neu, ziel: min >= hi ? lo : min, art: 'hoch', rir, min, alt };
  }
  if (mitGewicht(u) && zuSchwer) return { kg: Math.min(schritt(u, alt, -1, gym), runde(u, alt * 0.95, gym)), ziel: lo, art: 'runter', rir, min, alt };
  return { kg: alt, ziel: Math.max(lo, Math.min(mitGewicht(u) ? hi : 50, min + (rir >= 1 ? (u.zeit ? 5 : 1) : 0))), art: 'gleich', rir, min, alt };
}

/** Vorsichtiger Start ohne Verlauf, danach stimmt der Testsatz das Gewicht ab */
export function einstieg(u: Uebung, p: Profil, gym?: Gym): number {
  if (!mitGewicht(u)) return 0;
  const unten = ['vorne', 'hinten', 'waden'].includes(u.haupt[0]), g = p.geschlecht === 'm' ? 1 : p.geschlecht === 'w' ? (unten ? 0.7 : 0.55) : unten ? 0.8 : 0.75;
  return runde(u, u.ueblich * (p.gewicht / 80) ** 0.67 * g * [0.5, 0.7, 0.9][p.erfahrung], gym);
}

export interface Vorschlag { kg: number; /** angepeilte Wiederholungen */ ziel: number; wdh: [number, number]; art: 'start' | 'test' | 'hoch' | 'gleich' | 'runter' | 'pause' | 'deckel' | 'koerper'; kurz: string; grund: string; test: boolean; pause: Pause | null; sonst?: number }
type Alt = { t: Training; e: Eintrag };
export const verlauf = (trainings: Training[], id: string): Alt[] => trainings.flatMap((t) => t.eintraege.filter((e) => e.uebung === id && !e.fremd && e.saetze.length).map((e) => ({ t, e })));

export interface Letztes { t: number; saetze: Satz[]; /** Name einer nur ähnlichen Übung aus dem Import */ fremd?: string }
/** Sätze vom letzten Mal. An Maschinen zählt zuerst dasselbe Gym, weil sich ihre Gewichte nicht vergleichen lassen. Ähnliche Übungen aus dem Import nur, wenn es sonst nichts gibt. */
export function letztesMal(id: string, trainings: Training[], gym: Gym): Letztes | null {
  const alle = verlauf(trainings, id), x = (gymGebunden(uebung(id)) ? alle.filter((y) => y.t.gym === gym.id).at(-1) : undefined) ?? alle.at(-1);
  if (x) return { t: x.t.beginn, saetze: x.e.saetze };
  for (const t of [...trainings].reverse()) { const e = t.eintraege.find((y) => y.uebung === id && y.fremd && y.saetze.length); if (e) return { t: t.beginn, saetze: e.saetze, fremd: e.fremd }; }
  return null;
}

export function vorschlag(id: string, trainings: Training[], gym: Gym, p: Profil, jetzt: number): Vorschlag {
  const u = uebung(id), alle = verlauf(trainings, id), hier = gymGebunden(u) ? alle.filter((x) => x.t.gym === gym.id) : alle, basis = hier.length ? hier : alle;
  const pa = pause(muskelZeiten(trainings, u.haupt[0]), jetzt), proz = pa ? Math.round(pa.faktor * 100) : 100, einheit = u.zeit ? 'Sekunden' : 'Wiederholungen';
  const deckel = (v: Vorschlag, wunsch: number): Vorschlag => {
    const max = groesstes(u, gym);
    if (!mitGewicht(u) || wunsch <= max) return v;
    const ziel = Math.min(20, Math.max(v.ziel, Math.round(30 * ((wunsch * (1 + v.ziel / 30)) / max - 1))));
    return { ...v, kg: max, ziel, wdh: [Math.min(ziel, u.wdh[1]), Math.max(ziel, u.wdh[1])], art: 'deckel', kurz: 'Mehr Wiederholungen', grund: `Die Kurzhanteln gehen hier nur bis ${kgText(max)} kg. Dafür machst du mehr Wiederholungen.` };
  };
  if (!basis.length) {
    const w = einstieg(u, p, gym), z = Math.round((u.wdh[0] + u.wdh[1]) / 2);
    if (!mitGewicht(u)) return { kg: 0, ziel: u.wdh[0], wdh: u.wdh, art: 'koerper', kurz: 'Neu für dich', grund: `Hier zählt dein Körpergewicht. Hör auf, wenn noch zwei ${einheit} drin wären.`, test: true, pause: pa };
    return { kg: w, ziel: z, wdh: u.wdh, art: 'start', kurz: 'Testsatz', grund: 'Du machst diese Übung zum ersten Mal. Fang leicht an, nach dem ersten Satz passt die App das Gewicht an.', test: true, pause: pa };
  }
  const letzte = basis[basis.length - 1], pr = progression(u, letzte.e.saetze, gym);
  if (pa) {
    const davor = basis.filter((x) => x.t.beginn <= pa.vorher + TAG), seit = basis.filter((x) => x.t.beginn >= pa.rueckkehr && x.t.beginn > pa.vorher + TAG);
    if (davor.length) {
      const b = progression(u, davor[davor.length - 1].e.saetze, gym), voll = b.alt;
      if (!mitGewicht(u)) {
        const z = Math.max(1, Math.round(b.min * pa.faktor));
        return { kg: 0, ziel: seit.length ? Math.max(z, pr.min) : z, wdh: u.wdh, art: 'pause', kurz: `${proz} % nach Pause`, grund: `Vor der Pause waren es ${b.min} ${einheit}. Jetzt reichen etwa ${proz} % davon.`, test: false, pause: pa };
      }
      let w = runde(u, voll * pa.faktor, gym);
      if (seit.length) w = pr.art === 'runter' ? pr.kg : Math.max(w, pr.rir >= 3 ? pr.kg : pr.alt);
      w = Math.min(w, runde(u, voll, gym));
      if (w < voll) {
        const v: Vorschlag = { kg: w, ziel: Math.round((u.wdh[0] + u.wdh[1]) / 2), wdh: u.wdh, art: 'pause', kurz: `sonst ${kgText(voll)} kg`, grund: `Vor der Pause hast du ${kgText(voll)} kg genommen. Diese Woche startest du mit etwa ${Math.round((w / voll) * 100)} %. Fühlt es sich leicht an, geht es schon im nächsten Satz hoch.`, test: false, pause: pa, sonst: voll };
        return deckel(v, runde(u, voll * pa.faktor));
      }
    }
  }
  if (!hier.length) {
    const w = runde(u, pr.alt * 0.9, gym);
    return { kg: w, ziel: Math.round((u.wdh[0] + u.wdh[1]) / 2), wdh: u.wdh, art: 'test', kurz: 'Testsatz', grund: 'Jedes Gerät zieht anders. Nach dem ersten Satz merkt sich die App dein Gewicht für dieses Gym.', test: true, pause: null };
  }
  if (tageZwischen(letzte.t.beginn, jetzt) > 56 && mitGewicht(u)) {
    const w = runde(u, pr.alt * 0.9, gym);
    return deckel({ kg: w, ziel: Math.round((u.wdh[0] + u.wdh[1]) / 2), wdh: u.wdh, art: 'test', kurz: 'Testsatz', grund: 'Diese Übung ist über acht Wochen her. Der erste Satz ist etwas leichter, dann passt die App an.', test: true, pause: null }, runde(u, pr.alt * 0.9));
  }
  if (!mitGewicht(u)) return { kg: 0, ziel: pr.ziel, wdh: u.wdh, art: 'koerper', kurz: `Letztes Mal ${pr.min}`, grund: `Letztes Mal waren es mindestens ${pr.min} ${einheit} pro Satz. Versuch heute ${pr.ziel}.`, test: false, pause: null };
  const frei = progression(u, letzte.e.saetze), v: Vorschlag = { kg: pr.kg, ziel: pr.ziel, wdh: u.wdh, art: pr.art, test: false, pause: null,
    kurz: pr.art === 'hoch' ? `+${kgText(pr.kg - pr.alt)} kg` : pr.art === 'runter' ? `−${kgText(pr.alt - pr.kg)} kg` : `${pr.ziel} ${u.zeit ? 'Sek.' : 'Wdh.'} anpeilen`,
    grund: pr.art === 'hoch' ? (pr.min >= u.wdh[1] ? `Letztes Mal hast du mit ${kgText(pr.alt)} kg in jedem Satz ${pr.min} oder mehr geschafft. Deshalb geht es einen Schritt hoch.` : `Letztes Mal waren bei ${kgText(pr.alt)} kg noch ${zahlwort(pr.rir)} Wiederholungen drin. Deshalb geht es einen Schritt hoch.`)
      : pr.art === 'runter' ? `Letztes Mal waren ${kgText(pr.alt)} kg zu schwer für ${u.wdh[0]} saubere ${einheit}. Heute etwas leichter.`
      : `Das Gewicht bleibt. Sobald jeder Satz ${u.wdh[1]} ${einheit} hat, geht es hoch.` };
  return deckel(v, frei.kg);
}
const zahlwort = (n: number) => ['keine', 'eine', 'zwei', 'drei', 'vier'][Math.round(Math.min(4, n))];

/** Rückmeldung direkt nach einem Satz */
export function nachSatz(u: Uebung, s: Satz, gym?: Gym): { kg: number; text: string } {
  const [lo, hi] = u.wdh;
  if (!mitGewicht(u)) return { kg: 0, text: s.rir >= 3 ? (u.zeit ? 'Da geht mehr, halte länger' : 'Da geht mehr, mach 2 bis 3 mehr') : 'Gespeichert' };
  const d = s.rir >= 4 && s.wdh >= lo ? 2 : s.rir === 3 && s.wdh >= lo ? 1 : s.rir === 0 && s.wdh < hi ? -1 : s.wdh < lo && s.rir <= 1 ? -1 : 0, kg = d ? schritt(u, s.kg, d, gym) : s.kg;
  return { kg, text: kg > s.kg ? `Da geht mehr: jetzt ${kgText(kg)} kg` : kg < s.kg ? `Am Limit: jetzt ${kgText(kg)} kg` : d > 0 ? 'Mach 2 bis 3 mehr' : 'Genau richtig, bleib dabei' };
}

/** Scheiben je Seite */
export const stangeKg = (u: Uebung) => (u.geraet === 'lang' ? 20 : u.geraet === 'sz' ? 10 : 0);
export function scheiben(kg: number, stange = 20): number[] {
  let rest = Math.max(0, (kg - stange) / 2); const out: number[] = [];
  for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) while (rest >= p - 0.001) { out.push(p); rest -= p; }
  return out;
}
