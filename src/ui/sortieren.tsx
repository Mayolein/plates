import { useLayoutEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { Icon, tick } from './basis';
import { F } from './stil';

interface P { keys: string[]; hoehe: number; zeile: (i: number) => ReactNode; onSortiert: (von: number, nach: number) => void; namen: string[] }
/** Liste zum Sortieren am Griff rechts. Für VoiceOver gibt es "Nach oben" und "Nach unten". */
export function Sortierbar({ keys, hoehe, zeile, onSortiert, namen }: P) {
  const von = useSharedValue(-1), dy = useSharedValue(0), folge = keys.join();
  // Erst zurücksetzen, wenn die neue Reihenfolge gezeichnet ist, sonst springt die Zeile kurz zurück
  useLayoutEffect(() => { von.value = -1; dy.value = 0; }, [folge, von, dy]);
  return <View style={{ height: keys.length * hoehe }}>{keys.map((k, i) => <Eins key={k} {...{ i, n: keys.length, hoehe, von, dy, onSortiert }} name={namen[i]}>{zeile(i)}</Eins>)}</View>;
}
function Eins({ i, n, hoehe, von, dy, onSortiert, children, name }: { i: number; n: number; hoehe: number; von: SharedValue<number>; dy: SharedValue<number>; onSortiert: P['onSortiert']; children: ReactNode; name: string }) {
  const fertig = (a: number, b: number) => { if (a !== b) { tick(); onSortiert(a, b); } else { von.value = -1; dy.value = 0; } };
  const ziel = (d: number) => { 'worklet'; return Math.max(0, Math.min(n - 1, von.value + Math.round(d / hoehe))); };
  const pan = Gesture.Pan().minDistance(0).onBegin(() => { von.value = i; dy.value = 0; }).onUpdate((e) => { dy.value = e.translationY; }).onFinalize(() => { if (von.value !== i) return; const z = ziel(dy.value); dy.value = withTiming((z - i) * hoehe, { duration: 140 }, () => { scheduleOnRN(fertig, i, z); }); });
  const stil = useAnimatedStyle(() => {
    if (von.value === i) return { transform: [{ translateY: dy.value }, { scale: 1.02 }], zIndex: 5, backgroundColor: F.feld };
    if (von.value < 0) return { transform: [{ translateY: 0 }, { scale: 1 }], zIndex: 0, backgroundColor: F.karte };
    const z = ziel(dy.value), v = von.value > i && z <= i ? hoehe : von.value < i && z >= i ? -hoehe : 0;
    return { transform: [{ translateY: withSpring(v, { damping: 26, stiffness: 320 }) }, { scale: 1 }], zIndex: 0, backgroundColor: F.karte };
  });
  return <Animated.View style={[{ position: 'absolute', top: i * hoehe, left: 0, right: 0, height: hoehe, flexDirection: 'row', alignItems: 'center' }, stil]}>
    <View style={{ flex: 1 }}>{children}</View>
    <GestureDetector gesture={pan}><View accessible accessibilityRole="adjustable" accessibilityLabel={`${name} verschieben`} accessibilityValue={{ text: `Platz ${i + 1} von ${n}` }} accessibilityActions={[{ name: 'increment', label: 'Nach unten' }, { name: 'decrement', label: 'Nach oben' }]} onAccessibilityAction={(e) => { const z = i + (e.nativeEvent.actionName === 'increment' ? 1 : -1); if (z >= 0 && z < n) onSortiert(i, z); }} testID={`griff-${i}`} style={{ width: 52, height: hoehe, alignItems: 'center', justifyContent: 'center', touchAction: 'none' } as object}><Icon z="griff" g={20} f={F.text3} /></View></GestureDetector>
  </Animated.View>;
}
