import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import { TECHNIK, studieZu } from '../../daten/technik';
import { GERAETNAME, MUSKELNAME, gibtEs, uebung } from '../../daten/uebungen';
import { useBestand } from '../../dienste/speicher';
import { gymVon } from '../../kern/bestand';
import { verlauf } from '../../kern/gewicht';
import { kg } from '../../kern/format';
import { kraftkurve } from '../../kern/statistik';
import { datum } from '../../kern/zeit';
import { satzText } from '../../dienste/training';
import { Icon, Info, Karte, Leer, Liste, Reihe, T, Unterseite, Zeile } from '../../ui/basis';
import { gewichtText } from '../../ui/bausteine';
import { Clip } from '../../ui/clip';
import { Koerper } from '../../ui/koerper';
import { F } from '../../ui/stil';

export default function UebungSeite() {
  const { id = '' } = useLocalSearchParams<{ id: string }>(), b = useBestand(), r = useRouter();
  if (!gibtEs(id)) return <Unterseite titel="Übung"><Leer z="suche" titel="Nicht gefunden" text="Diese Übung gibt es nicht." /></Unterseite>;
  const u = uebung(id), t = TECHNIK[u.muster], s = studieZu(u), farben = { ...Object.fromEntries(u.helfer.map((m) => [m, '#8F780B'])), ...Object.fromEntries(u.haupt.map((m) => [m, F.akzent])) }, w = gewichtText(id, b.trainings, gymVon(b), b.profil!, Date.now()), v = verlauf(b.trainings, id).slice(-5).reverse(), k = kraftkurve(b.trainings, id);
  return <Unterseite titel="">
    <Karte rand={0}><Clip id={id} hoehe={330} /></Karte>
    <View style={{ gap: 4, paddingHorizontal: 4 }}><T art="titel1">{u.name}</T><T art="unter" f={F.text2}>{GERAETNAME[u.geraet]} · {u.wdh[0]} bis {u.wdh[1]} {u.zeit ? 'Sekunden' : 'Wiederholungen'}</T></View>
    <Liste titel="So geht es">{t.schritte.map((x, i) => <Reihe key={i} luft={14} style={{ padding: 16, alignItems: 'flex-start' }}><T art="kopf" f={F.akzent} zahlen>{i + 1}</T><T style={{ flex: 1 }}>{x}</T></Reihe>)}<Reihe luft={12} style={{ padding: 16, alignItems: 'flex-start' }}><Icon z="info" g={20} f={F.text2} /><T f={F.text2} style={{ flex: 1 }}>{t.fehler}</T></Reihe></Liste>
    <Karte><Reihe luft={18}><Koerper ansicht="v" farben={farben} hoehe={170} /><Koerper ansicht="h" farben={farben} hoehe={170} /><View style={{ flex: 1, gap: 12 }}><Legende f={F.akzent} t="Hauptarbeit" n={u.haupt.map((m) => MUSKELNAME[m]).join(', ')} />{u.helfer.length > 0 && <Legende f="#8F780B" t="Hilft mit" n={u.helfer.map((m) => MUSKELNAME[m]).join(', ')} />}</View></Reihe></Karte>
    <Liste>{u.schritt > 0 ? <Zeile titel="Dein nächstes Gewicht" wert={w.text} rechts={<Info id={`gewicht:${id}`} name="Warum dieses Gewicht?" />} /> : null}{k.length > 0 ? <Zeile titel="Geschätzte Maximalkraft" wert={`${kg(Math.round(Math.max(...k.map((p) => p.wert))))} kg`} onPress={() => r.push({ pathname: '/statistik/[art]', params: { art: 'kraft', id } })} /> : null}<Zeile titel="Was sagt die Forschung?" unter={s.quelle} onPress={() => r.push({ pathname: '/info/[id]', params: { id: `studie:${id}` } })} /></Liste>
    {v.length > 0 && <Liste titel="Zuletzt">{v.map((x) => <Zeile key={x.t.id} titel={datum(x.t.beginn)} unter={x.e.saetze.map((y) => satzText(id, y)).join(', ')} />)}</Liste>}
  </Unterseite>;
}
const Legende = ({ f, t, n }: { f: string; t: string; n: string }) => <View><Reihe luft={6}><View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: f }} /><T art="fuss" f={F.text2}>{t}</T></Reihe><T art="unter" fett>{n}</T></View>;
