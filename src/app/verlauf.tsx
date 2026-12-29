import { useRouter } from 'expo-router';
import { useBestand } from '../dienste/speicher';
import { kcalText } from '../kern/energie';
import { mz, tonnen } from '../kern/format';
import { satzZahl, volumen } from '../kern/statistik';
import type { Lauf, Training } from '../kern/typen';
import { datumKurz, wochentag } from '../kern/zeit';
import { Leer, Liste, Unterseite, Zeile } from '../ui/basis';
import { SportZeile } from '../ui/bausteine';
const MO = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
export default function Verlauf() {
  const b = useBestand(), r = useRouter(), je = new Map<string, (Training | Lauf)[]>(), tag = (t: number) => `${wochentag(t).slice(0, 2)}, ${datumKurz(t)}`;
  for (const t of [...b.trainings, ...b.laeufe].sort((x, y) => y.beginn - x.beginn)) { const d = new Date(t.beginn), k = `${MO[d.getMonth()]} ${d.getFullYear()}`, l = je.get(k); if (l) l.push(t); else je.set(k, [t]); }
  return <Unterseite titel="Verlauf">{je.size ? [...je].map(([k, l]) => <Liste key={k} titel={k}>{l.map((t) => ('art' in t ? <SportZeile key={t.id} l={t} unter={tag(t.beginn)} /> : <Zeile key={t.id} titel={t.name} unter={`${tag(t.beginn)} · ${mz(satzZahl(t), 'Satz', 'Sätze')} · ${kcalText(t, t.koerper)}`} wert={tonnen(volumen(t))} onPress={() => r.push({ pathname: '/fertig/[id]', params: { id: t.id } })} />))}</Liste>) : <Leer z="verlauf" titel="Noch kein Training" text="Deine Trainings und dein Sport stehen hier." />}</Unterseite>;
}
