import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { uebung } from '../daten/uebungen';
import { levelStand, setze, useBestand } from '../dienste/speicher';
import { waehleText } from '../dienste/teilen';
import { frage } from '../dienste/wahl';
import { koerperKg } from '../kern/bestand';
import { mz, tonnen } from '../kern/format';
import { VON_LIFTOFF, finde, lies, ohneDoppelte, wandle, type Datei, type Einheit, type Ziel } from '../kern/liftoff';
import { volumen } from '../kern/statistik';
import { datum } from '../kern/zeit';
import { Icon, Karte, Knopf, Liste, Reihe, Segment, T, Unterseite, Zeile } from '../ui/basis';
import { Kachel, Zahl } from '../ui/bausteine';
import { frageJa, sage } from '../ui/frage';
import { F } from '../ui/stil';

export default function Liftoff() {
  const b = useBestand(), r = useRouter(), [d, setD] = useState<Datei | null>(null), [ziele, setZ] = useState<Record<string, Ziel | null>>({}), [einheit, setE] = useState<Einheit>('lb'), [alle, setAlle] = useState(false);
  const da = b.trainings.filter((t) => t.id.startsWith(VON_LIFTOFF)).length, sport = b.laeufe.filter((l) => l.id.startsWith(VON_LIFTOFF)).length;
  const e = useMemo(() => {
    if (!d) return null; const x = wandle(d, ziele, { einheit, gym: b.gyms[0].id, koerper: koerperKg(b) }), ids = new Set(b.trainings.map((t) => t.id)), trainings = x.trainings.filter((t) => !ids.has(t.id));
    return { ...x, trainings, laeufe: ohneDoppelte(x.laeufe, b.laeufe), schon: x.trainings.length - trainings.length };
  }, [d, ziele, einheit, b]);
  const waehle = async () => {
    const t = await waehleText('csv').catch(() => null); if (t === null) return; const n = lies(t, Date.now());
    if (!n) { sage('Das ist kein Export aus Liftoff', 'Die Datei braucht Spalten wie Date, Exercise Name, Weight und Reps.'); return; }
    setZ(Object.fromEntries(n.namen.map((x) => [x.name, finde(x.name)]))); setD(n);
  };
  const fertig = () => {
    const x = e!; setze((y) => ({ trainings: [...y.trainings, ...x.trainings].sort((p, q) => p.beginn - q.beginn), laeufe: [...y.laeufe, ...x.laeufe].sort((p, q) => p.beginn - q.beginn) }));
    setD(null); sage('Importiert', `${mz(x.trainings.length, 'Training', 'Trainings')} und ${mz(x.laeufe.length, 'Ausdauereinheit', 'Ausdauereinheiten')} sind dabei. Du bist jetzt auf Level ${levelStand().level}.`);
  };
  if (!d || !e) return <Unterseite titel="Aus Liftoff importieren" fuss={<Knopf testID="datei" titel="Datei auswählen" onPress={() => void waehle()} />}>
    <Karte style={{ gap: 10 }}><T art="kopf">Nimm deinen Verlauf mit</T><T f={F.text2}>Exportiere deine Daten in Liftoff als CSV und wähl die Datei hier aus. Vor dem Import siehst du, was übernommen wird.</T></Karte>
    {da + sport > 0 && <Liste><Zeile z="haken" zf={F.akzent} titel="Schon importiert" unter={`${mz(da, 'Training', 'Trainings')}, ${sport} Mal Ausdauer`} /><Zeile testID="lo-weg" z="muell" zf={F.rot} rot titel="Import entfernen" pfeil={false} onPress={() => frageJa('Import entfernen?', 'Alle Trainings und Ausdauereinheiten aus Liftoff werden gelöscht. Deine eigenen bleiben.', 'Entfernen', () => setze((x) => ({ trainings: x.trainings.filter((t) => !t.id.startsWith(VON_LIFTOFF)), laeufe: x.laeufe.filter((l) => !l.id.startsWith(VON_LIFTOFF)) })))} /></Liste>}
  </Unterseite>;

  const offen = d.namen.filter((x) => !ziele[x.name]), nah = d.namen.filter((x) => ziele[x.name]?.fremd), klar = d.namen.filter((x) => ziele[x.name] && !ziele[x.name]!.fremd), n = e.trainings.length, von = d.einheiten[0].beginn, bis = d.einheiten.at(-1)!.beginn;
  const zeile = ({ name, saetze }: { name: string; saetze: number }) => { const z = ziele[name]; return <Zeile key={name} testID={`lo-${name}`} links={z ? <Kachel id={z.id} g={46} /> : <View style={{ width: 46, alignItems: 'center' }}><Icon z="suche" f={F.akzent} /></View>} titel={name} unter={z ? uebung(z.id).name : mz(saetze, 'Satz', 'Sätze')} onPress={() => { frage((id) => setZ((x) => ({ ...x, [name]: { id, fremd: false } }))); r.push({ pathname: '/auswahl', params: { titel: name } }); }} />; };
  return <Unterseite titel="Aus Liftoff importieren" fuss={<Knopf testID="lo-los" titel={n ? `${mz(n, 'Training', 'Trainings')} importieren` : e.laeufe.length ? 'Ausdauer importieren' : 'Alles schon importiert'} aus={!n && !e.laeufe.length} onPress={fertig} />}>
    <Karte style={{ gap: 16 }}><T art="unter" f={F.text2}>{datum(von)} bis {datum(bis)}</T><Reihe><Zahl wert={String(n)} name={n === 1 ? 'Training' : 'Trainings'} /><Zahl wert={tonnen(e.trainings.reduce((a, t) => a + volumen(t), 0))} name="bewegt" /><Zahl wert={String(e.laeufe.length)} name="Mal Ausdauer" /></Reihe>
      {e.schon > 0 && <T art="unter" f={F.text2}>{mz(e.schon, 'Training ist', 'Trainings sind')} schon in der App und {e.schon === 1 ? 'wird' : 'werden'} übersprungen.</T>}
      {n > 0 && e.geschaetzt > 0 && <T art="unter" f={F.text2}>{mz(e.geschaetzt, 'Training war', 'Trainings waren')} in Liftoff unmöglich kurz, wohl nachgetragen. Dort schätzt die App die Dauer.</T>}
      {d.kaputt > 0 && <T art="unter" f={F.text2}>{mz(d.kaputt, 'Zeile war', 'Zeilen waren')} nicht lesbar.</T>}</Karte>
    <View style={{ gap: 8 }}><T art="titel3" style={{ paddingHorizontal: 4 }}>Gewichte in der Datei</T><Segment name="Gewichte in der Datei" wert={einheit} onWert={setE} wahl={[{ w: 'lb', t: 'Pfund' }, { w: 'kg', t: 'Kilo' }]} /><T art="fuss" f={F.text2} style={{ paddingHorizontal: 16 }}>Liftoff exportiert in Pfund, auch wenn du in Kilo trainierst.</T></View>
    {offen.length > 0 && <Liste titel="Bitte zuordnen" fuss="Ohne Zuordnung werden diese Übungen weggelassen.">{offen.map(zeile)}</Liste>}
    {nah.length > 0 && <Liste titel="Nur ähnlich" fuss="Diese Übungen gibt es hier nicht genau so, oder die Gewichte sind je nach Gerät sehr verschieden. Sie zählen für Muskeln und Level, aber nicht für Gewichtsvorschläge und Bestwerte. Tipp darauf, um eine andere zu wählen.">{nah.map(zeile)}</Liste>}
    {klar.length > 0 && <Liste titel="Zugeordnet">{alle ? klar.map(zeile) : <Zeile testID="lo-alle" z="haken" zf={F.akzent} titel={`${klar.length} Übungen erkannt`} unter="Ansehen und ändern" onPress={() => setAlle(true)} />}</Liste>}
  </Unterseite>;
}
