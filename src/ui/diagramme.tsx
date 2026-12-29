import { useId, useState, type ReactNode } from 'react';
import { View, type GestureResponderEvent } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { zahl } from '../kern/format';
import type { Punkt } from '../kern/statistik';
import { TAG, datumKurz, plusTage, tagKey, tageZwischen, wochenbeginn } from '../kern/zeit';
import { tick } from './basis';
import { Aufdecken, Saeule } from './bewegung';
import { F, SCHRIFT } from './stil';

/** Misst die Breite und meldet, wo der Finger ist */
function Flaeche({ h, onX, name, children, ueber, waechst }: { /** Teile über der Zeichnung */ ueber?: (w: number) => ReactNode; /** von links aufdecken */ waechst?: boolean; h: number; onX?: (x: number, w: number) => void; name: string; children: (w: number) => ReactNode }) {
  const [w, setW] = useState(0), f = (e: GestureResponderEvent) => onX?.(e.nativeEvent.locationX, w);
  return <View accessible accessibilityRole="image" accessibilityLabel={name} style={{ height: h }} onLayout={(e) => setW(e.nativeEvent.layout.width)} {...(onX ? { onStartShouldSetResponder: () => true, onResponderGrant: f, onResponderMove: f, onResponderTerminationRequest: () => true } : {})}>
    {w > 0 && <View pointerEvents="none">{waechst ? <Aufdecken b={w}><Svg width={w} height={h}>{children(w)}</Svg></Aufdecken> : <Svg width={w} height={h}>{children(w)}</Svg>}{ueber?.(w)}</View>}</View>;
}
const Schrift = ({ x, y, a = 'start', f = F.text2, children }: { x: number; y: number; a?: 'start' | 'middle' | 'end'; f?: string; children: string }) => <SvgText x={x} y={y} fontSize={11} fontFamily={SCHRIFT} textAnchor={a} fill={f}>{children}</SvgText>;
/** Runde Achsenwerte */
export function stufen(min: number, max: number, n = 3): number[] {
  const roh = Math.max(1e-6, max - min) / n, z = 10 ** Math.floor(Math.log10(roh)), s = [1, 2, 2.5, 5, 10].map((x) => x * z).find((x) => x >= roh) ?? roh, out: number[] = [];
  for (let v = Math.floor(min / s) * s; ; v += s) { out.push(Math.round(v * 1000) / 1000); if (v >= max - 1e-9 || out.length > 12) break; } return out;
}

/** Kraftverlauf mit Prognose. Gestrichelt heißt geschätzt. */
export function Linie({ punkte, ausblick, wahl, onWahl, h = 220 }: { punkte: Punkt[]; ausblick: { t: number; wert: number; unsicher: number }[]; wahl: number | null; onWahl: (i: number) => void; h?: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, ''), alle = [...punkte.map((p) => p.wert), ...ausblick.flatMap((a) => [a.wert - a.unsicher, a.wert + a.unsicher])], lo = Math.min(...alle), hi = Math.max(...alle), y = stufen(Math.max(0, lo - (hi - lo) * 0.1 - 1), hi + 1);
  const t0 = punkte[0].t, t1 = Math.max(ausblick.at(-1)?.t ?? 0, punkte.at(-1)!.t, t0 + 7 * TAG), L = 8, RR = 40, O = 12, U = 24;
  const X = (t: number, w: number) => L + ((t - t0) / (t1 - t0)) * (w - L - RR), Y = (v: number) => O + (1 - (v - y[0]) / (y[y.length - 1] - y[0])) * (h - O - U);
  return <Flaeche waechst h={h} name={`Verlauf von ${zahl(punkte[0].wert)} auf ${zahl(punkte.at(-1)!.wert)} kg`} onX={(x, w) => { let b = 0; punkte.forEach((p, i) => { if (Math.abs(X(p.t, w) - x) < Math.abs(X(punkte[b].t, w) - x)) b = i; }); if (b !== wahl) { tick(); onWahl(b); } }}>{(w) => {
    const pf = (a: { t: number; wert: number }[]) => a.map((p, i) => `${i ? 'L' : 'M'}${X(p.t, w).toFixed(1)} ${Y(p.wert).toFixed(1)}`).join(''), z = wahl !== null ? punkte[wahl] : null;
    return <>
      <Defs><LinearGradient id={id} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={F.linie1} stopOpacity={0.28} /><Stop offset="1" stopColor={F.linie1} stopOpacity={0} /></LinearGradient></Defs>
      {y.map((v) => <Line key={v} x1={0} x2={w - RR + 6} y1={Y(v)} y2={Y(v)} stroke={F.linie} strokeWidth={0.7} />)}{y.map((v) => <Schrift key={'t' + v} x={w} y={Y(v) + 4} a="end">{zahl(v, 1)}</Schrift>)}
      {ausblick.length > 1 && <Path d={pf(ausblick.map((a) => ({ t: a.t, wert: a.wert + a.unsicher }))) + pf([...ausblick].reverse().map((a) => ({ t: a.t, wert: a.wert - a.unsicher }))).replace('M', 'L') + 'Z'} fill={F.linie1} opacity={0.12} />}
      {punkte.length > 1 && <Path d={`${pf(punkte)}L${X(punkte.at(-1)!.t, w)} ${h - U}L${X(t0, w)} ${h - U}Z`} fill={`url(#${id})`} />}
      <Path d={pf(punkte)} stroke={F.linie1} strokeWidth={2.4} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      {ausblick.length > 1 && <Path d={pf(ausblick)} stroke={F.linie1} strokeWidth={2} strokeDasharray="2 6" strokeLinecap="round" fill="none" />}
      {!z && <Circle cx={X(punkte.at(-1)!.t, w)} cy={Y(punkte.at(-1)!.wert)} r={5} fill={F.linie1} stroke={F.karte} strokeWidth={2} />}
      {z && <><Line x1={X(z.t, w)} x2={X(z.t, w)} y1={O} y2={h - U} stroke={F.text2} strokeWidth={1} /><Circle cx={X(z.t, w)} cy={Y(z.wert)} r={6} fill={F.linie1} stroke={F.karte} strokeWidth={2.5} /></>}
      <Schrift x={L} y={h - 6}>{datumKurz(t0)}</Schrift>{ausblick.length > 1 && <Schrift x={X(punkte.at(-1)!.t, w)} y={h - 6} a="middle">heute</Schrift>}<Schrift x={w - RR} y={h - 6} a="end">{datumKurz(t1)}</Schrift>
    </>; }}</Flaeche>;
}
/** Kleiner Verlauf ohne Achsen */
export function Mini({ werte, h = 44 }: { werte: number[]; h?: number }) {
  const lo = Math.min(...werte), hi = Math.max(...werte);
  return <Flaeche waechst h={h} name="Kleiner Verlauf">{(w) => { const x = (i: number) => 4 + (i / Math.max(1, werte.length - 1)) * (w - 10), y = (v: number) => (hi === lo ? h / 2 : 6 + (1 - (v - lo) / (hi - lo)) * (h - 12)); return <><Path d={werte.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join('')} stroke={F.linie1} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" /><Circle cx={x(werte.length - 1)} cy={y(werte.at(-1)!)} r={4} fill={F.linie1} /></>; }}</Flaeche>;
}
/** Säulen. Die letzte ist die laufende Woche. */
export function Saeulen({ werte, namen, wahl, onWahl, h = 180, achse = true, form = (n) => zahl(n) }: { werte: number[]; namen: string[]; wahl?: number | null; onWahl?: (i: number) => void; h?: number; achse?: boolean; form?: (n: number) => string }) {
  const y = achse ? stufen(0, Math.max(1, ...werte)) : [0, Math.max(1, ...werte)], RR = achse ? 40 : 0, U = achse ? 22 : 0, O = achse ? 8 : 2, max = y[y.length - 1], Y = (v: number) => O + (1 - v / max) * (h - O - U);
  const breit = (w: number) => { const s = (w - RR) / werte.length; return { s, b: Math.min(26, s - Math.max(2, s * 0.28)) }; };
  return <Flaeche h={h} ueber={(w) => { const { s, b } = breit(w); return werte.map((v, i) => <Saeule key={werte.length - i} x={i * s + (s - b) / 2} b={b} h={Math.max(v > 0 ? 3 : 0, Y(0) - Y(v))} unten={h - Y(0)} r={Math.min(4, b / 2)} farbe={F.linie1} blass={!(wahl === null || wahl === undefined || wahl === i)} nach={80 + (i / werte.length) * 320} />); }} name={`Säulen, zuletzt ${form(werte.at(-1) ?? 0)}`} onX={onWahl && ((x, w) => { const i = Math.max(0, Math.min(werte.length - 1, Math.floor((x / (w - RR)) * werte.length))); if (i !== wahl) { tick(); onWahl(i); } })}>{(w) => {
    const { s } = breit(w), alle = Math.ceil(werte.length / 5);
    return <>{achse && y.map((v) => <Line key={v} x1={0} x2={w - RR + 4} y1={Y(v)} y2={Y(v)} stroke={F.linie} strokeWidth={0.7} />)}{achse && y.map((v) => <Schrift key={'t' + v} x={w} y={Y(v) + 4} a="end">{form(v)}</Schrift>)}
      {achse && namen.map((n, i) => (werte.length - 1 - i) % alle === 0 ? <Schrift key={'n' + i} x={i * s + s / 2} y={h - 5} a="middle">{n}</Schrift> : null)}</>; }}</Flaeche>;
}
/** Trainingsjahr: eine Spalte je Woche, je heller desto mehr bewegt */
const HEIZ = ['#2C2C2E', '#5C4E0A', '#8F780B', '#C9A70A', '#FFD60A'];
export function Jahr({ tage, jetzt, wochen = 26, }: { tage: Map<string, number>; jetzt: number; wochen?: number }) {
  const start = plusTage(wochenbeginn(jetzt), -(wochen - 1) * 7), werte = [...tage.values()].sort((a, b) => a - b), q = (p: number) => werte[Math.floor(p * (werte.length - 1))] ?? 0, stufe = (v: number) => (!v ? 0 : v <= q(0.25) ? 1 : v <= q(0.5) ? 2 : v < q(0.85) ? 3 : 4), n = tageZwischen(start, jetzt) + 1;
  const [w, setW] = useState(320), z = w / wochen, h = z * 7;
  return <View onLayout={(e) => setW(e.nativeEvent.layout.width)}><Flaeche waechst h={h} name={`${werte.length} Trainingstage in ${wochen} Wochen`}>{() => Array.from({ length: n }, (_, i) => { const k = tagKey(plusTage(start, i)), v = tage.get(k) ?? 0; return <Rect key={k} x={Math.floor(i / 7) * z + 1} y={(i % 7) * z + 1} width={z - 2} height={z - 2} rx={(z - 2) * 0.28} fill={HEIZ[stufe(v)]} />; })}</Flaeche></View>;
}
