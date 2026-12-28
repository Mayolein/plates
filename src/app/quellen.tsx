import * as Linking from 'expo-linking';
import { LEITLINIE, TECHNIK } from '../daten/technik';
import { Liste, T, Unterseite, Zeile } from '../ui/basis';
import { F } from '../ui/stil';
const auf = (u: string) => () => void Linking.openURL(u);
export default function Quellen() {
  const s = [LEITLINIE, ...Object.values(TECHNIK).flatMap((t) => (t.studie ? [t.studie] : []))];
  return <Unterseite titel="Quellen"><Liste titel="Studien">{s.map((x) => <Zeile key={x.url} titel={x.quelle} onPress={auf(x.url)} />)}</Liste>
    <Liste titel="Animationen" fuss="Beide Quellen sind gemeinfrei (CC0). Figur, Licht und Farben sind für diese App angepasst, fünf Bewegungen sind eigene."><Zeile titel="free-exercise-3d" unter="Bewegungen" onPress={auf('https://github.com/webmatehq/free-exercise-3d')} /><Zeile titel="MakeHuman" unter="Körpermodell" onPress={auf('http://www.makehumancommunity.org')} /></Liste>
    <T art="fuss" f={F.text2} style={{ paddingHorizontal: 16 }}>Technikhinweise sind allgemeine Trainingspraxis. Die App ersetzt keine ärztliche Beratung.</T></Unterseite>;
}
