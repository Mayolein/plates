import { useRouter } from 'expo-router';
import { useBestand } from '../dienste/speicher';
import { mz, tonnen } from '../kern/format';
import { satzZahl, volumen } from '../kern/statistik';
import { datum, wochentag } from '../kern/zeit';
import { Leer, Liste, Unterseite, Zeile } from '../ui/basis';
const MO = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
export default function Verlauf() {
  const b = useBestand(), r = useRouter(), je = new Map<string, typeof b.trainings>(); for (const t of [...b.trainings].reverse()) { const d = new Date(t.beginn), k = `${MO[d.getMonth()]} ${d.getFullYear()}`; je.set(k, [...(je.get(k) ?? []), t]); }
  return <Unterseite titel="Verlauf">{je.size ? [...je].map(([k, l]) => <Liste key={k} titel={k}>{l.map((t) => <Zeile key={t.id} titel={t.name} unter={`${wochentag(t.beginn).slice(0, 2)}, ${datum(t.beginn)} · ${mz(satzZahl(t), 'Satz', 'Sätze')}`} wert={tonnen(volumen(t))} onPress={() => r.push({ pathname: '/fertig/[id]', params: { id: t.id } })} />)}</Liste>) : <Leer z="verlauf" titel="Noch kein Training" text="Deine fertigen Trainings stehen hier." />}</Unterseite>;
}
