import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { View } from 'react-native';
import { MUSKELN, uebung } from '../../daten/uebungen';
import { teile } from '../../dienste/teilen';
import { levelStand, setze, useBestand } from '../../dienste/speicher';
import { satzText } from '../../dienste/training';
import { trainingKcal } from '../../kern/energie';
import { kg, mz, zahl } from '../../kern/format';
import { fortschritt, stand, summe } from '../../kern/level';
import { neueRekorde, satzZahl, volumen } from '../../kern/statistik';
import { datum, wochentag } from '../../kern/zeit';
import { Dehn, Icon, Karte, Knopf, Leer, Liste, Reihe, Unterseite, Zeile } from '../../ui/basis';
import { Buehne, LevelKarte } from '../../ui/abschluss';
import { Auftritt, Plopp, ruhig } from '../../ui/bewegung';
import { Kachel, Zahl } from '../../ui/bausteine';
import { frageJa, sage } from '../../ui/frage';
import { Koerper } from '../../ui/koerper';
import { TeilBild } from '../../ui/teilbild';
import { F } from '../../ui/stil';

export default function Fertig() {
  const { id, neu } = useLocalSearchParams<{ id: string; neu?: string }>(), b = useBestand(), r = useRouter(), bild = useRef<ComponentRef<typeof View>>(null), [teilt, setTeilt] = useState(false), still = ruhig(), [laeuft, setLaeuft] = useState(!!neu && !still), i = b.trainings.findIndex((t) => t.id === id), t = b.trainings[i], f = levelStand(b);
  const d = useMemo(() => { if (!t) return null; const vor = b.trainings.slice(0, i), vorher = fortschritt(vor, b.profil!.tage).total, x = f.jeTraining.get(t.id)!, zu = x.kg + summe(x.boni); return { rek: neueRekorde(vor, t), a: stand(vorher), e: stand(vorher + zu), x, zu }; }, [t, i, b.trainings, f]);
  if (!t || !d) return <Unterseite titel="Training"><Leer z="verlauf" titel="Nicht gefunden" text="Dieses Training wurde gelöscht." /></Unterseite>;
  const farben = Object.fromEntries(MUSKELN.map((m) => { const h = t.eintraege.some((e) => uebung(e.uebung).haupt.includes(m)), n = t.eintraege.some((e) => uebung(e.uebung).helfer.includes(m)); return [m, h ? F.akzent : n ? '#8F780B' : undefined]; })), auf = d.e.level > d.a.level, dauer = Math.max(1, Math.round((t.ende - t.beginn) / 60000)), kcal = Math.max(t.kcal !== undefined ? 0 : 10, trainingKcal(t)), zurueck = () => (neu ? r.dismissTo('/') : r.back());
  const los = async () => { setTeilt(true); try { await teile(bild); } catch { sage('Teilen hat nicht geklappt', 'Versuch es bitte noch einmal.'); } finally { setTeilt(false); } };
  const teil = (k: ReactNode, i: number) => <Auftritt warte={laeuft} nach={i * 110} von={36}>{k}</Auftritt>;
  return <View style={{ flex: 1 }} onTouchStart={() => { if (laeuft) setLaeuft(false); }}><Unterseite titel={neu ? '' : t.name} rechts={[{ z: 'teilen', name: 'Teilen', onPress: () => void los() }]} fuss={neu ? <Reihe><Knopf art="grau" z="teilen" titel="Teilen" aus={teilt} onPress={() => void los()} /><Knopf testID="zurueck" titel="Fertig" style={{ flex: 1 }} onPress={zurueck} /></Reihe> : undefined}>
    <Buehne t={t} titel={neu ? t.name : `${wochentag(t.beginn)}, ${datum(t.beginn)}`} gesamt={d.x.kg} laeuft={laeuft} fertig={() => setLaeuft(false)} lob={neu ? 'bewegt. Stark gemacht.' : 'bewegt'} />
    {teil(<LevelKarte vor={d.a} nach={d.e} zu={d.zu} boni={d.x.boni} neu={!!neu} />, 1)}
    {d.rek.length > 0 && teil(<Liste titel={d.rek.length === 1 ? 'Neuer Bestwert' : 'Neue Bestwerte'}>{d.rek.map((x, i) => <Zeile key={x.uebung} links={<Plopp nach={neu ? 250 + i * 160 : 0} style={{ width: 28, alignItems: 'center' }}><Icon z="pokal" f={F.akzent} g={22} /></Plopp>} titel={uebung(x.uebung).name} wert={`${kg(x.kg)} kg × ${x.wdh}`} />)}</Liste>, 2)}
    {teil(<Karte style={{ gap: 18 }}><Reihe><Zahl wert={dauer} name="Minuten" /><Zahl wert={satzZahl(t)} name="Sätze" /><Zahl wert={kcal} form={(n) => `${t.kcal !== undefined ? '' : '~'}${zahl(t.kcal !== undefined ? n : Math.round(n / 10) * 10)}`} name={t.kcal !== undefined ? 'kcal gemessen' : 'kcal'} /></Reihe>{t.puls && <Reihe><Zahl wert={t.puls.mittel} name="Puls im Schnitt" /><Zahl wert={t.puls.max} name="Puls maximal" /><Dehn /></Reihe>}<View style={{ flexDirection: 'row', justifyContent: 'space-evenly' }}><Koerper lebt ansicht="v" farben={farben} hoehe={230} /><Koerper lebt ansicht="h" farben={farben} hoehe={230} /></View></Karte>, 3)}
    {teil(<Liste titel={mz(t.eintraege.length, 'Übung', 'Übungen')}>{t.eintraege.map((e) => <Zeile key={e.uebung + (e.fremd ?? '')} links={<Kachel id={e.uebung} g={50} />} titel={e.fremd ?? uebung(e.uebung).name} unter={e.saetze.map((s) => (e.fremd && s.kg ? `${kg(s.kg)} kg × ${s.wdh}` : satzText(e.uebung, s))).join(', ')} pfeil={false} onPress={() => r.push({ pathname: '/uebung/[id]', params: { id: e.uebung } })} />)}</Liste>, 4)}
    {!neu && <Knopf art="rot" z="muell" titel="Training löschen" onPress={() => frageJa('Training löschen?', 'Level und Bestwerte werden ohne dieses Training neu berechnet.', 'Löschen', () => { r.back(); setze((x) => ({ trainings: x.trainings.filter((y) => y.id !== t.id) })); })} />}
    <View pointerEvents="none" style={{ position: 'absolute', left: -5000, top: 0 }} aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden><TeilBild ref={bild} t={t} kg={volumen(t)} rek={d.rek[0]} hantel={d.e.hantel} level={d.e.level} farben={farben} /></View>
  </Unterseite></View>;
}
