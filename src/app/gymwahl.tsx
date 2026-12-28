import { useRouter } from 'expo-router';
import { setze, useBestand } from '../dienste/speicher';
import { mz } from '../kern/format';
import { fuerGym, PROGRAMME, naechsteEinheit } from '../kern/plan';
import { Blatt, Knopf, Liste, T, Zeile, tick } from '../ui/basis';
import { F } from '../ui/stil';
export default function Gymwahl() {
  const b = useBestand(), r = useRouter(), p = b.profil!, z = PROGRAMME[p.tage][naechsteEinheit(b.trainings, p.tage)].zeilen;
  return <Blatt titel="Wo trainierst du?"><Liste>{b.gyms.map((g) => { const n = fuerGym(z, g).filter((x) => x.statt).length; return <Zeile key={g.id} testID={`gym-${g.id}`} titel={g.name} unter={n ? mz(n, 'Übung wird getauscht', 'Übungen werden getauscht') : 'Alles da'} haken={g.id === b.gym} onPress={() => { tick(); setze(() => ({ gym: g.id })); r.back(); }} />; })}</Liste>
    <Knopf art="grau" z="plus" titel="Neues Gym" onPress={() => { r.back(); r.push({ pathname: '/gym/[id]', params: { id: 'neu' } }); }} /><T art="fuss" f={F.text2} mitte>Die App merkt sich deine Gewichte an Maschinen für jedes Gym einzeln.</T></Blatt>;
}
