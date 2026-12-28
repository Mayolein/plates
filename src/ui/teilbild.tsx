import type { ComponentRef, Ref } from 'react';
import { View } from 'react-native';
import { uebung } from '../daten/uebungen';
import { kg as kgText, zahl } from '../kern/format';
import { satzZahl, type Rekord } from '../kern/statistik';
import type { Muskel, Training } from '../kern/typen';
import { datum } from '../kern/zeit';
import { Reihe, T } from './basis';
import { Hantel } from './hantel';
import { Koerper } from './koerper';
import { F } from './stil';
/** Hochformat 9:16 für Stories */
export function TeilBild({ t, kg, rek, hantel, level, farben, ref }: { t: Training; kg: number; rek?: Rekord; hantel: number; level: number; farben: Partial<Record<Muskel, string>>; ref: Ref<ComponentRef<typeof View>> }) {
  return <View ref={ref} collapsable={false} style={{ width: 360, height: 640, backgroundColor: '#000', padding: 28, justifyContent: 'space-between' }}>
    <View><T allowFontScaling={false} art="unter" f={F.text2}>{datum(t.beginn)}</T><T allowFontScaling={false} art="titel1">{t.name}</T></View>
    <View style={{ flexDirection: 'row', justifyContent: 'space-evenly' }}><Koerper ansicht="v" farben={farben} hoehe={260} /><Koerper ansicht="h" farben={farben} hoehe={260} /></View>
    <View><T allowFontScaling={false} rund zahlen style={{ fontSize: 56, lineHeight: 62, fontWeight: '700' }}>{zahl(kg)} kg</T><T allowFontScaling={false} f={F.text2}>{satzZahl(t)} Sätze in {Math.max(1, Math.round((t.ende - t.beginn) / 60000))} Minuten</T>{rek && <T allowFontScaling={false} f={F.akzent} numberOfLines={1}>Bestwert: {uebung(rek.uebung).name}, {kgText(rek.kg)} kg</T>}</View>
    <Reihe><T allowFontScaling={false} fett>Level {level}</T><View style={{ flex: 1 }}><Hantel kg={hantel} hoehe={56} /></View></Reihe></View>;
}
