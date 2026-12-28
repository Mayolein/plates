import { useSyncExternalStore } from 'react';
import * as puls from '../dienste/puls';
import { setze, useBestand } from '../dienste/speicher';
import { Blatt, Knopf, Liste, Reihe, T, Zeile } from '../ui/basis';
import { F } from '../ui/stil';
export default function Uhr() {
  const p = useSyncExternalStore(puls.beobachte, puls.stand, puls.stand), g = useBestand().einst.puls, waehle = (id: string, name: string) => { setze((b) => ({ einst: { ...b.einst, puls: { id, name } } })); void puls.verbinde(id, name); };
  return <Blatt rollt titel="Puls von der Garmin">
    <Liste>{['Halte auf der Uhr die Menütaste und öffne die Einstellungen für die Herzfrequenz am Handgelenk.', 'Wähl „Herzfrequenz übertragen“ und starte es.', 'Lass die Uhr in der Nähe und such hier danach.'].map((x, i) => <Reihe key={i} luft={14} style={{ padding: 14, alignItems: 'flex-start' }}><T art="kopf" f={F.akzent}>{i + 1}</T><T art="unter" style={{ flex: 1 }}>{x}</T></Reihe>)}</Liste>
    {p.zustand === 'verbunden' && g ? <Liste><Zeile z="herz" zf={F.rot} titel={g.name || 'Garmin'} wert={p.bpm ? `${p.bpm} bpm` : 'verbunden'} /></Liste> : p.geraete.length > 0 ? <Liste>{p.geraete.map((d) => <Zeile key={d.id} z="watch" titel={d.name} onPress={() => waehle(d.id, d.name)} />)}</Liste> : null}
    {p.fehler && <T art="unter" f={F.fast} mitte>{p.fehler}</T>}
    {!puls.verfuegbar() ? <T art="unter" f={F.text2} mitte>Die Verbindung klappt nur in der iPhone-App.</T> : p.zustand === 'verbunden' || g ? <Knopf art="rot" titel="Verbindung trennen" onPress={() => { puls.trenne(); setze((b) => ({ einst: { ...b.einst, puls: null } })); }} /> : <Knopf titel={p.zustand === 'sucht' ? 'Sucht …' : 'Uhr suchen'} aus={p.zustand === 'sucht'} onPress={() => void puls.suche()} />}
    <T art="fuss" f={F.text2} mitte>Funktioniert auch mit Brustgurten, die Bluetooth können.</T></Blatt>;
}
