import { useRouter } from 'expo-router';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { GERAETNAME, MUSKELNAME, uebung } from '../daten/uebungen';
import type { Lauf, PlanZeile, Profil, Gym, Training } from '../kern/typen';
import { useBestand } from '../dienste/speicher';
import { koerperKg } from '../kern/bestand';
import { kcalText } from '../kern/energie';
import { kg as kgText, zahl } from '../kern/format';
import { mitGewicht, vorschlag } from '../kern/gewicht';
import { eigener, type SportName } from '../kern/sport';
import type { Zeile as PZ } from '../kern/plan';
import { Icon, T, Zaehl, Zeile, type Zeichen } from './basis';
import { Bild } from './clip';
import { F } from './stil';

/** Überlappende Standbilder der Übungen */
export const Reihenbild = ({ zeilen, g = 78, max = 5 }: { zeilen: PlanZeile[]; g?: number; max?: number }) => <View style={{ flexDirection: 'row', justifyContent: 'space-between' }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>{zeilen.slice(0, max).map((z, i) => <View key={i} style={{ flex: 1, alignItems: 'center' }}><Bild id={z.uebung} g={g} /></View>)}</View>;
export const Kachel = ({ id, g = 56 }: { id: string; g?: number }) => <View style={{ width: g, height: g, borderRadius: 14, borderCurve: 'continuous', backgroundColor: F.feld, alignItems: 'center', justifyContent: 'center' }}><Bild id={id} g={g - 6} /></View>;
const SPORTZEICHEN: Record<SportName, Zeichen> = { Laufen: 'lauf', Radfahren: 'rad2', Schwimmen: 'schwimmen', Tennis: 'tennis', Squash: 'squash', Fußball: 'fussball', Wandern: 'wandern', Gehen: 'gehen', Badminton: 'badminton', Padel: 'padel', Tischtennis: 'tischtennis', Basketball: 'basketball', Volleyball: 'volleyball', Handball: 'handball', Hockey: 'hockey', Rudern: 'rudern', Crosstrainer: 'crosstrainer', HIIT: 'hiit', Klettern: 'klettern', Kampfsport: 'kampf', Boxen: 'boxen', Yoga: 'yoga', Pilates: 'pilates', Tanzen: 'tanzen', Golf: 'golf', Skifahren: 'ski', Snowboard: 'snowboard', Eislaufen: 'eis' };
export const sportZeichen = (art: string): Zeichen => SPORTZEICHEN[art as SportName] ?? 'sport';
export const sportText = (l: Lauf) => [l.km > 0 && `${kgText(Math.round(l.km * 10) / 10)} km`, l.minuten > 0 && `${l.minuten} Min.`].filter(Boolean).join(' · ');
export const artText = (id: string) => { const u = uebung(id); return `${MUSKELNAME[u.haupt[0]]} · ${GERAETNAME[u.geraet]}`; };
export function gewichtText(id: string, trainings: Training[], gym: Gym, p: Profil, jetzt: number) { const u = uebung(id), v = vorschlag(id, trainings, gym, p, jetzt); return { v, text: mitGewicht(u) ? `${kgText(v.kg)} kg` : 'Körpergewicht' }; }
export function PlanUebung({ z, gym, trainings, profil, jetzt, onPress }: { z: PZ; gym: Gym; trainings: Training[]; profil: Profil; jetzt: number; onPress: () => void }) {
  const u = uebung(z.uebung), { v, text } = gewichtText(z.uebung, trainings, gym, profil, jetzt);
  return <Zeile links={<Kachel id={u.id} />} titel={u.name} unter={`${z.saetze} × ${v.wdh[0]} bis ${v.wdh[1]}${u.zeit ? ' Sek.' : ''}${z.statt ? ` · statt ${uebung(z.statt).name}` : ''}`} rechts={mitGewicht(u) ? <T zahlen fett f={F.text}>{text}</T> : undefined} pfeil={false} onPress={onPress} />;
}
export const Marke = ({ z, text, f = F.text2, style }: { z: Zeichen; text: string; f?: string; style?: StyleProp<ViewStyle> }) => <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 6 }, style]}><Icon z={z} g={16} f={f} /><T art="unter" f={f} numberOfLines={1}>{text}</T></View>;
/** wert als Zahl zählt hoch, form macht den Text daraus */
export const Zahl = ({ wert, name, style, form = (n) => zahl(n) }: { wert: string | number; form?: (n: number) => string; name: string; style?: StyleProp<ViewStyle> }) => <View accessible style={[{ flex: 1, gap: 2 }, style]}>{typeof wert === 'number' ? <Zaehl wert={wert} form={form} art="titel2" rund numberOfLines={1} adjustsFontSizeToFit /> : <T art="titel2" zahlen rund numberOfLines={1} adjustsFontSizeToFit>{wert}</T>}<T art="fuss" f={F.text2}>{name}</T></View>;
/** Einträge von Hand lassen sich antippen und ändern, gemessene nicht */
export function SportZeile({ l, unter }: { l: Lauf; unter: string }) { const r = useRouter(), b = useBestand(); return <Zeile z={sportZeichen(l.art)} zf={F.linie1} titel={l.art} unter={[unter, sportText(l)].filter(Boolean).join(' · ')} wert={kcalText(l, koerperKg(b))} onPress={eigener(l) ? () => r.push({ pathname: '/sport', params: { id: l.id } }) : undefined} />; }
