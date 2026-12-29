import { useKeepAwake } from 'expo-keep-awake';
import { useRouter } from 'expo-router';
import { type ComponentRef, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ScrollView, TextInput, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { uebung } from '../daten/uebungen';
import * as puls from '../dienste/puls';
import { useBestand } from '../dienste/speicher';
import * as tr from '../dienste/training';
import { allesFertig, geschafft as gemacht } from '../kern/aktiv';
import { kg as kgText, lies, mz, uhr } from '../kern/format';
import { groesstes, kleinstes, letztesMal, mitGewicht, runde, scheiben, schritt, stangeKg, vorschlag } from '../kern/gewicht';
import { gymVon } from '../kern/bestand';
import { relativ } from '../kern/zeit';
import { maxPuls, zone } from '../kern/puls';
import { Balken, Dehn, Glas, Icon, Info, Knopf, Leer, Reihe, Rund, T, Tipp, geschafft, tick } from '../ui/basis';
import { Clip } from '../ui/clip';
import { frageJa } from '../ui/frage';
import { Auftritt, Huepf, Plopp } from '../ui/bewegung';
import { HantelBau } from '../ui/hantel';
import { F, RAND, SCHRIFT, WEB } from '../ui/stil';
import { useJetzt } from '../ui/zeitgeber';

const usePuls = () => useSyncExternalStore(puls.beobachte, puls.stand, puls.stand);
export default function TrainingSeite() {
  const b = useBestand(), a = b.aktiv, r = useRouter(), { top, bottom } = useSafeAreaInsets(), { height } = useWindowDimensions(), jetzt = useJetzt(500, !!a), p = usePuls(), [rir, setRir] = useState(2), [meldung, setMeldung] = useState(''), endet = useRef(false), leiste = useRef<ComponentRef<typeof ScrollView>>(null), nr = a?.zeilen[a.jetzt]?.fertig.length ?? 0;
  // Der nächste Satz bleibt in der Leiste sichtbar, der davor auch
  useEffect(() => { leiste.current?.scrollTo({ x: Math.max(0, nr - 1) * 104, animated: true }); }, [nr, a?.zeilen[a.jetzt]?.key]);
  useKeepAwake();
  const rest = a?.pause ? (a.pause.bis - jetzt) / 1000 : null;
  useEffect(() => { if (rest !== null && rest <= 0) { geschafft(); tr.pauseEnde(); } }, [rest !== null && rest <= 0]);
  useEffect(() => { if (!a && !endet.current) { if (r.canGoBack()) r.back(); else r.replace('/'); } }, [!a]);
  useEffect(() => { if (!meldung) return; const t = setTimeout(() => setMeldung(''), 5000); return () => clearTimeout(t); }, [meldung]);
  if (!a) return <View style={{ flex: 1, backgroundColor: F.grund }} />;
  const fertig = allesFertig(a), zu = () => (r.canGoBack() ? r.back() : r.replace('/')), beenden = () => { endet.current = true; const id = tr.beende(); if (id) { geschafft(); r.replace({ pathname: '/fertig/[id]', params: { id, neu: '1' } }); } else zu(); };
  const abbrechen = () => (gemacht(a) ? frageJa('Training beenden?', 'Offene Sätze fallen weg. Alles bisher Gemachte wird gespeichert.', 'Beenden', beenden) : frageJa('Training verwerfen?', 'Du hast noch keinen Satz gespeichert.', 'Verwerfen', () => { endet.current = true; tr.verwerfe(); zu(); }));
  const kopf = <Reihe style={{ paddingTop: (WEB ? 14 : 4) + top, paddingHorizontal: RAND, paddingBottom: 8 }}><Rund glas z="runter" name="Training minimieren" onPress={zu} /><View style={{ flex: 1, alignItems: 'center' }}><Reihe luft={12}><T art="kopf" zahlen>{uhr((jetzt - a.beginn) / 1000)}</T>
    {p.bpm ? <Tipp accessibilityLabel={`Puls ${p.bpm}, Zone ${zone(p.bpm, maxPuls(new Date().getFullYear() - b.profil!.geburtsjahr))}`} onPress={() => r.push('/uhr')}><Reihe luft={5}><Icon z="herz" g={16} f={F.rot} /><T art="kopf" zahlen>{p.bpm}</T></Reihe></Tipp> : puls.verfuegbar() || WEB ? <Tipp accessibilityLabel="Garmin verbinden" hitSlop={12} onPress={() => r.push('/uhr')}><Icon z="herz" g={18} f={p.zustand === 'sucht' ? F.fast : F.text3} /></Tipp> : null}</Reihe></View><Rund glas z="liste" name="Ablauf" testID="ablauf" onPress={() => r.push('/ablauf')} /></Reihe>;
  if (!a.zeilen.length || fertig) return <View style={{ flex: 1, backgroundColor: F.grund }}>{kopf}<View style={{ flex: 1, justifyContent: 'center' }}><Leer z={fertig && gemacht(a) ? 'pokal' : 'liste'} titel={gemacht(a) ? 'Alles geschafft' : 'Keine Übung übrig'} text={gemacht(a) ? `${mz(gemacht(a), 'Satz', 'Sätze')} gespeichert. Noch Lust? Häng im Ablauf eine Übung an.` : 'Häng im Ablauf eine Übung an oder verwirf das Training.'} /></View><View style={{ padding: RAND, paddingBottom: Math.max(20, bottom), gap: 4 }}>{gemacht(a) > 0 ? <Knopf testID="beenden" titel="Training beenden" onPress={beenden} /> : <Knopf art="grau" titel="Training verwerfen" onPress={abbrechen} />}<Knopf art="text" titel="Übung anhängen" onPress={() => r.push('/ablauf')} /></View></View>;

  const i = a.jetzt, z = a.zeilen[i], u = uebung(z.uebung), gym = b.gyms.find((g) => g.id === a.gym) ?? gymVon(b), v = vorschlag(u.id, b.trainings, gym, b.profil!, a.beginn), stange = stangeKg(u), s = stange ? scheiben(z.kg, stange) : [], klein = height < 720, hoehe = klein ? 140 : Math.max(190, Math.min(330, height * (stange ? 0.27 : 0.34))), gew = mitGewicht(u), letzt = letztesMal(u.id, b.trainings, gym), zuletzt = (x: { kg: number; wdh: number }) => (x.kg ? `${kgText(x.kg)} × ${x.wdh}` : `${x.wdh}${u.zeit ? ' s' : ''}`);
  const sichern = () => { tick(); setMeldung(tr.satz(rir)); setRir(2); };
  return <View style={{ flex: 1, backgroundColor: F.grund }}>{kopf}
    <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ paddingHorizontal: RAND, paddingBottom: 280 }}><Auftritt key={z.key} quer={46} von={0} style={{ gap: 16 }}>
      <View style={{ borderRadius: 26, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: F.karte }}><Clip key={u.id} id={u.id} hoehe={hoehe} /></View>
      <Reihe style={{ alignItems: 'flex-start' }}><View style={{ flex: 1, gap: 3 }}><T art="titel2" testID="uebung-name">{u.name}</T><Reihe luft={6}><T art="unter" f={F.text2}>{z.fertig.length ? `Satz ${z.fertig.length + 1} von ${z.soll}` : v.kurz}</T><Info id={`gewicht:${u.id}`} name="Warum dieses Gewicht?" /></Reihe></View>
        <Rund z="info" name="Technik ansehen" g={40} onPress={() => r.push({ pathname: '/uebung/[id]', params: { id: u.id } })} /><Rund z="tausch" name="Übung tauschen" testID="tauschen" g={40} onPress={() => r.push({ pathname: '/tausch', params: { i } })} /></Reihe>
      <View style={{ gap: 8 }}>{letzt && <Reihe luft={6} style={{ paddingHorizontal: 4 }}><Icon z="verlauf" g={14} f={F.text2} /><T testID="letztes" art="fuss" f={F.text2} numberOfLines={1} style={{ flex: 1 }}>{letzt.fremd ? `${letzt.fremd}, ` : 'Letztes Mal, '}{relativ(letzt.t, jetzt)}</T></Reihe>}
      <ScrollView ref={leiste} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, alignItems: 'center' }}>{Array.from({ length: z.soll }, (_, k) => { const x = z.fertig[k], an = k === z.fertig.length, alt = letzt?.saetze[k]; return <Tipp key={k} testID={`satz-${k}`} accessibilityLabel={x ? `Satz ${k + 1}, ${tr.satzText(u.id, x)}, bearbeiten` : `Satz ${k + 1}, offen${alt ? `, letztes Mal ${zuletzt(alt)}` : ''}`} onPress={() => r.push({ pathname: '/satz', params: { i, k } })} style={{ height: letzt ? 54 : 40, minWidth: letzt ? 78 : 64, paddingHorizontal: 14, borderRadius: letzt ? 18 : 20, borderCurve: 'continuous', gap: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: x ? F.feld : F.karte, borderWidth: 1.5, borderColor: an ? F.akzent : 'transparent' }}><Reihe luft={6}>{x && <Plopp><Icon z="haken" g={14} f={F.akzent} dick="bold" /></Plopp>}<T art="unter" fett zahlen f={x ? F.text : an ? F.text : F.text2}>{x ? (gew ? `${kgText(x.kg)} × ${x.wdh}` : `${x.wdh}${u.zeit ? ' s' : ''}`) : `${k + 1}`}</T></Reihe>{letzt && <T testID={`letztes-${k}`} art="mini" zahlen f={F.text2}>{alt ? zuletzt(alt) : '–'}</T>}</Tipp>; })}<Rund z="plus" name="Satz dazu" g={40} grund={F.karte} f={F.text2} aus={z.soll >= 12} onPress={() => tr.satzDazu(i)} /></ScrollView></View>
      {stange > 0 && <View style={{ gap: 4 }}>{!klein && <HantelBau key={u.id} kg={z.kg} stange={stange} hoehe={76} takt={90} />}<T art="unter" f={F.text2} mitte>{s.length ? `Je Seite ${s.map((x) => kgText(x)).join(' + ')}` : 'Nur die Stange'}{stange === 10 ? ', Stange 10 kg' : ''}</T></View>}
      <Reihe luft={12}>{gew && <Groesse testID="kg" name={u.geraet === 'kurz' || u.geraet === 'kettle' ? 'kg je Hand' : 'kg'} wert={kgText(z.kg)} runter={() => tr.eingabe(i, { kg: schritt(u, z.kg, -1, gym) })} hoch={() => tr.eingabe(i, { kg: schritt(u, z.kg, 1, gym) })} runterAus={z.kg <= kleinstes(u)} hochAus={z.kg >= groesstes(u, gym)} setze={(n) => tr.eingabe(i, { kg: Math.max(kleinstes(u), Math.min(groesstes(u, gym), stange ? runde(u, n, gym) : Math.round(n * 4) / 4)) })} />}
        <Groesse testID="wdh" name={u.zeit ? 'Sekunden' : 'Wiederholungen'} wert={String(z.wdh)} runter={() => tr.eingabe(i, { wdh: z.wdh - (u.zeit ? 5 : 1) })} hoch={() => tr.eingabe(i, { wdh: z.wdh + (u.zeit ? 5 : 1) })} runterAus={z.wdh <= 1} setze={(n) => tr.eingabe(i, { wdh: Math.round(n) })} /></Reihe>
    </Auftritt></ScrollView>
    <Glas style={{ position: 'absolute', left: 10, right: 10, bottom: Math.max(10, bottom - 14), borderRadius: 36, padding: 16, gap: 14 }}>
      {a.pause && rest !== null ? <Auftritt key="pause" von={14} style={{ gap: 14 }}>
        <Reihe><View style={{ flex: 1 }}><T art="unter" f={F.text2} numberOfLines={1}>{meldung || 'Pause'}</T><T art="gross" rund zahlen testID="pause" accessibilityRole="timer">{uhr(Math.ceil(rest))}</T></View><Tipp accessibilityLabel="15 Sekunden weniger" onPress={() => tr.pauseAendern(-15)} style={RUNDTEXT}><T fett zahlen>−15</T></Tipp><Tipp accessibilityLabel="15 Sekunden mehr" onPress={() => tr.pauseAendern(15)} style={RUNDTEXT}><T fett zahlen>+15</T></Tipp></Reihe>
        <Balken von={1} fliessend anteil={rest / a.pause.dauer} name="Pause" /><Knopf testID="pause-weg" z="ueberspringen" titel="Weiter" onPress={() => tr.pauseEnde()} /></Auftritt>
      : <Auftritt key="satz" von={14} style={{ gap: 14 }}><Reihe luft={6}><T art="unter" f={F.text2}>Wie viele wären noch gegangen?</T><Info id="reserve" /><Dehn /></Reihe>
        <Reihe luft={6} style={{ marginTop: -4 }}>{[0, 1, 2, 3, 4].map((n) => <Tipp key={n} testID={`rir-${n}`} accessibilityLabel={n === 4 ? 'Vier oder mehr' : String(n)} accessibilityState={{ selected: rir === n }} onPress={() => { tick(); setRir(n); }} style={{ flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: rir === n ? F.text : 'rgba(255,255,255,0.1)' }}><T fett zahlen f={rir === n ? '#000' : F.text}>{n === 4 ? '4+' : n}</T></Tipp>)}</Reihe>
        <Knopf testID="satz-fertig" z="haken" titel="Satz speichern" onPress={sichern} /></Auftritt>}
    </Glas>
  </View>;
}
const RUNDTEXT = { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.12)' } as const;
/** Große Zahl mit Minus und Plus. Antippen erlaubt direkte Eingabe. */
function Groesse({ name, wert, runter, hoch, runterAus, hochAus, setze, testID }: { name: string; wert: string; runter: () => void; hoch: () => void; runterAus?: boolean; hochAus?: boolean; setze: (n: number) => void; testID: string }) {
  const [t, setT] = useState<string | null>(null), ende = () => { const n = t === null ? null : lies(t); if (n !== null && n > 0) setze(n); setT(null); };
  return <View style={{ flex: 1, backgroundColor: F.karte, borderRadius: 24, borderCurve: 'continuous', paddingVertical: 12, paddingHorizontal: 8, gap: 2 }}>
    <Reihe luft={0}><Rund z="minus" name={`Weniger ${name}`} testID={`${testID}-minus`} g={40} aus={runterAus} onPress={() => { tick(); runter(); }} /><Huepf wert={lies(wert) ?? 0} style={{ flex: 1 }}><TextInput testID={testID} accessibilityLabel={name} value={t ?? wert} onFocus={() => setT(wert)} onChangeText={setT} onBlur={ende} onSubmitEditing={ende} selectTextOnFocus keyboardType="decimal-pad" inputMode="decimal" keyboardAppearance="dark" maxLength={6} selectionColor={F.akzent} style={{ width: '100%', minWidth: 0, textAlign: 'center', color: F.text, fontSize: wert.length > 4 ? 25 : 32, fontWeight: '700', fontVariant: ['tabular-nums'], fontFamily: WEB ? SCHRIFT : 'ui-rounded', padding: 0, outlineStyle: 'none' } as object} /></Huepf><Rund z="plus" name={`Mehr ${name}`} testID={`${testID}-plus`} g={40} aus={hochAus} onPress={() => { tick(); hoch(); }} /></Reihe>
    <T art="fuss" f={F.text2} mitte>{name}</T></View>;
}
