import { useRouter } from 'expo-router';
import { useBestand, setze } from '../../../dienste/speicher';
import { beginneFrei } from '../../../dienste/training';
import { frage } from '../../../dienste/wahl';
import { einheit } from '../../../kern/bestand';
import { mz } from '../../../kern/format';
import { minuten, naechsteEinheit, naechsteTermine, programm, saetzeSumme } from '../../../kern/plan';
import { datum, tageZwischen, wochentag } from '../../../kern/zeit';
import { Info, Karte, Liste, Reihe, Segment, Seite, T, Tipp, Zeile, Dehn } from '../../../ui/basis';
import { Reihenbild } from '../../../ui/bausteine';
import { Aufteilung } from '../../../ui/profil';
import { F } from '../../../ui/stil';
import { useJetzt } from '../../../ui/zeitgeber';
import { UEBUNGEN } from '../../../daten/uebungen';

const wann = (t: number, jetzt: number) => { const n = tageZwischen(jetzt, t); return n <= 0 ? 'Heute' : n === 1 ? 'Morgen' : `${wochentag(t)}, ${datum(t)}`; };
export default function Plan() {
  const b = useBestand(), r = useRouter(), jetzt = useJetzt(), p = b.profil; if (!p) return null;
  const n = naechsteEinheit(b.trainings, p), anzahl = programm(p).length, termine = naechsteTermine(b.trainings, p.tage, jetzt, anzahl);
  return <Seite titel="Plan" rechts={[{ z: 'verlauf', name: 'Verlauf', onPress: () => r.push('/verlauf') }]}>
    <Reihe><T art="unter" f={F.text2}>Tage pro Woche</T><Info id={p.split ?? 'plan'} name="So ist der Plan gebaut" /></Reihe>
    <Segment name="Tage pro Woche" wert={p.tage} onWert={(tage) => setze((x) => ({ profil: { ...x.profil!, tage } }))} wahl={[{ w: 2, t: '2' }, { w: 3, t: '3' }, { w: 4, t: '4' }]} />
    <Aufteilung p={p} onWert={(split) => setze((x) => ({ profil: { ...x.profil!, split } }))} />
    {termine.map((t, k) => { const i = (n + k) % anzahl, e = einheit(b, i, jetzt, k === 0); return <Tipp key={i} testID={`einheit-${i}`} accessibilityLabel={`${wann(t, jetzt)}, ${e.name}`} onPress={() => r.push({ pathname: '/einheit/[i]', params: { i } })}><Karte style={{ gap: 12 }}>
      <Reihe><T art="unter" f={k === 0 ? F.akzent : F.text2} fett={k === 0}>{wann(t, jetzt)}</T><Dehn /><T art="unter" f={F.text2}>{minuten(saetzeSumme(e.zeilen))} Min.</T></Reihe><T art="titel2">{e.name}</T><Reihenbild zeilen={e.zeilen} g={56} /></Karte></Tipp>; })}
    <Liste><Zeile testID="alle-uebungen" z="suche" titel="Alle Übungen" wert={String(UEBUNGEN.length)} onPress={() => r.push('/uebungen')} />
      {!b.aktiv && <Zeile z="plus" titel="Freies Training" unter="Ohne Plan, Übung für Übung" onPress={() => { frage((id) => { beginneFrei(id); r.push('/training'); }); r.push({ pathname: '/auswahl', params: { titel: 'Erste Übung' } }); }} />}</Liste>
    <T art="fuss" f={F.text2} style={{ paddingHorizontal: 16 }}>{mz(anzahl, 'Einheit läuft', 'Einheiten laufen')} reihum. Verpasst du einen Tag, verschiebt sich alles einfach.</T>
  </Seite>;
}
