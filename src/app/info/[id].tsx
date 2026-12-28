import { useLocalSearchParams } from 'expo-router';
import * as Linking from 'expo-linking';
import { INFOS } from '../../daten/infos';
import { studieZu } from '../../daten/technik';
import { gibtEs, uebung } from '../../daten/uebungen';
import { vorschlag } from '../../kern/gewicht';
import { gymVon } from '../../kern/bestand';
import { useBestand } from '../../dienste/speicher';
import { Blatt, Knopf, T } from '../../ui/basis';
import { F } from '../../ui/stil';

export default function InfoBlatt() {
  const { id = '' } = useLocalSearchParams<{ id: string }>(), b = useBestand();
  const [art, rest] = id.split(':'), i = INFOS[art];
  if (art === 'gewicht' && gibtEs(rest) && b.profil) {
    const g = b.gyms.find((x) => x.id === b.aktiv?.gym) ?? gymVon(b), v = vorschlag(rest, b.trainings, g, b.profil, Date.now()), u = uebung(rest);
    return <Blatt titel="Warum dieses Gewicht?"><T>{v.grund}</T><T f={F.text2}>{`Ziel sind ${v.wdh[0]} bis ${v.wdh[1]} ${u.zeit ? 'Sekunden' : 'Wiederholungen'} pro Satz.`}</T></Blatt>;
  }
  if (art === 'studie' && gibtEs(rest)) { const s = studieZu(uebung(rest)); return <Blatt titel="Was sagt die Forschung?"><T>{s.text}</T><T art="unter" f={F.text2}>{s.grenze}</T><Knopf art="grau" z="link" titel={s.quelle} onPress={() => void Linking.openURL(s.url)} /></Blatt>; }
  if (!i) return <Blatt titel="Info"><T>Dazu gibt es keine Erklärung.</T></Blatt>;
  return <Blatt titel={i.titel}>{i.text.map((t, k) => <T key={k} f={k ? F.text2 : F.text}>{t}</T>)}{i.studie && <Knopf art="grau" z="link" titel={i.studie.quelle} onPress={() => void Linking.openURL(i.studie!.url)} />}</Blatt>;
}
