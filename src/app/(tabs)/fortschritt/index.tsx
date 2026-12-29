import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { View } from 'react-native';
import { MUSKELNAME, MUSKELN, uebung } from '../../../daten/uebungen';
import { levelStand, useBestand } from '../../../dienste/speicher';
import { kg, mz, tonnen } from '../../../kern/format';
import { kraftkurve, rekorde, saetzeJeMuskel, volumen, wochen } from '../../../kern/statistik';
import { TAG, relativ, tagKey } from '../../../kern/zeit';
import { Balken, Dehn, Icon, Karte, Leer, Reihe, Seite, T, Tipp, Zaehl } from '../../../ui/basis';
import { Zahl } from '../../../ui/bausteine';
import { Jahr, Mini, Saeulen } from '../../../ui/diagramme';
import { F } from '../../../ui/stil';
import { useJetzt } from '../../../ui/zeitgeber';

/** Übung mit den meisten Einheiten zuerst */
export default function Fortschritt() {
  const b = useBestand(), r = useRouter(), jetzt = useJetzt(), t = b.trainings, f = levelStand(b);
  const d = useMemo(() => {
    const zahl = new Map<string, number>(); for (const x of t) for (const e of x.eintraege) if (uebung(e.uebung).schritt && !e.fremd) zahl.set(e.uebung, (zahl.get(e.uebung) ?? 0) + 1);
    const lieb = [...zahl].sort((x, y) => y[1] - x[1])[0]?.[0], tage = new Map<string, number>(); for (const x of t) tage.set(tagKey(x.beginn), (tage.get(tagKey(x.beginn)) ?? 0) + volumen(x));
    return { lieb, k: lieb ? kraftkurve(t, lieb) : [], w: wochen(t, 12, jetzt), rek: rekorde(t), tage, s: saetzeJeMuskel(t, jetzt - 28 * TAG, jetzt + TAG) };
  }, [t, tagKey(jetzt)]);
  if (!t.length) return <Seite titel="Fortschritt"><Karte><Leer z="fortschritt" titel="Hier wächst was" text="Nach deinem ersten Training siehst du Kraft, bewegtes Gewicht und deine Bestwerte." /></Karte></Seite>;
  const Kopf = ({ n }: { n: string }) => <Reihe><T art="kopf">{n}</T><Dehn /><Icon z="weiter" g={14} f={F.text3} dick="semibold" /></Reihe>;
  const zu = (art: string) => () => r.push({ pathname: '/statistik/[art]', params: { art } }), max = Math.max(...d.k.map((p) => p.wert), 0), diff = d.k.length > 1 ? d.k.at(-1)!.wert - d.k[0].wert : 0;
  return <Seite titel="Fortschritt" rechts={[{ z: 'verlauf', name: 'Verlauf', onPress: () => r.push('/verlauf') }]}>
    <Tipp accessibilityLabel={`Level ${f.level}`} onPress={() => r.push('/level')}><Karte style={{ gap: 16 }}><Reihe><T art="kopf">Level {f.level}</T><Dehn /><T art="unter" f={F.text2}>noch {tonnen(f.rest)}</T><Icon z="weiter" g={14} f={F.text3} dick="semibold" /></Reihe><Balken anteil={f.anteil} name="Bis zum nächsten Level" /></Karte></Tipp>
    {d.lieb && d.k.length > 0 && <Tipp testID="kraft" accessibilityLabel="Kraft" onPress={zu('kraft')}><Karte style={{ gap: 12 }}><Kopf n="Kraft" /><Reihe style={{ alignItems: 'flex-end' }}><View style={{ flex: 1, gap: 2 }}><Zaehl art="titel1" rund wert={d.k.at(-1)!.wert} form={(n) => `${kg(Math.round(n))} kg`} /><T art="fuss" f={F.text2} numberOfLines={1}>{uebung(d.lieb).name}{Math.abs(diff) >= 1 ? `, ${diff > 0 ? '+' : '−'}${kg(Math.round(Math.abs(diff)))} kg` : ''}</T></View>{d.k.length > 1 && <View style={{ width: 150 }}><Mini werte={d.k.slice(-16).map((p) => p.wert)} h={54} /></View>}</Reihe></Karte></Tipp>}
    <Tipp testID="volumen" accessibilityLabel="Bewegtes Gewicht" onPress={zu('volumen')}><Karte style={{ gap: 12 }}><Kopf n="Bewegtes Gewicht" /><Reihe style={{ alignItems: 'flex-end' }}><View style={{ flex: 1, gap: 2 }}><Zaehl art="titel1" rund wert={d.w.at(-1)!.kg} form={tonnen} /><T art="fuss" f={F.text2}>diese Woche</T></View><View style={{ width: 150 }}><Saeulen werte={d.w.map((x) => x.kg)} namen={[]} achse={false} h={54} form={tonnen} /></View></Reihe></Karte></Tipp>
    <Tipp testID="muskeln" accessibilityLabel="Sätze pro Muskel" onPress={zu('muskeln')}><Karte style={{ gap: 12 }}><Kopf n="Sätze pro Muskel" />{[...MUSKELN].sort((x, y) => d.s[y] - d.s[x]).slice(0, 4).map((m) => <Reihe key={m}><T art="unter" style={{ width: 96 }}>{MUSKELNAME[m]}</T><View style={{ flex: 1 }}><Balken anteil={d.s[m] / wochenZahl(t[0].beginn, jetzt) / 15} f={F.linie1} h={8} name={MUSKELNAME[m]} /></View><T art="unter" f={F.text2} zahlen style={{ width: 28, textAlign: 'right' }}>{kg(Math.round(d.s[m] / wochenZahl(t[0].beginn, jetzt)))}</T></Reihe>)}</Karte></Tipp>
    <Tipp accessibilityLabel="Trainingstage, Verlauf öffnen" onPress={() => r.push('/verlauf')}><Karte style={{ gap: 14 }}><Kopf n="Trainingstage" /><Jahr tage={d.tage} jetzt={jetzt} /><Reihe><Zahl wert={t.length} name={t.length === 1 ? 'Training' : 'Trainings'} /><Zahl wert={t.reduce((a, x) => a + volumen(x), 0)} form={tonnen} name="bewegt" /><Zahl wert={Math.round(t.reduce((a, x) => a + (x.ende - x.beginn), 0) / 3_600_000)} name="Stunden" /></Reihe></Karte></Tipp>
    {d.rek.length > 0 && <Tipp testID="rekorde" accessibilityLabel="Bestwerte" onPress={zu('rekorde')}><Karte style={{ gap: 12 }}><Kopf n="Bestwerte" />{d.rek.slice(0, 3).map((x) => <Reihe key={x.uebung}><View style={{ flex: 1 }}><T art="unter" numberOfLines={1}>{uebung(x.uebung).name}</T><T art="fuss" f={F.text2}>{relativ(x.t, jetzt)}</T></View><T fett zahlen>{kg(x.kg)} kg × {x.wdh}</T></Reihe>)}</Karte></Tipp>}
    <T art="fuss" f={F.text2} mitte>{mz(d.rek.length, 'Übung', 'Übungen')} mit Bestwert</T>
  </Seite>;
}
/** Am Anfang nicht durch vier Wochen teilen, sondern durch die Zeit seit dem ersten Training */
export const wochenZahl = (erstes: number, jetzt: number) => Math.max(1, Math.min(4, (jetzt - erstes) / (7 * TAG)));
