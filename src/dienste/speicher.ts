import { useSyncExternalStore } from 'react';
import { lade, sichere } from './ablage';
import { leer, pruefe, type Bestand } from '../kern/bestand';
import { fortschritt, type Fortschritt } from '../kern/level';
import type { Training } from '../kern/typen';

// Schlüssel stammt vom ersten Arbeitstitel. Nicht ändern, sonst sind gespeicherte Daten weg.
const K = 'scheibe', hoerer = new Set<() => void>();
function erster(): Bestand {
  const roh = lade(K); if (!roh) return leer();
  try { const b = pruefe(JSON.parse(roh)); if (b) return b; } catch { /* unten */ }
  // Nicht lesbar: Original aufheben statt überschreiben
  sichere(K + '-defekt', roh).catch(() => {}); return leer();
}
let b: Bestand = erster(), schreibt = false, nochmal = false;
async function schreibe() {
  if (schreibt) { nochmal = true; return; }
  schreibt = true;
  do { nochmal = false; try { await sichere(K, JSON.stringify(b)); } catch (e) { console.warn('Speichern fehlgeschlagen', e); } } while (nochmal);
  schreibt = false;
}
export const hole = () => b;
export function setze(f: (b: Bestand) => Partial<Bestand>) { const neu = f(b); if (Object.keys(neu).length === 0) return; b = { ...b, ...neu }; hoerer.forEach((h) => h()); void schreibe(); }
const an = (h: () => void) => { hoerer.add(h); return () => { hoerer.delete(h); }; };
export const useBestand = () => useSyncExternalStore(an, hole, hole);
export const beobachte = an;

let merk: { t: Training[]; tage: number; f: Fortschritt } | null = null;
/** Level und Muskelscheiben, nur neu berechnet, wenn sich die Trainings ändern */
export function levelStand(x: Bestand = b): Fortschritt {
  const tage = x.profil?.tage ?? 3; if (merk && merk.t === x.trainings && merk.tage === tage) return merk.f;
  const f = fortschritt(x.trainings, tage); merk = { t: x.trainings, tage, f }; return f;
}
export const neueId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
