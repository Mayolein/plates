import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { beginne } from '../../../dienste/training';
import { levelStand, useBestand } from '../../../dienste/speicher';
import { einheit, gymVon } from '../../../kern/bestand';
import { kg, mz, tonnen } from '../../../kern/format';
import { pause } from '../../../kern/gewicht';
import { bisLevel } from '../../../kern/level';
import { minuten, naechsteEinheit, saetzeSumme } from '../../../kern/plan';
import { streak } from '../../../kern/statistik';
import { plusTage, tagKey, wochenbeginn } from '../../../kern/zeit';
import { Balken, Dehn, Icon, Info, Karte, Knopf, Reihe, Seite, T, Tipp } from '../../../ui/basis';
import { Marke, Reihenbild, sportZeichen } from '../../../ui/bausteine';
import { Plopp } from '../../../ui/bewegung';
import { HantelBau, Punktscheibe } from '../../../ui/hantel';
import { F } from '../../../ui/stil';
import { useJetzt } from '../../../ui/zeitgeber';

export default function Heute() {
  const b = useBestand(), r = useRouter(), jetzt = useJetzt(), p = b.profil; if (!p) return null;
  const i = naechsteEinheit(b.trainings, p), e = einheit(b, i, jetzt), gym = gymVon(b), saetze = saetzeSumme(e.zeilen), f = levelStand(b), st = streak(b.trainings, p.tage, jetzt), pa = pause(b.trainings.map((t) => t.beginn), jetzt);
  const mo = wochenbeginn(jetzt), tage = new Set(b.trainings.filter((t) => t.beginn >= mo).map((t) => tagKey(t.beginn))), noch = bisLevel(f.rest, b.trainings, f, 5000), heuteWar = tage.has(tagKey(jetzt)), sport = new Map(b.laeufe.filter((l) => l.beginn >= mo && l.beginn <= jetzt).map((l) => [tagKey(l.beginn), l.art]));
  return <Seite titel="Heute" rechts={[{ z: 'rad', name: 'Einstellungen', onPress: () => r.push('/einstellungen') }]}>
    {b.aktiv ? <Karte style={{ gap: 14 }}><View style={{ gap: 2 }}><T art="unter" f={F.akzent} fett>Läuft gerade</T><T art="titel1">{b.aktiv.name}</T></View><Knopf testID="weiter-training" z="play" titel="Weiter trainieren" onPress={() => r.push('/training')} /></Karte>
      : <Karte style={{ gap: 16 }}>
        <View style={{ gap: 4 }}><Reihe><T art="unter" f={F.text2}>{heuteWar ? 'Als Nächstes' : 'Dein nächstes Training'}</T><Dehn /><Tipp accessibilityLabel={`Gym: ${gym.name}. Ändern`} testID="gymwahl" hitSlop={12} onPress={() => r.push('/gymwahl')}><Marke z="ort" text={gym.name} style={{ maxWidth: 170 }} /></Tipp></Reihe><T art="titel1">{e.name}</T><T art="unter" f={F.text2}>{mz(e.zeilen.length, 'Übung', 'Übungen')} · {minuten(saetze)} Min.{e.nurHeute ? ' · für heute angepasst' : ''}</T></View>
        <Reihenbild zeilen={e.zeilen} g={62} />
        {pa && <Reihe luft={8} style={{ backgroundColor: F.feld, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 11 }}><T art="unter" style={{ flex: 1 }}>{pa.laeuft ? `${pa.tage} Tage Pause. ` : 'Nach der Pause: '}Du startest mit {Math.round(pa.faktor * 100)} %.</T><Info id="pause" /></Reihe>}
        <View style={{ gap: 4, marginBottom: -8 }}><Knopf testID="start-training" titel="Training starten" aus={!e.zeilen.length} onPress={() => { beginne(i); r.push('/training'); }} /><Reihe luft={0}><Knopf art="text" titel="Ansehen" style={{ flex: 1 }} onPress={() => r.push({ pathname: '/einheit/[i]', params: { i } })} /><Knopf art="text" titel="Anpassen" style={{ flex: 1 }} onPress={() => r.push({ pathname: '/anpassen/[i]', params: { i } })} /></Reihe></View>
      </Karte>}
    <Tipp accessibilityLabel={`Level ${f.level}, noch ${tonnen(f.rest)} bis Level ${f.level + 1}`} testID="level" onPress={() => r.push('/level')}><Karte style={{ gap: 12 }}>
      <Reihe><T art="titel3">Level {f.level}</T><Dehn /><T art="unter" f={F.text2} zahlen>{kg(f.hantel)} kg</T><Icon z="weiter" g={14} f={F.text3} dick="semibold" /></Reihe>
      <HantelBau kg={f.hantel} hoehe={84} nach={350} /><Balken anteil={f.anteil} name="Fortschritt bis zum nächsten Level" />
      <T art="unter" f={F.text2}>Noch {tonnen(f.rest)} bis Level {f.level + 1}, {b.trainings.length ? 'etwa ' : 'geschätzt '}{mz(noch, 'Training', 'Trainings')}</T></Karte></Tipp>
    <Karte style={{ gap: 16 }}><Reihe luft={8}><Icon z={st.gefroren ? 'frost' : 'flamme'} g={20} f={st.gefroren ? F.linie1 : st.wochen ? F.akzent : F.text3} /><T art="kopf">{st.wochen ? mz(st.wochen, 'Woche', 'Wochen') + ' in Folge' : 'Diese Woche'}</T><Info id="streak" /><Dehn /><T art="unter" f={F.text2} zahlen>{Math.min(st.dieseWoche, 99)} von {p.tage}</T></Reihe>
      <Reihe luft={0} style={{ justifyContent: 'space-between' }}>{['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((n, k) => { const t = tagKey(plusTage(mo, k)), an = tage.has(t), s = sport.get(t), h = t === tagKey(jetzt); return <View key={n} accessible accessibilityLabel={`${n}${an ? ', trainiert' : ''}${s ? `, ${s}` : ''}`} style={{ alignItems: 'center', gap: 6 }}><Plopp nach={150 + k * 45}>{s && !an ? <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: F.feld, alignItems: 'center', justifyContent: 'center' }}><Icon z={sportZeichen(s)} g={20} f={F.linie1} /></View> : <Punktscheibe an={an} g={34} />}</Plopp><T art="mini" f={h ? F.text : F.text2} fett={h}>{n}</T></View>; })}</Reihe><Knopf testID="sport-dazu" art="grau" z="plus" titel="Sport eintragen" onPress={() => r.push('/sport')} /></Karte>
  </Seite>;
}
