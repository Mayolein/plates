// Erzeugt Beispielstände für die Vorschau: npx vitest run --config werkzeug/vitest.config.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { it } from 'vitest';
import * as A from '../src/kern/aktiv';
import { einheit, leer, pruefe, type Bestand } from '../src/kern/bestand';
import { uebung } from '../src/daten/uebungen';
import { plusTage, tagKey, tagesbeginn } from '../src/kern/zeit';
const JETZT = Number(process.env.JETZT ?? Date.now());
let s = 7; const z = () => ((s = (s * 16807) % 2147483647) / 2147483647);
function stand(wochen: number, endeVor: number): Bestand {
  let b: Bestand = { ...leer(), profil: { name: '', geschlecht: 'm', geburtsjahr: 1995, groesse: 183, gewicht: 80, erfahrung: 1, tage: 3, ziel: 'aufbau', alltag: 1 }, gyms: [leer().gyms[0], { id: 'hotel', name: 'Hotel Lissabon', hat: ['kurz', 'kabel', 'masch'], kurzMax: 24 }] };
  let n = 0; const ende = plusTage(tagesbeginn(JETZT), -endeVor), kraft = new Map<string, number>();
  for (let d = wochen * 7; d >= 0; d--) {
    const tag = plusTage(ende, -d), wt = new Date(tag).getDay();
    if (d % 2 === 0) b.wiegen.push({ tag: tagKey(tag), kg: Math.round((79 + (wochen * 7 - d) * 0.015 + z() * 0.8) * 10) / 10 });
    if (wt === 0 && d > 0) b.laeufe.push({ id: 'l' + d, beginn: tag + 10 * 3600e3, minuten: 32 + Math.round(z() * 25), km: 6 + Math.round(z() * 40) / 10, art: 'Laufen' });
    if (!(d === 0 || (d > 1 && [1, 3, 5].includes(wt) && z() > 0.12))) continue;
    const t0 = tag + 18 * 3600e3 + Math.round(z() * 40) * 60e3; if (t0 > JETZT) continue; const gym = d > 30 && d < 40 ? b.gyms[1] : b.gyms[0]; b.gym = gym.id;
    const e = einheit(b, n % 3, t0); let a = A.starte('t' + n, e.name, n % 3, e.zeilen, { trainings: b.trainings, gym, profil: b.profil!, jetzt: t0 }), t = t0 + 6 * 60e3;
    while (!A.allesFertig(a)) { const q = a.zeilen[a.jetzt], u = uebung(q.uebung), max = kraft.get(u.id) ?? Math.max(1, q.kg) * (1.45 + z() * 0.15); kraft.set(u.id, max * (1 + 0.011 * z())); const w = u.schritt ? Math.max(1, Math.floor(30 * (max / q.kg - 1)) - q.fertig.length) : u.wdh[0] + 3 + Math.floor(n / 8), mach = Math.min(u.wdh[1], Math.max(3, w - 1)); a = A.satzFertig(A.eingabe(a, a.jetzt, { wdh: mach }), a.jetzt, Math.max(0, Math.min(4, w - mach)), t, gym).a; t += 160e3 + z() * 60e3; }
    for (let k = 0; k < 40; k++) a = A.pulsDazu(a, 105 + Math.round(z() * 45));
    b = { ...b, trainings: [...b.trainings, A.abschluss(a, 80, t)!] }; n++;
  }
  b.gym = 'stamm'; if (endeVor < 3) b.essen = [['Haferflocken mit Skyr', 520, 38], ['Hähnchen mit Reis', 710, 52], ['Banane', 110, 1]].map(([name, kcal, eiweiss], i) => ({ id: 'e' + i, zeit: tagesbeginn(JETZT) + (8 + i * 3) * 3600e3, name: name as string, kcal: kcal as number, eiweiss: eiweiss as number }));
  return b;
}
it('schreibt', () => { mkdirSync('/tmp/stand', { recursive: true }); for (const [n, b] of [['voll', stand(16, 1)], ['pause', stand(16, 22)], ['kurz', stand(1, 1)]] as const) { if (JSON.stringify(pruefe(JSON.parse(JSON.stringify(b)))) !== JSON.stringify(b) && n !== 'kurz') console.log(n, 'weicht nach dem Prüfen ab'); writeFileSync(`/tmp/stand/${n}.json`, JSON.stringify(b)); console.log(n, b.trainings.length, (JSON.stringify(b).length / 1000).toFixed(0) + ' KB'); } });
