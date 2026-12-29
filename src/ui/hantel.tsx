import { useEffect, useId, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, G, LinearGradient, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { kg as kgText } from '../kern/format';
import { scheiben } from '../kern/gewicht';
import { aufprall, ruhig, useDran } from './bewegung';
import { F, SCHRIFT } from './stil';

/** Farben nach den Wettkampfscheiben: hell, Grund, dunkel, Schrift */
const FARBE: Record<string, [string, string, string, string]> = {
  25: ['#E2505B', '#C3202F', '#7E0F1B', '#FFF'], 20: ['#4F82EA', '#2459C9', '#123482', '#FFF'], 15: ['#FFD75A', '#F5B80E', '#A67703', '#1C1400'], 10: ['#3FB56C', '#1E8A4A', '#0C4F28', '#FFF'],
  5: ['#FFFFFF', '#E4E2DA', '#96938A', '#1C1C1E'], 2.5: ['#777B85', '#4A4D53', '#24262A', '#FFF'], 1.25: ['#C2C5CC', '#8B8E94', '#4C4F55', '#111'], 50: ['#FFE9A8', '#D9A93A', '#7E5A12', '#2A1C00'],
};
const MASS: Record<string, [number, number]> = { 25: [96, 15], 20: [96, 13], 15: [86, 11.5], 10: [71, 10], 5: [52, 8], 2.5: [43, 6.5], 1.25: [35, 5] };

const farbId = (id: string, p: number) => `${id}p${String(p).replace('.', '_')}`;
const Stahl = ({ id }: { id: string }) => <LinearGradient id={id + 's'} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#8E9097" /><Stop offset="0.28" stopColor="#F4F5F7" /><Stop offset="0.55" stopColor="#A9ABB2" /><Stop offset="1" stopColor="#4C4E54" /></LinearGradient>;
const Lack = ({ id, p }: { id: string; p: number }) => { const [a, b, c] = FARBE[p]; return <LinearGradient id={farbId(id, p)} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={c} /><Stop offset="0.12" stopColor={b} /><Stop offset="0.3" stopColor={a} /><Stop offset="0.52" stopColor={b} /><Stop offset="1" stopColor={c} /></LinearGradient>; };
const Platte = ({ id, p, x }: { id: string; p: number; x: number }) => { const [h, w] = MASS[p]; return <><Rect x={x} y={50 - h / 2} width={w} height={h} rx={Math.min(3.2, w / 3)} fill={`url(#${farbId(id, p)})`} /><Rect x={x + w - 1.6} y={50 - h / 2 + 3} width={1} height={h - 6} rx={0.5} fill="#000" opacity={0.22} /></>; };
const Klemme = ({ id, x }: { id: string; x: number }) => <Rect x={x} y={43} width={5} height={14} rx={2} fill={`url(#${id}s)`} />;
const spiegel = (r: number, W: number) => (r === 1 ? undefined : `translate(${W} 0) scale(-1 1)`);
function masse(s: number[], kurz: boolean, raum = s) {
  const lang = (y: number[]) => y.reduce((a, p) => a + MASS[p][1] + 1.5, 0) + 12, huelse = Math.max(kurz ? 44 : 62, lang(s), lang(raum)), griff = kurz ? 130 : 200, W = griff + 2 * huelse + 20, M = W / 2;
  let x = M + griff / 2 + 6; const je = s.map((p) => { const r = { p, x }; x += MASS[p][1] + 1.5; return r; });
  return { huelse, griff, W, M, je, ende: x + 1 };
}
const Stange = ({ id, m }: { id: string; m: ReturnType<typeof masse> }) => <>
  <Rect x={m.M - m.griff / 2 - 6} y={47.5} width={m.griff + 12} height={5} fill={`url(#${id}s)`} />
  {[-1, 1].map((d) => <Rect key={d} x={m.M + d * m.griff * 0.29 - m.griff * 0.13} y={47.5} width={m.griff * 0.26} height={5} fill="#000" opacity={0.14} />)}
  {[1, -1].map((r) => <G key={r} transform={spiegel(r, m.W)}><Rect x={m.M + m.griff / 2 + 4} y={45.5} width={m.huelse} height={9} rx={2} fill={`url(#${id}s)`} /><Rect x={m.M + m.griff / 2} y={41} width={5} height={18} rx={2} fill={`url(#${id}s)`} /></G>)}</>;
const useKennung = () => useId().replace(/[^a-zA-Z0-9]/g, '');

/** Langhantel von der Seite, beladen mit echten Scheiben. Steht still, zum Beispiel für das Bild zum Teilen. */
export function Hantel({ kg, stange = 20, breite = '100%', hoehe = 96 }: { kg: number; stange?: number; breite?: number | `${number}%`; hoehe?: number }) {
  const id = useKennung(), s = scheiben(kg, stange), m = masse(s, stange === 10);
  return <Svg width={breite} height={hoehe} viewBox={`0 0 ${m.W} 100`} accessibilityLabel={`Hantel mit ${kgText(kg)} Kilogramm`}>
    <Defs><Stahl id={id} />{[...new Set(s)].map((p) => <Lack key={p} id={id} p={p} />)}</Defs><Stange id={id} m={m} />
    {[1, -1].map((r) => <G key={r} transform={spiegel(r, m.W)}>{m.je.map((q, i) => <Platte key={i} id={id} p={q.p} x={q.x} />)}{s.length > 0 && <Klemme id={id} x={m.ende} />}</G>)}
  </Svg>;
}

interface Teil { nr: number; p: number; /** Reihenfolge beim Auflegen, -1 = lag schon */ folge: number }
/**
 * Dieselbe Hantel, aber die Scheiben schieben sich nacheinander auf. Ändert sich das Gewicht, wechseln nur die Scheiben, die sich unterscheiden.
 * platten gibt die Scheiben je Seite direkt vor.
 */
export function HantelBau({ kg = 20, platten, stange = 20, hoehe = 96, takt = 130, nach = 120, spuerbar, name, raum }: { /** so viele Scheiben sollen am Ende passen, damit die Stange nicht mitwächst */ raum?: number[]; kg?: number; platten?: number[]; stange?: number; hoehe?: number; takt?: number; nach?: number; /** Vibration beim Aufprall */ spuerbar?: boolean; name?: string }) {
  const ziel = platten ?? scheiben(kg, stange), folge = ziel.join() + '|' + stange, dran = useDran();
  const [st, setSt] = useState<{ folge: string; n: number; da: Teil[]; weg: { t: Teil; x: number }[]; erste: boolean }>(() => ({ folge, n: ziel.length, da: ziel.map((p, i) => ({ nr: i, p, folge: i })), weg: [], erste: true }));
  if (st.folge !== folge) {
    let gleich = 0; while (gleich < ziel.length && st.da[gleich]?.p === ziel[gleich]) gleich++;
    const alt = masse(st.da.map((t) => t.p), stange === 10); let n = st.n;
    setSt({ folge, erste: false, weg: st.da.slice(gleich).map((t, i) => ({ t, x: alt.je[gleich + i].x })), da: ziel.map((p, i) => (i < gleich ? { ...st.da[i], folge: -1 } : { nr: n++, p, folge: i - gleich })), n });
  }
  const m = masse(st.da.map((t) => t.p), stange === 10, raum), start = st.erste ? nach : st.weg.length ? 110 : 0, neue = st.da.filter((t) => t.folge >= 0).length, vb = `0 0 ${m.W} 100`, id = useKennung();
  return <View accessible accessibilityRole="image" accessibilityLabel={name ?? `Hantel mit ${kgText(kg)} Kilogramm`} style={{ width: '100%', height: hoehe }}>
    <Svg width="100%" height={hoehe} viewBox={vb}><Defs><Stahl id={id} /></Defs><Stange id={id} m={m} /></Svg>
    {st.weg.map(({ t, x }) => <Schieber key={'w' + t.nr} vb={vb} W={m.W} hoehe={hoehe} raus>{(k) => <><Defs><Lack id={k} p={t.p} /></Defs><Platte id={k} p={t.p} x={x} /></>}</Schieber>)}
    {st.da.map((t, i) => <Schieber key={t.nr} vb={vb} W={m.W} hoehe={hoehe} nach={start + Math.max(0, t.folge) * takt} an={dran} stoss={spuerbar ? t.p : 0}>{(k) => <><Defs><Lack id={k} p={t.p} /></Defs><Platte id={k} p={t.p} x={m.je[i].x} /></>}</Schieber>)}
    {ziel.length > 0 && <Schieber key={'k' + folge} vb={vb} W={m.W} hoehe={hoehe} nach={start + neue * takt + 40} an={dran}>{(k) => <><Defs><Stahl id={k} /></Defs><Klemme id={k} x={m.ende} /></>}</Schieber>}
  </View>;
}
/** Ein Teil auf beiden Seiten, das von außen auf die Hülse rutscht */
function Schieber({ vb, W, hoehe, nach = 0, an = true, raus, stoss = 0, children }: { vb: string; W: number; hoehe: number; nach?: number; an?: boolean; raus?: boolean; stoss?: number; children: (id: string) => ReactNode }) {
  const still = ruhig(), id = useKennung(), p = useSharedValue(still ? (raus ? 0 : 1) : raus ? 1 : 0);
  useEffect(() => {
    if (!an) return; p.value = raus ? withTiming(0, { duration: 170 }) : withDelay(nach, withSpring(1, { duration: 420, dampingRatio: 0.86 }));
    if (raus || !stoss || still) return; const t = setTimeout(() => aufprall(stoss), nach + 190); return () => clearTimeout(t);
  }, [an]);
  const re = useAnimatedStyle(() => ({ opacity: interpolate(p.value, [0, 0.35], [0, 1], 'clamp'), transform: [{ translateX: (1 - p.value) * 64 }] })), li = useAnimatedStyle(() => ({ opacity: interpolate(p.value, [0, 0.35], [0, 1], 'clamp'), transform: [{ translateX: (p.value - 1) * 64 }] }));
  return <>{[1, -1].map((r) => <Animated.View key={r} pointerEvents="none" style={[StyleSheet.absoluteFill, r === 1 ? re : li]}><Svg width="100%" height={hoehe} viewBox={vb}>{r === 1 ? children(id + 'r') : <G transform={spiegel(-1, W)}>{children(id + 'l')}</G>}</Svg></Animated.View>)}</>;
}

/** Hantelscheibe von vorne */
export function Scheibe({ kg, g = 64, blass, text }: { kg: number; g?: number; blass?: boolean; text?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, ''), [a, b, c, t] = blass ? ['#3A3A3C', '#2C2C2E', '#1C1C1E', F.text3] : FARBE[kg] ?? FARBE[5], gold = kg === 50 && !blass, wort = text ?? (gold ? 'Gold' : kgText(kg));
  return <Svg width={g} height={g} viewBox="0 0 100 100" accessibilityLabel={gold ? 'Goldene Scheibe' : `Scheibe ${wort}`}>
    <Defs>
      <LinearGradient id={id + 'a'} x1="0.15" y1="0" x2="0.85" y2="1"><Stop offset="0" stopColor={a} /><Stop offset="0.45" stopColor={b} /><Stop offset="1" stopColor={c} /></LinearGradient>
      <LinearGradient id={id + 'b'} x1="0.15" y1="0" x2="0.85" y2="1"><Stop offset="0" stopColor={c} /><Stop offset="0.6" stopColor={b} /><Stop offset="1" stopColor={a} /></LinearGradient>
      <RadialGradient id={id + 'c'} cx="0.38" cy="0.32" r="0.8"><Stop offset="0" stopColor="#FAFAFC" /><Stop offset="0.5" stopColor="#A6A8AF" /><Stop offset="1" stopColor="#55575D" /></RadialGradient>
    </Defs>
    <Circle cx={50} cy={50} r={49} fill={`url(#${id}a)`} />
    <Circle cx={50} cy={50} r={41} fill={`url(#${id}b)`} />
    <Circle cx={50} cy={50} r={39.4} fill={b} />
    <Circle cx={50} cy={50} r={18} fill={`url(#${id}a)`} />
    <Circle cx={50} cy={50} r={10} fill={blass ? '#3A3A3C' : `url(#${id}c)`} />
    <Circle cx={50} cy={50} r={4.6} fill="#0B0B0C" />
    <SvgText x={50} y={28.5} fontSize={wort.length > 4 ? 12 : 16} fontWeight="700" fontFamily={SCHRIFT} textAnchor="middle" fill={t}>{wort}</SvgText>
    <SvgText x={50} y={81} fontSize={9.5} fontWeight="700" letterSpacing={1} fontFamily={SCHRIFT} textAnchor="middle" fill={t} opacity={0.75}>{text ? '' : gold ? '' : 'KG'}</SvgText>
  </Svg>;
}
/** Kleine Scheibe ohne Schrift, für Punkte in der Wochenreihe */
export function Punktscheibe({ g = 28, an, kg = 15 }: { g?: number; an: boolean; kg?: number }) {
  const [a, b, c] = an ? FARBE[kg] : ['#2C2C2E', '#2C2C2E', '#2C2C2E'];
  return <Svg width={g} height={g} viewBox="0 0 28 28"><Circle cx={14} cy={14} r={13.5} fill={b} />{an && <><Circle cx={14} cy={14} r={10.6} fill="none" stroke={c} strokeOpacity={0.5} strokeWidth={1} /><Circle cx={14} cy={14} r={5.2} fill={a} /></>}<Circle cx={14} cy={14} r={2.2} fill={an ? '#0B0B0C' : F.karte} /></Svg>;
}
