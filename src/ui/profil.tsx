import { TextInput, View } from 'react-native';
import { lies } from '../kern/format';
import type { Profil } from '../kern/typen';
import { Liste, Reihe, Segment, T } from './basis';
import { F, SCHRIFT, TEXT } from './stil';

export type Entwurf = Omit<Profil, 'geburtsjahr' | 'groesse' | 'gewicht'> & { geburtsjahr: string; groesse: string; gewicht: string };
export const vorlage = (p?: Profil | null): Entwurf => (p ? { ...p, geburtsjahr: String(p.geburtsjahr), groesse: String(p.groesse), gewicht: String(p.gewicht).replace('.', ',') } : { name: '', geschlecht: 'x', geburtsjahr: '', groesse: '', gewicht: '', erfahrung: 1, tage: 3, ziel: 'aufbau', alltag: 1 });
const jahrOk = (x: string) => { const n = lies(x), j = new Date().getFullYear(); return n !== null && Number.isInteger(n) && n > j - 100 && n < j - 12; };
const inn = (x: string, a: number, b: number) => { const n = lies(x); return n !== null && n >= a && n <= b; };
export const profilOk = (e: Entwurf) => jahrOk(e.geburtsjahr) && inn(e.groesse, 120, 230) && inn(e.gewicht, 30, 300);
export const zuProfil = (e: Entwurf): Profil | null => (profilOk(e) ? { ...e, name: e.name.trim(), geburtsjahr: lies(e.geburtsjahr)!, groesse: lies(e.groesse)!, gewicht: lies(e.gewicht)! } : null);

const VORSCHLAG = { 2: 'Ganzkörper', 3: 'Gemischt', 4: 'Oben und unten' };
export const Aufteilung = ({ p, onWert }: { p: Pick<Profil, 'tage' | 'split'>; onWert: (x: Profil['split']) => void }) =>
  <Segment name="Aufteilung" wert={p.split ?? 'auto'} onWert={(w) => onWert(w === 'ppl' ? 'ppl' : undefined)} wahl={[{ w: 'auto', t: VORSCHLAG[p.tage] }, { w: 'ppl', t: 'Push, Pull, Beine' }]} />;
export function Feld({ titel, wert, onWert, einheit, zahl, falsch, platz, testID, komma }: { titel: string; wert: string; onWert: (x: string) => void; einheit?: string; zahl?: boolean; komma?: boolean; falsch?: boolean; platz?: string; testID?: string }) {
  return <Reihe style={{ minHeight: 52, paddingHorizontal: 16 }} luft={8}><T style={{ flexShrink: 0 }}>{titel}</T>
    <TextInput testID={testID} accessibilityLabel={titel} value={wert} onChangeText={onWert} keyboardType={komma ? 'decimal-pad' : zahl ? 'number-pad' : 'default'} inputMode={komma ? 'decimal' : zahl ? 'numeric' : 'text'} placeholder={platz} placeholderTextColor={F.text3} maxLength={zahl || komma ? 6 : 60} keyboardAppearance="dark" selectionColor={F.akzent} style={[TEXT.text, { lineHeight: undefined, flex: 1, minWidth: 0, textAlign: 'right', color: falsch ? F.rot : F.text, fontFamily: SCHRIFT, paddingVertical: 12, outlineStyle: 'none' } as object]} />{einheit && <T f={F.text2}>{einheit}</T>}</Reihe>;
}
export function ProfilFelder({ e, setE, teil }: { e: Entwurf; setE: (e: Entwurf) => void; teil: 'koerper' | 'alles' }) {
  return <>
    <Liste><Feld testID="jahr" titel="Geburtsjahr" zahl platz="1995" wert={e.geburtsjahr} falsch={e.geburtsjahr.length >= 4 && !jahrOk(e.geburtsjahr)} onWert={(geburtsjahr) => setE({ ...e, geburtsjahr })} /><Feld testID="groesse" titel="Größe" zahl einheit="cm" platz="180" wert={e.groesse} falsch={e.groesse.length >= 3 && !inn(e.groesse, 120, 230)} onWert={(groesse) => setE({ ...e, groesse })} /><Feld testID="gewicht" titel="Gewicht" komma einheit="kg" platz="75" wert={e.gewicht} falsch={e.gewicht.length >= 2 && !inn(e.gewicht, 30, 300)} onWert={(gewicht) => setE({ ...e, gewicht })} /></Liste>
    <View style={{ gap: 8 }}><T art="titel3" style={{ paddingHorizontal: 4 }}>Geschlecht</T><Segment name="Geschlecht" wert={e.geschlecht} onWert={(geschlecht) => setE({ ...e, geschlecht })} wahl={[{ w: 'm', t: 'Männlich' }, { w: 'w', t: 'Weiblich' }, { w: 'x', t: 'Keine Angabe' }]} /></View>
    <View style={{ gap: 8 }}><T art="titel3" style={{ paddingHorizontal: 4 }}>Alltag</T><Segment name="Alltag" wert={e.alltag} onWert={(alltag) => setE({ ...e, alltag })} wahl={[{ w: 0, t: 'Viel sitzen' }, { w: 1, t: 'Gemischt' }, { w: 2, t: 'Viel laufen' }]} /></View>
    {teil === 'alles' && <View style={{ gap: 8 }}><T art="titel3" style={{ paddingHorizontal: 4 }}>Ziel</T><Segment name="Ziel" wert={e.ziel} onWert={(ziel) => setE({ ...e, ziel })} wahl={[{ w: 'aufbau', t: 'Aufbauen' }, { w: 'halten', t: 'Halten' }, { w: 'abnehmen', t: 'Abnehmen' }]} /></View>}
  </>;
}
