import { MUSKELN, MUSKELNAME, uebung } from '../daten/uebungen';
import { type Bestand, einheit, gymVon, koerperKg } from './bestand';
import { einheitKcal } from './energie';
import { bedarf } from './ernaehrung';
import { kg, tonnen, zahl } from './format';
import { mitGewicht } from './gewicht';
import { VON_LIFTOFF } from './liftoff';
import { programm } from './plan';
import { e1rm, saetzeJeMuskel, volumen } from './statistik';
import type { Lauf, Satz, Training } from './typen';
import { plusTage, tagKey, tagesbeginn, wochentag } from './zeit';

/** So viele Wochen stehen Satz für Satz im Bericht, davor nur der Verlauf der Bestwerte */
export const WOCHEN = 12;
const eine = (x: string) => x.replace(/\s+/g, ' ').trim();
const tag = (t: number) => `${wochentag(t).slice(0, 2)} ${tagKey(t)}`;
const dauer = (t: Training) => Math.round((t.ende - t.beginn) / 60_000);

/**
 * Alle wichtigen Daten als gut lesbarer Text, zum Verschicken an Claude. Ohne den Namen aus dem Profil.
 * Geschätztes steht mit ~, damit es niemand für gemessen hält.
 */
export function bericht(b: Bestand, jetzt: number): string {
  const p = b.profil, ab = plusTage(tagesbeginn(jetzt), -7 * WOCHEN), kgJetzt = koerperKg(b), aus: string[] = [], z = (...x: string[]) => aus.push(...x), kopf = (x: string) => z('', `## ${x}`, '');
  const neu = b.trainings.filter((t) => t.beginn >= ab), sport = b.laeufe.filter((l) => l.beginn >= ab).sort((x, y) => x.beginn - y.beginn);
  const kcal = (e: Training | Lauf) => { const k = einheitKcal(e, kgJetzt); return e.kcal !== undefined ? `${Math.round(k)} kcal` : `~${Math.max(10, Math.round(k / 10) * 10)} kcal`; };
  z(`# Trainingsdaten aus Plates, ${tagKey(jetzt)}`, '', `Sätze stehen als kg × Wiederholungen, dahinter in Klammern, wie viele Wiederholungen noch gegangen wären (4 = vier oder mehr). Bei Kurzhanteln gilt das Gewicht je Hand. Kalorien sind aktive Kalorien, mit ~ geschätzt, ohne von der Uhr gemessen. Bei „importiert“ aus Liftoff kann die Reserve geschätzt sein.`);
  if (p) {
    const n = bedarf(p, b.trainings, b.essen, b.wiegen, jetzt, b.laeufe);
    kopf('Person'); z(`- ${{ m: 'männlich', w: 'weiblich', x: 'keine Angabe zum Geschlecht' }[p.geschlecht]}, Jahrgang ${p.geburtsjahr}, ${p.groesse} cm, ${kg(kgJetzt)} kg`, `- Erfahrung: ${['neu dabei', 'etwas Erfahrung', 'erfahren'][p.erfahrung]}`, `- Ziel: ${{ aufbau: 'Muskeln aufbauen', halten: 'halten', abnehmen: 'abnehmen' }[p.ziel]}`, `- Geplant: ${p.tage} Trainings pro Woche`, `- Tagesziel laut App: ${zahl(n.ziel)} kcal, ${n.eiweiss} g Eiweiß`);
    kopf(`Plan (${eine(gymVon(b).name)})`); programm(p).forEach((_, i) => { const e = einheit(b, i, jetzt, false); z(`- ${e.name}${e.eigen ? ' (selbst angepasst)' : ''}: ${e.zeilen.map((x) => `${uebung(x.uebung).name} ${x.saetze} Sätze`).join(', ')}`); });
  }
  const m = saetzeJeMuskel(b.trainings, plusTage(jetzt, -28), jetzt);
  kopf('Sätze pro Woche und Muskel, Schnitt der letzten 4 Wochen'); z(MUSKELN.map((x) => `${MUSKELNAME[x]} ${zahl(m[x] / 4, 1)}`).join(', '));

  kopf(`Trainings der letzten ${WOCHEN} Wochen`);
  if (!neu.length) z('Keine.');
  for (const t of neu) {
    const gym = b.gyms.find((g) => g.id === t.gym);
    z(`### ${tag(t.beginn)}: ${eine(t.name)}`, [`${dauer(t)} Min.`, `${tonnen(volumen(t))} bewegt`, kcal(t), t.puls && `Puls im Schnitt ${t.puls.mittel}, höchstens ${t.puls.max}`, gym && eine(gym.name), t.id.startsWith(VON_LIFTOFF) && 'importiert'].filter(Boolean).join(', '));
    for (const e of t.eintraege) { const u = uebung(e.uebung), s = (x: Satz) => `${mitGewicht(u) || x.kg ? `${kg(x.kg)} × ` : ''}${x.wdh}${u.zeit ? ' s' : ''} (${x.rir})`; z(`- ${e.fremd ? `${eine(e.fremd)} (in Plates ähnlich: ${u.name})` : u.name}: ${e.saetze.map(s).join(', ')}`); }
    z('');
  }

  kopf(`Sport der letzten ${WOCHEN} Wochen`);
  if (!sport.length) z('Keiner.');
  for (const l of sport) z(`- ${tag(l.beginn)}: ${eine(l.art)}, ${zahl(l.minuten)} Min.${l.km ? `, ${kg(l.km)} km` : ''}${l.hart ? (l.hart > 0 ? ', hart' : ', locker') : ''}, ${kcal(l)}`);

  // Ganzer Verlauf in kurz: je Übung der beste Satz pro Monat
  const je = new Map<string, Map<string, Satz>>();
  for (const t of b.trainings) for (const e of t.eintraege) if (!e.fremd) for (const s of e.saetze) if (e1rm(s) > 0) { const x = je.get(e.uebung) ?? new Map<string, Satz>(), k = tagKey(t.beginn).slice(0, 7), a = x.get(k); if (!a || e1rm(s) > e1rm(a)) x.set(k, s); je.set(e.uebung, x); }
  if (je.size) { kopf('Bester Satz pro Monat, ganzer Verlauf'); for (const [id, x] of je) z(`- ${uebung(id).name}: ${[...x].map(([k, s]) => `${k} ${kg(s.kg)} × ${s.wdh} (${s.rir})`).join(', ')}`); }

  if (b.wiegen.length) { kopf('Körpergewicht'); z([...b.wiegen].sort((x, y) => x.tag.localeCompare(y.tag)).slice(-60).map((w) => `${w.tag} ${kg(w.kg)} kg`).join(', ')); }
  const essen = new Map<string, [number, number]>(); for (const x of b.essen) if (x.zeit >= plusTage(tagesbeginn(jetzt), -28)) { const k = tagKey(x.zeit), a = essen.get(k) ?? [0, 0]; essen.set(k, [a[0] + x.kcal, a[1] + x.eiweiss]); }
  if (essen.size) { kopf('Essen der letzten 4 Wochen, nur eingetragene Tage'); for (const [k, [c, e]] of [...essen].sort(([x], [y]) => x.localeCompare(y))) z(`- ${k}: ${zahl(c)} kcal, ${zahl(e)} g Eiweiß`); }
  return aus.join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
}
