import { Image } from 'expo-image';
import { Pressable, View, type GestureResponderEvent } from 'react-native';
import karte from '../../assets/koerper/karte.json';
import { MUSKELNAME } from '../daten/uebungen';
import type { Muskel } from '../kern/typen';
import { KOERPER } from '../daten/medien';

export type Ansicht = 'v' | 'h';
const K = karte as { gruppen: string[]; v: string[]; h: string[] };
/** Welcher Muskel liegt an der Stelle? Mit etwas Spielraum für den Finger. */
export function muskelBei(a: Ansicht, x: number, y: number): Muskel | null {
  const Z = K[a], H = Z.length, B = Z[0].length, cx = Math.floor(x * B), cy = Math.floor(y * H);
  for (let r = 0; r <= 3; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const c = Z[cy + dy]?.[cx + dx]; if (c && c !== '.') return K.gruppen[Number(c)] as Muskel;
  }
  return null;
}
export function Koerper({ ansicht, farben, hoehe, onMuskel }: { ansicht: Ansicht; farben: Partial<Record<Muskel, string>>; hoehe: number; onMuskel?: (m: Muskel) => void }) {
  const breite = hoehe * 0.44, voll = { position: 'absolute', width: breite, height: hoehe } as const, L = KOERPER[ansicht];
  const tipp = (e: GestureResponderEvent) => { const n = e.nativeEvent as typeof e.nativeEvent & { offsetX?: number; offsetY?: number }, m = muskelBei(ansicht, (n.locationX ?? n.offsetX ?? 0) / breite, (n.locationY ?? n.offsetY ?? 0) / hoehe); if (m) onMuskel?.(m); };
  const bild = <View pointerEvents="none" style={{ width: breite, height: hoehe }}>
    <Image source={L.basis} style={voll} />
    {(Object.keys(L.gruppen) as Muskel[]).map((m) => farben[m] ? <Image key={m} source={L.gruppen[m]} style={voll} tintColor={farben[m]} /> : null)}
  </View>;
  const name = `Körper von ${ansicht === 'v' ? 'vorne' : 'hinten'}. ${Object.keys(farben).filter((m) => farben[m as Muskel]).map((m) => MUSKELNAME[m as Muskel]).join(', ')}`;
  return onMuskel ? <Pressable onPress={tipp} accessibilityLabel={name}>{bild}</Pressable> : <View accessible accessibilityLabel={name}>{bild}</View>;
}
