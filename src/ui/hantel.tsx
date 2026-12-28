import { useId } from 'react';
import Svg, { Circle, Defs, G, LinearGradient, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';
import { kg as kgText } from '../kern/format';
import { scheiben } from '../kern/gewicht';
import { F, SCHRIFT } from './stil';

/** Farben nach den Wettkampfscheiben: hell, Grund, dunkel, Schrift */
const FARBE: Record<string, [string, string, string, string]> = {
  25: ['#E2505B', '#C3202F', '#7E0F1B', '#FFF'], 20: ['#4F82EA', '#2459C9', '#123482', '#FFF'], 15: ['#FFD75A', '#F5B80E', '#A67703', '#1C1400'], 10: ['#3FB56C', '#1E8A4A', '#0C4F28', '#FFF'],
  5: ['#FFFFFF', '#E4E2DA', '#96938A', '#1C1C1E'], 2.5: ['#777B85', '#4A4D53', '#24262A', '#FFF'], 1.25: ['#C2C5CC', '#8B8E94', '#4C4F55', '#111'], 50: ['#FFE9A8', '#D9A93A', '#7E5A12', '#2A1C00'],
};
const MASS: Record<string, [number, number]> = { 25: [96, 15], 20: [96, 13], 15: [86, 11.5], 10: [71, 10], 5: [52, 8], 2.5: [43, 6.5], 1.25: [35, 5] };

/** Langhantel von der Seite, beladen mit echten Scheiben */
export function Hantel({ kg, stange = 20, breite = '100%', hoehe = 96 }: { kg: number; stange?: number; breite?: number | `${number}%`; hoehe?: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, ''), s = scheiben(kg, stange), arten = [...new Set(s)], kurz = stange === 10;
  const huelse = Math.max(kurz ? 44 : 62, s.reduce((a, p) => a + MASS[p][1] + 1.5, 0) + 12), griff = kurz ? 130 : 200, W = griff + 2 * huelse + 20, M = W / 2, H = 100;
  let x = 0; const je = s.map((p) => { const r = { p, x, h: MASS[p][0], w: MASS[p][1] }; x += r.w + 1.5; return r; });
  return <Svg width={breite} height={hoehe} viewBox={`0 0 ${W} ${H}`} accessibilityLabel={`Hantel mit ${kgText(kg)} Kilogramm`}>
    <Defs>
      <LinearGradient id={id + 's'} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#8E9097" /><Stop offset="0.28" stopColor="#F4F5F7" /><Stop offset="0.55" stopColor="#A9ABB2" /><Stop offset="1" stopColor="#4C4E54" /></LinearGradient>
      {arten.map((p) => { const [a, b, c] = FARBE[p]; return <LinearGradient key={p} id={`${id}p${String(p).replace('.', '_')}`} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={c} /><Stop offset="0.12" stopColor={b} /><Stop offset="0.3" stopColor={a} /><Stop offset="0.52" stopColor={b} /><Stop offset="1" stopColor={c} /></LinearGradient>; })}
    </Defs>
    <Rect x={M - griff / 2 - 6} y={47.5} width={griff + 12} height={5} fill={`url(#${id}s)`} />
    {[-1, 1].map((d) => <Rect key={d} x={M + d * griff * 0.29 - griff * 0.13} y={47.5} width={griff * 0.26} height={5} fill="#000" opacity={0.14} />)}
    {[1, -1].map((r) => <G key={r} transform={r === 1 ? undefined : `translate(${W} 0) scale(-1 1)`}>
      <Rect x={M + griff / 2 + 4} y={45.5} width={huelse} height={9} rx={2} fill={`url(#${id}s)`} />
      <Rect x={M + griff / 2} y={41} width={5} height={18} rx={2} fill={`url(#${id}s)`} />
      {je.map((q, i) => <G key={i}><Rect x={M + griff / 2 + 6 + q.x} y={50 - q.h / 2} width={q.w} height={q.h} rx={Math.min(3.2, q.w / 3)} fill={`url(#${id}p${String(q.p).replace('.', '_')})`} /><Rect x={M + griff / 2 + 6 + q.x + q.w - 1.6} y={50 - q.h / 2 + 3} width={1} height={q.h - 6} rx={0.5} fill="#000" opacity={0.22} /></G>)}
      {s.length > 0 && <Rect x={M + griff / 2 + 7 + x} y={43} width={5} height={14} rx={2} fill={`url(#${id}s)`} />}
    </G>)}
  </Svg>;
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
