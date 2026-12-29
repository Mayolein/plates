import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { View } from 'react-native';
import { MUSKELN, uebung } from '../../daten/uebungen';
import { teile } from '../../dienste/teilen';
import { levelStand, setze, useBestand } from '../../dienste/speicher';
import { satzText } from '../../dienste/training';
import { kcalText } from '../../kern/energie';
import { kg, mz, tonnen, zahl } from '../../kern/format';
import { fortschritt, stand, summe } from '../../kern/level';
import { neueRekorde, satzZahl, volumen } from '../../kern/statistik';
import { datum, wochentag } from '../../kern/zeit';
import { Balken, Dehn, Icon, Karte, Knopf, Leer, Liste, Reihe, T, Unterseite, Zeile } from '../../ui/basis';
import { Kachel, Zahl } from '../../ui/bausteine';
import { frageJa, sage } from '../../ui/frage';
import { Hantel } from '../../ui/hantel';
import { Koerper } from '../../ui/koerper';
import { TeilBild } from '../../ui/teilbild';
import { F } from '../../ui/stil';

export default function Fertig() {
  const { id, neu } = useLocalSearchParams<{ id: string; neu?: string }>(), b = useBestand(), r = useRouter(), bild = useRef<ComponentRef<typeof View>>(null), [teilt, setTeilt] = useState(false), i = b.trainings.findIndex((t) => t.id === id), t = b.trainings[i], f = levelStand(b);
  const d = useMemo(() => { if (!t) return null; const vor = b.trainings.slice(0, i), vorher = fortschritt(vor, b.profil!.tage).total, x = f.jeTraining.get(t.id)!, zu = x.kg + summe(x.boni); return { rek: neueRekorde(vor, t), a: stand(vorher), e: stand(vorher + zu), x, zu }; }, [t, i, b.trainings, f]);
  if (!t || !d) return <Unterseite titel="Training"><Leer z="verlauf" titel="Nicht gefunden" text="Dieses Training wurde gelöscht." /></Unterseite>;
  const farben = Object.fromEntries(MUSKELN.map((m) => { const h = t.eintraege.some((e) => uebung(e.uebung).haupt.includes(m)), n = t.eintraege.some((e) => uebung(e.uebung).helfer.includes(m)); return [m, h ? F.akzent : n ? '#8F780B' : undefined]; })), auf = d.e.level > d.a.level, dauer = Math.max(1, Math.round((t.ende - t.beginn) / 60000)), zurueck = () => (neu ? r.dismissTo('/') : r.back());
  const los = async () => { setTeilt(true); try { await teile(bild); } catch { sage('Teilen hat nicht geklappt', 'Versuch es bitte noch einmal.'); } finally { setTeilt(false); } };
  return <Unterseite titel={neu ? '' : t.name} rechts={[{ z: 'teilen', name: 'Teilen', onPress: () => void los() }]} fuss={neu ? <Reihe><Knopf art="grau" z="teilen" titel="Teilen" aus={teilt} onPress={() => void los()} /><Knopf testID="zurueck" titel="Fertig" style={{ flex: 1 }} onPress={zurueck} /></Reihe> : undefined}>
    <View style={{ gap: 4, paddingHorizontal: 4 }}><T art="unter" f={F.text2}>{neu ? t.name : `${wochentag(t.beginn)}, ${datum(t.beginn)}`}</T><T art="gross" rund zahlen>{zahl(d.x.kg)} kg</T><T f={F.text2}>bewegt{neu ? '. Stark gemacht.' : ''}</T></View>
    <Karte style={{ gap: 14 }}><Reihe><T art="kopf">{auf ? `Neues Level: ${d.e.level}` : `Level ${d.e.level}`}</T><Dehn /><T art="unter" f={F.text2} zahlen>+{tonnen(d.zu)}</T></Reihe><Hantel kg={d.e.hantel} hoehe={92} /><View style={{ height: 8 }}><Balken h={8} anteil={d.e.anteil} name="Level" />{!auf && <View style={{ position: 'absolute', left: 0, width: `${d.a.anteil * 100}%`, height: 8, borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.38)' }} />}</View><T art="unter" f={F.text2}>Noch {tonnen(d.e.rest)} bis Level {d.e.level + 1}</T>
      {d.x.boni.map((x) => <Reihe key={x.name}><Icon z="haken" g={16} f={F.akzent} dick="semibold" /><T art="unter" style={{ flex: 1 }}>{x.name}</T><T art="unter" f={F.text2} zahlen>+{kg(x.kg / 1000)} t extra</T></Reihe>)}</Karte>
    {d.rek.length > 0 && <Liste titel={d.rek.length === 1 ? 'Neuer Bestwert' : 'Neue Bestwerte'}>{d.rek.map((x) => <Zeile key={x.uebung} z="pokal" zf={F.akzent} titel={uebung(x.uebung).name} wert={`${kg(x.kg)} kg × ${x.wdh}`} />)}</Liste>}
    <Karte style={{ gap: 18 }}><Reihe><Zahl wert={String(dauer)} name="Minuten" /><Zahl wert={String(satzZahl(t))} name="Sätze" /><Zahl wert={kcalText(t, t.koerper).replace(' kcal', '')} name={t.kcal !== undefined ? 'kcal gemessen' : 'kcal'} /></Reihe>{t.puls && <Reihe><Zahl wert={String(t.puls.mittel)} name="Puls im Schnitt" /><Zahl wert={String(t.puls.max)} name="Puls maximal" /><Dehn /></Reihe>}<View style={{ flexDirection: 'row', justifyContent: 'space-evenly' }}><Koerper ansicht="v" farben={farben} hoehe={230} /><Koerper ansicht="h" farben={farben} hoehe={230} /></View></Karte>
    <Liste titel={mz(t.eintraege.length, 'Übung', 'Übungen')}>{t.eintraege.map((e) => <Zeile key={e.uebung + (e.fremd ?? '')} links={<Kachel id={e.uebung} g={50} />} titel={e.fremd ?? uebung(e.uebung).name} unter={e.saetze.map((s) => (e.fremd && s.kg ? `${kg(s.kg)} kg × ${s.wdh}` : satzText(e.uebung, s))).join(', ')} pfeil={false} onPress={() => r.push({ pathname: '/uebung/[id]', params: { id: e.uebung } })} />)}</Liste>
    {!neu && <Knopf art="rot" z="muell" titel="Training löschen" onPress={() => frageJa('Training löschen?', 'Level und Bestwerte werden ohne dieses Training neu berechnet.', 'Löschen', () => { r.back(); setze((x) => ({ trainings: x.trainings.filter((y) => y.id !== t.id) })); })} />}
    <View pointerEvents="none" style={{ position: 'absolute', left: -5000, top: 0 }} aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden><TeilBild ref={bild} t={t} kg={volumen(t)} rek={d.rek[0]} hantel={d.e.hantel} level={d.e.level} farben={farben} /></View>
  </Unterseite>;
}
