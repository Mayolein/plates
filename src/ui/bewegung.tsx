import * as Haptics from 'expo-haptics';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View, useWindowDimensions, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { WEB } from './stil';

/**
 * Alle Bewegungen der App. Regeln: kurz, gefedert, nie im Weg. Man kann immer sofort tippen.
 * Bei "Bewegung reduzieren" steht alles gleich an seinem Platz, das übernimmt Reanimated für with*.
 */
export const FEDER = { duration: 520, dampingRatio: 0.82 }, SCHNELL = { duration: 320, dampingRatio: 0.8 }, WEICH = Easing.out(Easing.cubic);
export const ruhig = useReducedMotion;
/** Spürbarer Aufprall, schwere Scheiben stärker */
export const aufprall = (kg = 10) => { if (!WEB) void Haptics.impactAsync(kg >= 20 ? Haptics.ImpactFeedbackStyle.Heavy : kg >= 5 ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light); };

/** Ist der Teil der Seite schon dran? Zähler, Balken und Diagramme warten darauf. */
const Dran = createContext(true);
export const useDran = () => useContext(Dran);

/* ---------- Auftritt beim Hineinrollen ---------- */
interface Rollen { unten: () => number; hoere: (f: () => void) => () => void }
const RollenKontext = createContext<Rollen | null>(null);
/** Gibt der Rollfläche mit, was die Auftritte darin brauchen */
export function useRollen() {
  const { height } = useWindowDimensions(), st = useRef({ y: 0, h: height, wer: new Set<() => void>() });
  const wert = useMemo<Rollen>(() => ({ unten: () => st.current.y + st.current.h, hoere: (f) => { const w = st.current.wer; w.add(f); return () => { w.delete(f); }; } }), []);
  const melde = useCallback(() => { for (const f of [...st.current.wer]) f(); }, []);
  return { wert, rolle: { scrollEventThrottle: 32, onScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) => { st.current.y = e.nativeEvent.contentOffset.y; melde(); }, onLayout: (e: LayoutChangeEvent) => { st.current.h = e.nativeEvent.layout.height; melde(); } } };
}
export const RollenRahmen = RollenKontext.Provider;

/** Lässt den Inhalt sanft hochkommen. In einer Rollfläche erst, wenn er zu sehen ist. */
export function Auftritt({ children, nach = 0, warte: selbst = false, von = 22, quer = 0, style }: { children: ReactNode; nach?: number; warte?: boolean; von?: number; quer?: number; style?: StyleProp<ViewStyle> }) {
  // Ein Auftritt in einem Auftritt wartet, bis der äußere dran ist
  const warte = !useDran() || selbst, still = useReducedMotion(), rollen = useContext(RollenKontext), [y, setY] = useState<number | null>(null), [dran, setDran] = useState(still && !warte), p = useSharedValue(still && !warte ? 1 : 0), gerollt = useRef(false);
  useEffect(() => {
    if (dran || warte) return; if (!rollen) { setDran(true); return; } if (y === null) return;
    const da = () => y < rollen.unten() - 48; if (da()) { setDran(true); return; } return rollen.hoere(() => { if (da()) { gerollt.current = true; setDran(true); } });
  }, [dran, warte, rollen, y]);
  // Beim Öffnen nacheinander, beim Rollen sofort
  useEffect(() => { if (dran) p.value = withDelay(gerollt.current ? 0 : nach, withSpring(1, FEDER)); }, [dran]);
  // Nie ganz durchsichtig, sonst überspringt VoiceOver den Teil
  const s = useAnimatedStyle(() => ({ opacity: interpolate(p.value, [0, 0.7], [warte ? 0 : 0.02, 1], 'clamp'), transform: [{ translateY: (1 - p.value) * von }, { translateX: (1 - p.value) * quer }] }));
  return <Animated.View onLayout={(e) => setY(e.nativeEvent.layout.y)} style={[style, s]}><Dran.Provider value={dran}>{children}</Dran.Provider></Animated.View>;
}
/** Springt mit einem kleinen Schwung ins Bild */
export function Plopp({ children, nach = 0, style }: { children: ReactNode; nach?: number; style?: StyleProp<ViewStyle> }) {
  const still = useReducedMotion(), dran = useDran(), p = useSharedValue(still ? 1 : 0);
  useEffect(() => { if (dran) p.value = withDelay(nach, withSpring(1, { duration: 480, dampingRatio: 0.58 })); }, [dran]);
  const s = useAnimatedStyle(() => ({ opacity: interpolate(p.value, [0, 0.4], [0.02, 1], 'clamp'), transform: [{ scale: 0.4 + 0.6 * p.value }] }));
  return <Animated.View style={[style, s]}>{children}</Animated.View>;
}
/** Kleiner Hüpfer, wenn sich der Wert ändert: hoch bei mehr, runter bei weniger */
export function Huepf({ wert, children, style }: { wert: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const vor = useRef(wert), p = useSharedValue(0);
  useEffect(() => { const d = Math.sign(wert - vor.current); vor.current = wert; if (d) p.value = withSequence(withTiming(-d, { duration: 70 }), withSpring(0, SCHNELL)); }, [wert]);
  const s = useAnimatedStyle(() => ({ transform: [{ translateY: p.value * 6 }, { scale: 1 + Math.abs(p.value) * 0.06 }] }));
  return <Animated.View style={[style, s]}>{children}</Animated.View>;
}

/** Zählt weich zum Ziel. Startet erst, wenn der Teil der Seite dran ist. */
export function useZaehler(ziel: number, dauer = 900, von = 0): number {
  const still = useReducedMotion(), dran = useDran(), [n, setN] = useState(still ? ziel : von), jetzt = useRef(n);
  useEffect(() => {
    if (!dran || jetzt.current === ziel) return; if (still) { jetzt.current = ziel; setN(ziel); return; }
    const a = jetzt.current, t0 = Date.now(); let id = 0;
    const lauf = () => { const x = Math.min(1, (Date.now() - t0) / dauer), w = x >= 1 ? ziel : a + (ziel - a) * (1 - (1 - x) ** 3); jetzt.current = w; setN(w); if (x < 1) id = requestAnimationFrame(lauf); };
    id = requestAnimationFrame(lauf); return () => cancelAnimationFrame(id);
  }, [ziel, dran, dauer, still]);
  return n;
}

/** Wächst von links auf, für Linien und Kalender */
export function Aufdecken({ b, dauer = 900, children }: { b: number; dauer?: number; children: ReactNode }) {
  const still = useReducedMotion(), dran = useDran(), p = useSharedValue(still ? 1 : 0);
  useEffect(() => { if (dran) p.value = withDelay(120, withTiming(1, { duration: dauer, easing: Easing.inOut(Easing.cubic) })); }, [dran]);
  const s = useAnimatedStyle(() => ({ width: b * p.value }));
  return <Animated.View style={[{ overflow: 'hidden' }, s]}><View style={{ width: b }}>{children}</View></Animated.View>;
}
/** Eine Säule wächst von unten auf ihre Höhe */
export function Saeule({ x, b, h, unten, r, farbe, blass, nach }: { x: number; b: number; h: number; unten: number; r: number; farbe: string; blass: boolean; nach: number }) {
  const still = useReducedMotion(), dran = useDran(), p = useSharedValue(still ? h : 0);
  useEffect(() => { if (dran) p.value = withDelay(nach, withSpring(h, FEDER)); }, [dran, h]);
  const s = useAnimatedStyle(() => ({ height: Math.max(0, p.value) }));
  return <Animated.View style={[{ position: 'absolute', left: x, width: b, bottom: unten, borderTopLeftRadius: r, borderTopRightRadius: r, backgroundColor: farbe, opacity: blass ? 0.4 : 1 }, s]} />;
}

/** Warmes Licht und Magnesiastaub, wenn etwas Großes geschafft ist */
const STAUB = Array.from({ length: 18 }, (_, i) => { const w = (i / 18) * Math.PI * 2 + (i % 3) * 0.2; return { x: Math.cos(w) * (90 + (i % 4) * 24), y: Math.sin(w) * (46 + (i % 3) * 16) - 14, g: 3 + (i % 3) * 1.5, f: i % 3 ? '#FFD60A' : '#FFFFFF' }; });
export function Feier({ an }: { an: boolean }) {
  const still = useReducedMotion(), p = useSharedValue(0);
  useEffect(() => { if (an && !still) p.value = withTiming(1, { duration: 1300, easing: WEICH }); }, [an]);
  const licht = useAnimatedStyle(() => ({ opacity: interpolate(p.value, [0, 0.18, 1], [0, 0.55, 0]), transform: [{ scale: 0.6 + p.value * 0.8 }] }));
  if (!an || still) return null;
  return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
    <Animated.View style={licht}><Svg width={300} height={190} viewBox="0 0 300 190"><Defs><RadialGradient id="feier" cx="0.5" cy="0.5" r="0.5"><Stop offset="0" stopColor="#FFD60A" stopOpacity={0.75} /><Stop offset="1" stopColor="#FFD60A" stopOpacity={0} /></RadialGradient></Defs><Circle cx={150} cy={95} r={95} fill="url(#feier)" /></Svg></Animated.View>
    {STAUB.map((k, i) => <Korn key={i} {...k} p={p} />)}</View>;
}
function Korn({ x, y, g, f, p }: { x: number; y: number; g: number; f: string; p: { value: number } }) {
  const s = useAnimatedStyle(() => ({ opacity: interpolate(p.value, [0, 0.1, 0.6, 1], [0, 1, 0.8, 0]), transform: [{ translateX: x * p.value }, { translateY: y * p.value + 26 * p.value * p.value }, { scale: 1 - p.value * 0.5 }] }));
  return <Animated.View style={[{ position: 'absolute', width: g, height: g, borderRadius: g / 2, backgroundColor: f }, s]} />;
}
