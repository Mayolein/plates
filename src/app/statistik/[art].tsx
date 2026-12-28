import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { MUSKELN, MUSKELNAME, gibtEs, uebung } from '../../daten/uebungen';
import { levelStand, useBestand } from '../../dienste/speicher';
import { kg, mz, tonnen } from '../../kern/format';
import { muskelScheibe } from '../../kern/level';
import { kraftkurve, prognose, rekorde, saetzeJeMuskel, wochen } from '../../kern/statistik';
import { TAG, datum, datumKurz, relativ } from '../../kern/zeit';
import { Balken, Info, Karte, Leer, Liste, Reihe, Segment, T, Unterseite, Zeile } from '../../ui/basis';
import { Kachel, Zahl } from '../../ui/bausteine';
import { Linie, Saeulen } from '../../ui/diagramme';
import { Koerper } from '../../ui/koerper';
import { F } from '../../ui/stil';

export default function Statistik() {
  const { art, id } = useLocalSearchParams<{ art: string; id?: string }>();
  return art === 'kraft' ? <Kraft start={id} /> : art === 'volumen' ? <Volumen /> : art === 'muskeln' ? <Muskeln /> : <Rekorde />;
}
function Kraft({ start }: { start?: string }) {
  const b = useBestand(), zahl = new Map<string, number>(); for (const t of b.trainings) for (const e of t.eintraege) if (uebung(e.uebung).schritt) zahl.set(e.uebung, (zahl.get(e.uebung) ?? 0) + 1);
  const l = [...zahl].sort((x, y) => y[1] - x[1]).map(([x]) => x), [id, setId] = useState(start && gibtEs(start) ? start : l[0]), [w, setW] = useState<number | null>(null);
  if (!id) return <Unterseite titel="Kraft"><Leer z="fortschritt" titel="Noch keine Werte" text="Mach ein Training mit Gewichten, dann erscheint hier deine Kurve." /></Unterseite>;
  const p = kraftkurve(b.trainings, id), a = prognose(p), z = w !== null ? p[w] : p.at(-1), best = Math.max(...p.map((x) => x.wert), 0);
  return <Unterseite titel="Kraft">
    {p.length > 0 && z ? <Karte style={{ gap: 14 }}><View style={{ gap: 2 }}><Reihe luft={8}><T art="unter" f={F.text2} numberOfLines={1} style={{ flexShrink: 1 }}>{uebung(id).name}</T><Info id="kraft" /></Reihe><T art="gross" zahlen rund>{kg(Math.round(z.wert))} kg</T><T art="unter" f={F.text2}>{w === null ? 'geschätztes Maximum, ' : ''}{datum(z.t)}</T></View>
      {p.length > 1 ? <Linie punkte={p} ausblick={a} wahl={w} onWahl={setW} /> : <T art="unter" f={F.text2}>Ab dem zweiten Training siehst du hier eine Kurve.</T>}</Karte> : null}
    {p.length > 1 && <Karte><Reihe><Zahl wert={`${kg(Math.round(best))} kg`} name="Bestwert" /><Zahl wert={`${p.at(-1)!.wert >= p[0].wert ? '+' : '−'}${kg(Math.round(Math.abs(p.at(-1)!.wert - p[0].wert)))} kg`} name="seit Beginn" />{a.length > 0 && <Zahl wert={`~${kg(Math.round(a.at(-1)!.wert))} kg`} name="in 6 Wochen" />}</Reihe></Karte>}
    {a.length === 0 && p.length > 1 && <T art="fuss" f={F.text2} style={{ paddingHorizontal: 16 }}>Ein Ausblick kommt nach vier Trainings mit dieser Übung über mindestens zwei Wochen.</T>}
    <Liste titel="Übungen">{(l.includes(id) ? l : [id, ...l]).slice(0, 20).map((x) => <Zeile key={x} links={<Kachel id={x} g={46} />} titel={uebung(x).name} unter={mz(zahl.get(x) ?? 0, 'Training', 'Trainings')} haken={x === id} onPress={() => { setId(x); setW(null); }} />)}</Liste>
  </Unterseite>;
}
function Volumen() {
  const b = useBestand(), [n, setN] = useState<12 | 26 | 52>(12), [w, setW] = useState<number | null>(null), l = wochen(b.trainings, n, Date.now()), i = w ?? n - 1, x = l[i], voll = l.slice(0, -1).filter((y) => y.einheiten), schnitt = voll.length ? voll.reduce((a, y) => a + y.kg, 0) / voll.length : 0, laeufe = b.laeufe.filter((y) => y.beginn >= x.beginn && y.beginn < x.beginn + 7 * TAG);
  return <Unterseite titel="Bewegtes Gewicht"><Segment name="Zeitraum" wert={n} onWert={(m) => { setN(m); setW(null); }} wahl={[{ w: 12, t: '3 Monate' }, { w: 26, t: '6 Monate' }, { w: 52, t: '1 Jahr' }]} />
    <Karte style={{ gap: 14 }}><View style={{ gap: 2 }}><Reihe luft={8}><T art="unter" f={F.text2}>{i === n - 1 ? 'Diese Woche' : `Woche ab ${datum(x.beginn)}`}</T><Info id="volumen" /></Reihe><T art="gross" zahlen rund>{tonnen(x.kg)}</T><T art="unter" f={F.text2}>{mz(x.einheiten, 'Training', 'Trainings')}{x.minuten >= 1 ? ` · ${Math.round(x.minuten)} Min.` : ''}</T></View><Saeulen werte={l.map((y) => y.kg)} namen={l.map((y) => datumKurz(y.beginn))} wahl={w} onWahl={setW} form={(v) => `${kg(Math.round(v / 100) / 10)} t`} h={200} /></Karte>
    <Karte><Reihe><Zahl wert={tonnen(schnitt)} name="Schnitt je Trainingswoche" /><Zahl wert={tonnen(Math.max(...l.map((y) => y.kg)))} name="stärkste Woche" /></Reihe></Karte>
    {laeufe.length > 0 && <Liste titel="Läufe in dieser Woche">{laeufe.map((y) => <Zeile key={y.id} z={y.art === 'Radfahren' ? 'rad2' : 'lauf'} titel={y.art} unter={datum(y.beginn)} wert={`${kg(Math.round(y.km * 10) / 10)} km · ${y.minuten} Min.`} />)}</Liste>}
  </Unterseite>;
}
function Muskeln() {
  const b = useBestand(), jetzt = Date.now(), n = b.trainings.length ? Math.max(1, Math.min(4, (jetzt - b.trainings[0].beginn) / (7 * TAG))) : 1, s = saetzeJeMuskel(b.trainings, jetzt - 28 * TAG, jetzt + TAG), f = levelStand(b), je = (m: (typeof MUSKELN)[number]) => s[m] / n;
  const farbe = (x: number) => (x < 1 ? undefined : x < 4 ? '#2B3D61' : x < 8 ? '#43609A' : F.linie1), farben = Object.fromEntries(MUSKELN.map((m) => [m, farbe(je(m))]));
  return <Unterseite titel="Sätze pro Muskel"><Karte><View style={{ flexDirection: 'row', justifyContent: 'space-evenly' }}><Koerper ansicht="v" farben={farben} hoehe={290} /><Koerper ansicht="h" farben={farben} hoehe={290} /></View></Karte>
    <Karte style={{ gap: 14 }}><Reihe luft={8}><T art="unter" f={F.text2}>Schnitt pro Woche, letzte 4 Wochen</T><Info id="saetze" /></Reihe>{[...MUSKELN].sort((x, y) => s[y] - s[x]).map((m) => { const st = muskelScheibe(f.muskeln[m]); void st; return <View key={m} style={{ gap: 6 }}><Reihe><T style={{ flex: 1 }}>{MUSKELNAME[m]}</T><T zahlen fett>{kg(Math.round(je(m) * 2) / 2)}</T></Reihe><View><Balken anteil={je(m) / 15} f={F.linie1} h={8} name={MUSKELNAME[m]} /><View style={{ position: 'absolute', left: `${(10 / 15) * 100}%`, top: -2, width: 2, height: 12, backgroundColor: F.text }} /></View></View>; })}<Reihe luft={8}><View style={{ width: 2, height: 12, backgroundColor: F.text }} /><T art="fuss" f={F.text2}>Richtwert: 10 Sätze</T></Reihe></Karte></Unterseite>;
}
function Rekorde() {
  const b = useBestand(), r = useRouter(), l = rekorde(b.trainings), jetzt = Date.now();
  return <Unterseite titel="Bestwerte">{l.length ? <Liste>{l.map((x) => <Zeile key={x.uebung} links={<Kachel id={x.uebung} g={46} />} titel={uebung(x.uebung).name} unter={relativ(x.t, jetzt)} wert={`${kg(x.kg)} kg × ${x.wdh}`} pfeil={false} onPress={() => r.push({ pathname: '/uebung/[id]', params: { id: x.uebung } })} />)}</Liste> : <Leer z="pokal" titel="Noch keine Bestwerte" text="Jede Übung mit Gewicht bekommt hier ihren besten Satz." />}</Unterseite>;
}
