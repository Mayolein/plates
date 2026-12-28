import { useLocalSearchParams, useRouter } from 'expo-router';
import { uebung } from '../daten/uebungen';
import { useBestand } from '../dienste/speicher';
import * as tr from '../dienste/training';
import { frage } from '../dienste/wahl';
import { gymVon } from '../kern/bestand';
import { alternativen } from '../kern/plan';
import { Blatt, Knopf, Liste, T, Zeile } from '../ui/basis';
import { Kachel, artText } from '../ui/bausteine';
import { F } from '../ui/stil';
export default function Tausch() {
  const i = Number(useLocalSearchParams<{ i: string }>().i), b = useBestand(), r = useRouter(), a = b.aktiv, z = a?.zeilen[i]; if (!a || !z) return <Blatt rollt titel="Tauschen"><T>Gerade läuft kein Training.</T></Blatt>;
  const da = new Set(a.zeilen.map((x) => x.uebung)), l = alternativen(z.uebung, b.gyms.find((g) => g.id === a.gym) ?? gymVon(b), z.rolle).filter((u) => !da.has(u.id)).slice(0, 8);
  return <Blatt rollt titel="Übung tauschen"><T art="unter" f={F.text2} mitte>Gleiche Muskeln wie {uebung(z.uebung).name}</T>{l.length > 0 && <Liste>{l.map((u) => <Zeile key={u.id} testID={`t-${u.id}`} links={<Kachel id={u.id} g={50} />} titel={u.name} unter={artText(u.id)} pfeil={false} onPress={() => { tr.tausche(i, u.id); r.back(); }} />)}</Liste>}
    <Knopf art="grau" z="suche" titel="Alle Übungen" onPress={() => { frage((id) => tr.tausche(i, id)); r.back(); r.push({ pathname: '/auswahl', params: { titel: 'Übung tauschen', ohne: [...da].join(',') } }); }} /></Blatt>;
}
