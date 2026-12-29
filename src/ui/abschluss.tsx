import { useEffect, useMemo, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { uebung } from '../daten/uebungen';
import { kg, tonnen, zahl } from '../kern/format';
import type { Bonus, Stand } from '../kern/level';
import { eintragKg } from '../kern/statistik';
import type { Training } from '../kern/typen';
import { Dehn, Icon, Karte, Reihe, T, geschafft } from './basis';
import { Auftritt, FEDER, Feier, Plopp, WEICH, ruhig, useDran, useZaehler } from './bewegung';
import { HantelBau } from './hantel';
import { F } from './stil';

/** Große Übungen bekommen große Scheiben, jede Übung eine */
const platte = (anteil: number) => (anteil >= 0.28 ? 25 : anteil >= 0.2 ? 20 : anteil >= 0.13 ? 15 : anteil >= 0.07 ? 10 : anteil >= 0.03 ? 5 : 2.5);
export interface Schritt { name: string; kg: number; bis: number; platte: number }
/** Die Übungen nach bewegtem Gewicht. Ab der achten zusammengefasst, damit die Hantel nicht überläuft. */
export function schritte(t: Training): Schritt[] {
  const roh = t.eintraege.map((e) => ({ name: e.fremd ?? uebung(e.uebung).name, kg: eintragKg(e, t.koerper) })).filter((x) => x.kg > 0).sort((a, b) => b.kg - a.kg), alle = roh.reduce((a, x) => a + x.kg, 0), kurz = roh.length > 8 ? [...roh.slice(0, 7), { name: `${roh.length - 7} weitere`, kg: roh.slice(7).reduce((a, x) => a + x.kg, 0) }] : roh;
  let bis = 0; return kurz.map((x) => { bis += x.kg; return { ...x, bis, platte: platte(x.kg / alle) }; }).map((x, i, a) => ({ ...x, platte: Math.min(x.platte, i ? a[i - 1].platte : 25) }));
}
export const taktVon = (n: number) => Math.max(270, Math.min(480, 2600 / Math.max(1, n)));

/** Oben im Abschluss: Jede Übung legt eine Scheibe auf, dabei zählen die Kilos hoch. Danach rutscht alles an seinen Platz. */
export function Buehne({ t, titel, gesamt, laeuft, fertig, lob }: { t: Training; titel: string; gesamt: number; /** gerade im Aufbau */ laeuft: boolean; fertig: () => void; lob: string }) {
  const { height } = useWindowDimensions(), still = ruhig(), plan = useMemo(() => schritte(t), [t]), takt = taktVon(plan.length), [i, setI] = useState(laeuft && !still ? 0 : plan.length), p = useSharedValue(laeuft && !still ? 1 : 0);
  useEffect(() => { if (!laeuft) { setI(plan.length); p.value = withSpring(0, { duration: 700, dampingRatio: 0.88 }); return; } if (i >= plan.length) { const h = setTimeout(fertig, plan.length ? 750 : 500); return () => clearTimeout(h); } const h = setTimeout(() => setI(i + 1), i ? takt : 550); return () => clearTimeout(h); }, [i, laeuft]);
  const ort = useAnimatedStyle(() => ({ transform: [{ translateY: p.value * height * 0.17 }, { scale: 1 + p.value * 0.06 }] })), s = plan[i - 1], n = useZaehler(i >= plan.length ? gesamt : s?.bis ?? 0, takt * 0.95), fest = !laeuft;
  return <Animated.View style={[{ gap: 18 }, ort]}>
    <View accessible accessibilityLabel={`${titel}, ${zahl(gesamt)} Kilogramm bewegt`} style={{ alignItems: 'center', gap: 2 }}><T art="unter" f={F.text2}>{titel}</T><T rund zahlen testID="kilos" numberOfLines={1} adjustsFontSizeToFit style={{ fontSize: 56, lineHeight: 64, fontWeight: '700' }}>{zahl(n)} kg</T>
      <View style={{ height: 24, justifyContent: 'center' }}><Auftritt key={fest ? 'lob' : i} von={10}><T f={F.text2} mitte numberOfLines={1}>{fest ? lob : s ? `${s.name}  +${zahl(s.kg)} kg` : ' '}</T></Auftritt></View></View>
    <HantelBau name="Hantel mit einer Scheibe je Übung" platten={plan.slice(0, i).map((x) => x.platte)} raum={plan.map((x) => x.platte)} hoehe={112} nach={0} spuerbar={laeuft} />
  </Animated.View>;
}

/** Levelkarte: füllt sich vom alten Stand aus. Beim Aufstieg läuft der Balken voll, die Hantel bekommt ihre neue Scheibe. */
export function LevelKarte({ vor, nach, zu, boni, neu }: { vor: Stand; nach: Stand; zu: number; boni: Bonus[]; neu: boolean }) {
  const auf = nach.level > vor.level, still = ruhig(), dran = useDran(), [oben, setOben] = useState(!neu || !auf || still), w = useSharedValue(neu && !still ? vor.anteil : nach.anteil), puls = useSharedValue(1);
  useEffect(() => {
    if (!dran || !neu || still) return;
    if (!auf) { w.value = withDelay(350, withTiming(nach.anteil, { duration: 1100, easing: WEICH })); return; }
    w.value = withDelay(350, withSequence(withTiming(1, { duration: 900, easing: WEICH }), withDelay(260, withTiming(0, { duration: 0 })), withTiming(nach.anteil, { duration: 700, easing: WEICH })));
    const h = setTimeout(() => { setOben(true); geschafft(); puls.value = withSequence(withTiming(1.05, { duration: 140 }), withSpring(1, FEDER)); }, 1280); return () => clearTimeout(h);
  }, [dran]);
  const breite = useAnimatedStyle(() => ({ width: `${w.value * 100}%`, minWidth: w.value > 0 ? 8 : 0 })), hantel = useAnimatedStyle(() => ({ transform: [{ scale: puls.value }] })), st = oben ? nach : vor;
  return <Karte style={{ gap: 14 }}><Reihe>{auf && oben && neu ? <Plopp><T art="kopf" f={F.akzent} testID="level-neu">Neues Level: {nach.level}</T></Plopp> : <T art="kopf">{auf && oben ? 'Neues Level: ' : 'Level '}{st.level}</T>}<Dehn /><T art="unter" f={F.text2} zahlen>+{tonnen(zu)}</T></Reihe>
    <View><Feier an={auf && oben && neu} /><Animated.View style={hantel}><HantelBau kg={st.hantel} hoehe={92} spuerbar={neu} /></Animated.View></View>
    <View accessibilityRole="progressbar" accessibilityLabel="Level" accessibilityValue={{ min: 0, max: 100, now: Math.round(nach.anteil * 100) }} style={{ height: 8, borderRadius: 4, backgroundColor: F.feld2, overflow: 'hidden' }}><Animated.View style={[{ height: 8, borderRadius: 4, backgroundColor: F.akzent }, breite]} />{!auf && <View style={{ position: 'absolute', left: 0, width: `${vor.anteil * 100}%`, height: 8, borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.38)' }} />}</View>
    <T art="unter" f={F.text2}>Noch {tonnen(st.rest)} bis Level {st.level + 1}</T>
    {boni.map((x, i) => <Auftritt key={x.name} nach={(auf ? 1500 : 900) + i * 160} von={10}><Reihe><Icon z="haken" g={16} f={F.akzent} dick="semibold" /><T art="unter" style={{ flex: 1 }}>{x.name}</T><T art="unter" f={F.text2} zahlen>+{kg(x.kg / 1000)} t extra</T></Reihe></Auftritt>)}</Karte>;
}
