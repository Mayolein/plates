import { useRouter } from 'expo-router';
import { useBestand } from '../dienste/speicher';
import { mz } from '../kern/format';
import { Knopf, Liste, Unterseite, Zeile } from '../ui/basis';
export default function Gyms() { const b = useBestand(), r = useRouter(); return <Unterseite titel="Gyms"><Liste>{b.gyms.map((g) => <Zeile key={g.id} titel={g.name} unter={mz(b.trainings.filter((t) => t.gym === g.id).length, 'Training', 'Trainings')} onPress={() => r.push({ pathname: '/gym/[id]', params: { id: g.id } })} />)}</Liste><Knopf art="grau" z="plus" titel="Neues Gym" onPress={() => r.push({ pathname: '/gym/[id]', params: { id: 'neu' } })} /></Unterseite>; }
