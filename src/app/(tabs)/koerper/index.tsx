import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { MUSKELNAME } from '../../../daten/uebungen';
import { useBestand } from '../../../dienste/speicher';
import { koerperKg } from '../../../kern/bestand';
import { verbrannt } from '../../../kern/energie';
import { bedarf } from '../../../kern/ernaehrung';
import { kg, zahl } from '../../../kern/format';
import { SportZeile, Zahl } from '../../../ui/bausteine';
import { erholung, type Zustand } from '../../../kern/statistik';
import { TAG, relativ, tagKey, tagesbeginn, wochenbeginn } from '../../../kern/zeit';
import { Balken, Dehn, Icon, Info, Karte, Knopf, Liste, Reihe, Segment, Seite, T, Tipp, Zaehl, Zeile } from '../../../ui/basis';
import { Mini } from '../../../ui/diagramme';
import { Koerper, type Ansicht } from '../../../ui/koerper';
import { F } from '../../../ui/stil';
import { useJetzt } from '../../../ui/zeitgeber';

export const ZUSTAND: Record<Zustand, { t: string; f: string }> = { muede: { t: 'Noch müde', f: F.muede }, fast: { t: 'Fast erholt', f: F.fast }, bereit: { t: 'Bereit', f: F.koerper } };
export default function KoerperSeite() {
  const b = useBestand(), r = useRouter(), jetzt = useJetzt(), [a, setA] = useState<Ansicht>('v'); if (!b.profil) return null;
  const e = erholung(b.trainings, b.laeufe, jetzt), farben = Object.fromEntries(e.map((x) => [x.muskel, x.zustand === 'bereit' ? undefined : ZUSTAND[x.zustand].f])), muede = e.filter((x) => x.zustand !== 'bereit').sort((x, y) => y.last - x.last);
  const bd = bedarf({ ...b.profil, gewicht: koerperKg(b) }, b.trainings, b.essen, b.wiegen, jetzt, b.laeufe), heute = b.essen.filter((m) => tagKey(m.zeit) === tagKey(jetzt)), kcal = heute.reduce((s, m) => s + m.kcal, 0), ew = heute.reduce((s, m) => s + m.eiweiss, 0), w = [...b.wiegen].sort((x, y) => x.tag.localeCompare(y.tag)).slice(-30), laeufe = b.laeufe.filter((l) => l.beginn > jetzt - 14 * TAG).slice(-5).reverse();
  const kcalVon = (ab: number) => Math.round(verbrannt(b.trainings, b.laeufe, koerperKg(b), ab, jetzt) / 10) * 10, zehn = (n: number) => zahl(Math.round(n / 10) * 10);
  const zu = (m: string) => r.push({ pathname: '/muskel', params: { m } });
  return <Seite titel="Körper">
    <Karte style={{ gap: 14 }}><Reihe luft={8}><T art="kopf">{muede.length ? 'Erholung' : 'Alles erholt'}</T><Info id="erholung" /><Dehn /><View style={{ width: 160 }}><Segment name="Ansicht" wert={a} onWert={setA} wahl={[{ w: 'v', t: 'Vorne' }, { w: 'h', t: 'Hinten' }]} /></View></Reihe>
      <View style={{ alignItems: 'center' }}><Koerper key={a} lebt ansicht={a} farben={farben} hoehe={400} onMuskel={zu} /></View>
      {muede.length > 0 ? <View style={{ gap: 10 }}>{muede.map((x) => <Tipp key={x.muskel} accessibilityLabel={`${MUSKELNAME[x.muskel]}, ${ZUSTAND[x.zustand].t}`} onPress={() => zu(x.muskel)}><Reihe><View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: ZUSTAND[x.zustand].f }} /><T style={{ flex: 1 }}>{MUSKELNAME[x.muskel]}</T><T art="unter" f={F.text2}>{ZUSTAND[x.zustand].t}</T></Reihe></Tipp>)}</View> : <T art="unter" f={F.text2} mitte>Tipp auf einen Muskel, um mehr zu sehen.</T>}</Karte>
    <Karte style={{ gap: 14 }}><Reihe luft={8}><T art="kopf">Verbrannt</T><Info id="verbrannt" /></Reihe><Reihe><Zahl form={zehn} wert={kcalVon(tagesbeginn(jetzt))} name="kcal heute" /><Zahl form={zehn} wert={kcalVon(wochenbeginn(jetzt))} name="kcal diese Woche" /></Reihe></Karte>
    <Karte style={{ gap: 16 }}><Reihe luft={8}><T art="kopf">Essen heute</T><Info id="kalorien" /><Dehn />{bd.gelernt && <T art="fuss" f={F.text2}>aus deinem Verlauf</T>}</Reihe>
      <Wert n="Kalorien" ist={kcal} soll={bd.ziel} e="kcal" /><Wert n="Eiweiß" ist={ew} soll={bd.eiweiss} e="g" /><Knopf testID="essen" art="grau" z="plus" titel="Essen eintragen" onPress={() => r.push('/essen')} /></Karte>
    <Tipp testID="gewicht-karte" accessibilityLabel="Körpergewicht eintragen" onPress={() => r.push('/gewicht')}><Karte style={{ gap: 12 }}><Reihe><T art="kopf">Körpergewicht</T><Dehn /><Icon z="plus" g={18} f={F.akzent} dick="semibold" /></Reihe><Reihe style={{ alignItems: 'flex-end' }}><View style={{ flex: 1 }}><Zaehl art="titel1" rund wert={koerperKg(b)} form={(n) => `${kg(Math.round(n * 10) / 10)} kg`} /><T art="fuss" f={F.text2}>{w.length ? relativ(new Date(w.at(-1)!.tag + 'T12:00').getTime(), jetzt) : 'aus deinem Profil'}</T></View>{w.length > 1 && <View style={{ width: 150 }}><Mini werte={w.map((x) => x.kg)} h={50} /></View>}</Reihe></Karte></Tipp>
    <Liste titel="Sport" fuss={laeufe.length || b.einst.health ? undefined : 'Mit Apple Health kommt Sport von deiner Uhr automatisch dazu. Einschalten kannst du das in den Einstellungen.'}><Zeile testID="sport-dazu" z="plus" zf={F.akzent} titel="Sport eintragen" pfeil={false} onPress={() => r.push('/sport')} />{laeufe.map((l) => <SportZeile key={l.id} l={l} unter={relativ(l.beginn, jetzt)} />)}</Liste>
  </Seite>;
}
const Wert = ({ n, ist, soll, e }: { n: string; ist: number; soll: number; e: string }) => <View style={{ gap: 7 }}><Reihe style={{ alignItems: 'baseline' }}><T art="unter" f={F.text2} style={{ flex: 1 }}>{n}</T><Zaehl fett wert={ist} form={(n) => zahl(n)} /><T art="unter" f={F.text2} zahlen>von {zahl(soll)} {e}</T></Reihe><Balken anteil={ist / soll} name={n} /></View>;
