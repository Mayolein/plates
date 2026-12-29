import * as A from '../kern/aktiv';
import { einheit, gymVon, koerperKg } from '../kern/bestand';
import { uebung } from '../daten/uebungen';
import { kg as kgText } from '../kern/format';
import { mitGewicht } from '../kern/gewicht';
import { ordneZu } from '../kern/energie';
import type { Lauf, PlanZeile, Satz } from '../kern/typen';
import { VON_LIFTOFF, ohneDoppelte } from '../kern/liftoff';
import { eigener, ohneGemessene } from '../kern/sport';
import { tagKey } from '../kern/zeit';
import * as health from './health';
import * as pause from './pause';
import * as puls from './puls';
import { hole, neueId, setze } from './speicher';

const um = () => { const b = hole(); return { trainings: b.trainings, gym: b.gyms.find((g) => g.id === (b.aktiv?.gym ?? b.gym)) ?? gymVon(b), profil: b.profil!, jetzt: Date.now() }; };
const aendere = (f: (a: A.Aktiv) => A.Aktiv) => setze((b) => (b.aktiv ? { aktiv: f(b.aktiv) } : {}));

function los(name: string, i: number | null, zeilen: PlanZeile[]) {
  setze(() => ({ aktiv: A.starte(neueId(), name, i, zeilen, { ...um(), gym: gymVon(hole()) }) }));
  const b = hole(); if (b.einst.hinweise) void pause.erlaube(); if (b.einst.puls) void puls.verbinde(b.einst.puls.id, b.einst.puls.name);
}
export function beginne(i: number) { const e = einheit(hole(), i, Date.now()); los(e.name, i, e.zeilen); }
export const beginneFrei = (id: string) => los('Freies Training', null, [{ uebung: id, saetze: 3 }]);

export const satzText = (id: string, s: { kg: number; wdh: number }) => { const u = uebung(id), n = `${s.wdh} ${u.zeit ? 'Sek.' : 'Wdh.'}`; return mitGewicht(u) ? `${kgText(s.kg)} kg × ${s.wdh}${u.zeit ? ' Sek.' : ''}` : n; };
function zeigePause() {
  const a = hole().aktiv; if (!a?.pause) { void pause.weg(); return; }
  if (!hole().einst.hinweise) return; const z = a.zeilen[a.jetzt]; void pause.zeige({ uebung: uebung(z.uebung).name, naechster: `Satz ${z.fertig.length + 1} von ${z.soll}, ${satzText(z.uebung, z)}`, ...a.pause });
}
export function satz(rir: number): string {
  let text = ''; aendere((a) => { const r = A.satzFertig(a, a.jetzt, rir, Date.now(), um().gym); text = r.text; const x = hole().einst.pause; return r.a.pause && x ? { ...r.a, pause: { dauer: Math.max(15, r.a.pause.dauer + x), bis: r.a.pause.bis + (Math.max(15, r.a.pause.dauer + x) - r.a.pause.dauer) * 1000 } } : r.a; });
  zeigePause(); return text;
}
export function pauseAendern(sek: number) { aendere((a) => (a.pause ? { ...a, pause: { bis: a.pause.bis + sek * 1000, dauer: Math.max(15, a.pause.dauer + sek) } } : a)); zeigePause(); }
export function pauseEnde() { aendere((a) => ({ ...a, pause: null })); void pause.weg(); }
export const eingabe = (i: number, w: { kg?: number; wdh?: number }) => aendere((a) => A.eingabe(a, i, w));
export const gehZu = (i: number) => aendere((a) => ({ ...a, jetzt: i }));
export const satzAendern = (i: number, k: number, s: Partial<Satz>) => aendere((a) => A.satzAendern(a, i, k, s));
export const satzLoeschen = (i: number, k: number) => { aendere((a) => A.satzLoeschen(a, i, k)); void pause.weg(); };
export const satzWeg = (i: number) => aendere((a) => A.sollAendern(a, i, -1));
export const satzDazu = (i: number) => aendere((a) => A.sollAendern(a, i, 1));
export const restWeg = (i: number) => aendere((a) => A.restWeglassen(a, i));
export const uebungWeg = (i: number) => aendere((a) => A.uebungWeg(a, i));
export const uebungDazu = (id: string) => aendere((a) => A.uebungDazu(a, id, um()));
export const tausche = (i: number, id: string) => aendere((a) => A.tausche(a, i, id, um()));
export const verschiebe = (v: number, n: number) => aendere((a) => A.verschiebe(a, v, n));

let letzterPuls = 0;
puls.beobachte(() => { const w = puls.stand().bpm, t = Date.now(); if (w && hole().aktiv && t - letzterPuls > 4500) { letzterPuls = t; aendere((a) => A.pulsDazu(a, w)); } });

/** Speichert das Training und gibt die Kennung zurück, oder null, wenn kein Satz gemacht wurde */
export function beende(): string | null {
  const b = hole(), a = b.aktiv; if (!a) return null; const t = A.abschluss(a, koerperKg(b), Date.now());
  void pause.weg(); puls.trenne();
  setze((x) => ({ aktiv: null, ...(t ? { trainings: [...x.trainings.filter((y) => y.id !== t.id), t], heute: x.heute?.tag === tagKey(t.beginn) ? null : x.heute } : {}) }));
  if (t && b.einst.health) void health.verbinde().then(() => health.schreibeTraining(t, 0)).catch((e) => console.warn('Health', e));
  return t?.id ?? null;
}
export function verwerfe() { void pause.weg(); puls.trenne(); setze(() => ({ aktiv: null })); }
/** Nach Neustart der App: alte Anzeige aufräumen oder Pause weiterzeigen, Uhr neu verbinden */
export function aufwachen() {
  const b = hole(); if (!b.aktiv) { void pause.weg(); return; }
  if (b.aktiv.pause && b.aktiv.pause.bis < Date.now()) pauseEnde(); if (b.einst.puls && puls.stand().zustand === 'aus') void puls.verbinde(b.einst.puls.id, b.einst.puls.name);
}
let gleicht = false;
/** Sport und Gewicht aus Apple Health holen. Einträge von Hand und aus Liftoff bleiben, außer Health hat dieselbe Einheit gemessen. */
export async function abgleich() {
  if (!hole().einst.health || !health.verfuegbar() || gleicht) return; gleicht = true;
  try {
    await health.verbinde(); const ab = Date.now() - 365 * 86_400_000, [m, w] = await Promise.all([health.holeSport(ab), health.holeGewicht(ab)]);
    setze((b) => {
      const { trainings, laeufe: l } = ordneZu(b.trainings, m), lo = (x: Lauf) => x.id.startsWith(VON_LIFTOFF);
      const laeufe = [...b.laeufe.filter((x) => x.beginn < ab && !lo(x) && !eigener(x)), ...ohneGemessene(b.laeufe.filter(eigener), l), ...ohneDoppelte(b.laeufe.filter(lo), l), ...l];
      return { trainings, laeufe: [...new Map(laeufe.map((x) => [x.id, x])).values()].sort((p, q) => p.beginn - q.beginn), wiegen: [...new Map([...w, ...b.wiegen].map((x) => [x.tag, x])).values()].sort((p, q) => p.tag.localeCompare(q.tag)) };
    });
  } catch (e) { console.warn('Health', e); } finally { gleicht = false; }
}
