import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { uebung } from '../daten/uebungen';
import { useBestand } from '../dienste/speicher';
import * as tr from '../dienste/training';
import { frage } from '../dienste/wahl';
import { geschafft, istFertig } from '../kern/aktiv';
import { Blatt, Icon, Knopf, Reihe, T, Tipp } from '../ui/basis';
import { frageJa } from '../ui/frage';
import { Sortierbar } from '../ui/sortieren';
import { F, R } from '../ui/stil';

export default function Ablauf() {
  const b = useBestand(), a = b.aktiv, r = useRouter(); if (!a) return <Blatt rollt titel="Ablauf"><T f={F.text2}>Gerade läuft kein Training.</T></Blatt>;
  const ende = () => frageJa(geschafft(a) ? 'Training beenden?' : 'Training verwerfen?', geschafft(a) ? 'Offene Sätze fallen weg. Alles bisher Gemachte wird gespeichert.' : 'Du hast noch keinen Satz gespeichert.', geschafft(a) ? 'Beenden' : 'Verwerfen', () => { const id = tr.beende(); r.dismissTo('/'); if (id) r.push({ pathname: '/fertig/[id]', params: { id, neu: '1' } }); });
  return <Blatt rollt titel="Ablauf">
    {a.zeilen.length > 0 && <View style={{ backgroundColor: F.karte, borderRadius: R.karte, overflow: 'hidden' }}><Sortierbar hoehe={62} keys={a.zeilen.map((z) => z.key)} namen={a.zeilen.map((z) => uebung(z.uebung).name)} onSortiert={tr.verschiebe} zeile={(i) => { const z = a.zeilen[i], an = i === a.jetzt && !istFertig(z), f = istFertig(z); return <Reihe style={{ paddingLeft: 12 }}>
      <Tipp accessibilityLabel={`${uebung(z.uebung).name} ${z.fertig.length ? 'abkürzen' : 'weglassen'}`} hitSlop={8} disabled={f} onPress={() => (z.fertig.length ? tr.restWeg(i) : tr.uebungWeg(i))}><Icon z={f ? 'haken' : 'weg'} g={22} f={f ? F.akzent : F.rot} /></Tipp>
      <Tipp style={{ flex: 1, height: 62, justifyContent: 'center' }} accessibilityLabel={`Zu ${uebung(z.uebung).name}`} disabled={f} onPress={() => { tr.gehZu(i); r.back(); }}><T art="unter" fett f={an ? F.akzent : F.text} numberOfLines={1}>{uebung(z.uebung).name}</T><T art="fuss" f={F.text2}>{z.fertig.length} von {z.soll} Sätzen</T></Tipp></Reihe>; }} /></View>}
    <Knopf art="grau" z="plus" titel="Übung anhängen" testID="anhaengen" onPress={() => { frage(tr.uebungDazu); r.push({ pathname: '/auswahl', params: { ohne: a.zeilen.map((z) => z.uebung).join(',') } }); }} />
    <Knopf art="rot" testID="ende" titel={geschafft(a) ? 'Training beenden' : 'Training verwerfen'} onPress={ende} />
    <T art="fuss" f={F.text2} mitte>Änderungen hier gelten nur für dieses Training.</T>
  </Blatt>;
}
