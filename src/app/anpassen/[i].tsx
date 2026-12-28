import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { View } from 'react-native';
import { setze, useBestand } from '../../dienste/speicher';
import { frage } from '../../dienste/wahl';
import { einheit, planKey } from '../../kern/bestand';
import { mz } from '../../kern/format';
import { PROGRAMME, minuten, naechsteEinheit, saetzeSumme } from '../../kern/plan';
import { tagKey } from '../../kern/zeit';
import type { PlanZeile } from '../../kern/typen';
import { uebung } from '../../daten/uebungen';
import { Icon, Knopf, Leer, Reihe, Rund, Segment, T, Tipp, Unterseite } from '../../ui/basis';
import { Sortierbar } from '../../ui/sortieren';
import { F, R } from '../../ui/stil';

type Z = PlanZeile & { k: string };
export default function Anpassen() {
  const { i: roh } = useLocalSearchParams<{ i: string }>(), b = useBestand(), r = useRouter(), p = b.profil!, i = Math.min(p.tage - 1, Math.max(0, Number(roh) || 0)), naechste = i === naechsteEinheit(b.trainings, p.tage), e = einheit(b, i, Date.now(), naechste), z0 = useRef(0), key = () => `a${z0.current++}`;
  const [zeilen, setZ] = useState<Z[]>(() => e.roh.map((z) => ({ ...z, k: key() }))), [dauer, setD] = useState<'heute' | 'immer'>(naechste ? 'heute' : 'immer'), k = planKey(p.tage, i), std = PROGRAMME[p.tage][i].zeilen, nur = zeilen.map(({ k: _, ...z }) => z), anders = JSON.stringify(nur) !== JSON.stringify(std);
  const sichern = () => { if (!nur.length) return; setze((x) => { if (dauer === 'heute') return { heute: { key: k, tag: tagKey(Date.now()), zeilen: nur } }; const plaene = { ...x.plaene }; if (anders) plaene[k] = nur; else delete plaene[k]; return { plaene, heute: x.heute?.key === k ? null : x.heute }; }); r.back(); };
  const saetze = (j: number, d: number) => setZ(zeilen.map((z, n) => (n === j ? { ...z, saetze: Math.max(1, Math.min(10, z.saetze + d)) } : z)));
  return <Unterseite titel={e.name} luft={16} fuss={<Knopf testID="sichern" titel={dauer === 'heute' ? 'Nur für heute sichern' : 'Im Plan sichern'} aus={!nur.length} onPress={sichern} />}>
    {naechste && <Segment name="Gilt für" wert={dauer} onWert={setD} wahl={[{ w: 'heute', t: 'Nur heute' }, { w: 'immer', t: 'Immer' }]} />}
    <T art="unter" f={F.text2} style={{ paddingHorizontal: 4 }}>{mz(zeilen.length, 'Übung', 'Übungen')} · {minuten(saetzeSumme(nur))} Min.</T>
    {zeilen.length ? <View style={{ backgroundColor: F.karte, borderRadius: R.karte, overflow: 'hidden' }}><Sortierbar keys={zeilen.map((z) => z.k)} namen={zeilen.map((z) => uebung(z.uebung).name)} hoehe={68} onSortiert={(v, n) => { const l = [...zeilen], [x] = l.splice(v, 1); l.splice(n, 0, x); setZ(l); }} zeile={(j) => { const z = zeilen[j]; return <Reihe style={{ paddingLeft: 12 }} luft={8}><Tipp accessibilityLabel={`${uebung(z.uebung).name} entfernen`} testID={`weg-${j}`} hitSlop={8} onPress={() => setZ(zeilen.filter((_, n) => n !== j))}><Icon z="weg" g={24} f={F.rot} /></Tipp><T art="unter" fett style={{ flex: 1 }} numberOfLines={2}>{uebung(z.uebung).name}</T><Reihe luft={4}><Rund z="minus" name="Ein Satz weniger" g={34} aus={z.saetze <= 1} onPress={() => saetze(j, -1)} /><View accessible accessibilityLabel={mz(z.saetze, 'Satz', 'Sätze')} style={{ width: 24 }}><T mitte fett zahlen>{z.saetze}</T></View><Rund z="plus" name="Ein Satz mehr" g={34} aus={z.saetze >= 10} onPress={() => saetze(j, 1)} /></Reihe></Reihe>; }} /></View> : <Leer z="heute" titel="Noch keine Übung" text="Füg mindestens eine Übung hinzu." />}
    <Knopf art="grau" z="plus" testID="dazu" titel="Übung hinzufügen" onPress={() => { frage((id) => setZ((l) => [...l, { uebung: id, saetze: 3, k: key() }])); r.push({ pathname: '/auswahl', params: { ohne: zeilen.map((z) => z.uebung).join(',') } }); }} />
    {anders && <Knopf art="text" titel="Auf Vorschlag zurücksetzen" onPress={() => setZ(std.map((z) => ({ ...z, k: key() })))} />}
  </Unterseite>;
}
