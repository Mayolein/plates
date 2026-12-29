import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { setze } from '../dienste/speicher';
import { pruefe } from '../kern/bestand';
import type { Profil } from '../kern/typen';
import { Knopf, Liste, Segment, T, Zeile } from '../ui/basis';
import { Aufteilung, ProfilFelder, profilOk, vorlage, zuProfil, type Entwurf } from '../ui/profil';
import { HantelBau } from '../ui/hantel';
import { F, RAND } from '../ui/stil';

/** Nur in der Browser-Vorschau gesetzt, siehe werkzeug/vorschau.mjs */
const beispiel = (globalThis as { __BEISPIEL?: () => unknown }).__BEISPIEL;
const TAGE: [2 | 3 | 4, string][] = [[2, 'Zweimal Ganzkörper'], [3, 'Oben, unten, Ganzkörper'], [4, 'Zweimal oben, zweimal unten']];
export default function Start() {
  const { top, bottom } = useSafeAreaInsets(), [s, setS] = useState(0), [e, setE] = useState<Entwurf>(vorlage());
  const weiter = () => { if (s < 3) setS(s + 1); else setze(() => ({ profil: zuProfil(e) as Profil })); };
  return <View style={{ flex: 1, backgroundColor: F.grund, paddingTop: top }}>
    <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ padding: RAND, paddingTop: 40, paddingBottom: 140, gap: 24, flexGrow: 1 }}>
      {s === 0 && <View style={{ flex: 1, justifyContent: 'center', gap: 28, minHeight: 480 }}><HantelBau kg={140} hoehe={130} takt={220} nach={400} spuerbar /><View style={{ gap: 10, paddingHorizontal: 12 }}><T art="gross" mitte>Leg auf.</T><T mitte f={F.text2}>Dein Plan passt sich an: an dich, an dein Gym und an jede Pause.</T></View></View>}
      {s === 1 && <><Kopf t="Über dich" u="Damit die Startgewichte und dein Kalorienbedarf passen. Alles bleibt auf deinem iPhone." /><ProfilFelder e={e} setE={setE} teil="koerper" /></>}
      {s === 2 && <><Kopf t="Wie oft trainierst du?" u="Du kannst das jederzeit ändern." /><Liste>{TAGE.map(([n, t]) => <Zeile key={n} titel={`${n} Tage pro Woche`} unter={e.split ? 'Push, Pull, Beine im Wechsel' : t} haken={e.tage === n} onPress={() => setE({ ...e, tage: n })} />)}</Liste><View style={{ gap: 8 }}><T art="titel3" style={{ paddingHorizontal: 4 }}>Aufteilung</T><Aufteilung p={e} onWert={(split) => setE({ ...e, split })} /></View><View style={{ gap: 8 }}><T art="titel3" style={{ paddingHorizontal: 4 }}>Ziel</T><Segment name="Ziel" wert={e.ziel} onWert={(ziel) => setE({ ...e, ziel })} wahl={[{ w: 'aufbau', t: 'Aufbauen' }, { w: 'halten', t: 'Halten' }, { w: 'abnehmen', t: 'Abnehmen' }]} /></View></>}
      {s === 3 && <><Kopf t="Wie viel Erfahrung hast du?" u="Daraus kommen nur die ersten Gewichte. Nach dem ersten Satz passt die App alles an." /><Liste>{([[0, 'Neu dabei', 'Unter 6 Monaten'], [1, 'Etwas Erfahrung', '6 Monate bis 2 Jahre'], [2, 'Lange dabei', 'Über 2 Jahre']] as const).map(([n, t, u]) => <Zeile key={n} titel={t} unter={u} haken={e.erfahrung === n} onPress={() => setE({ ...e, erfahrung: n })} />)}</Liste><T art="fuss" f={F.text2} style={{ paddingHorizontal: 16 }}>Die App ersetzt keine ärztliche Beratung. Bei Schmerzen oder Vorerkrankungen frag bitte vorher nach.</T></>}
    </ScrollView>
    <View style={{ position: 'absolute', left: RAND, right: RAND, bottom: Math.max(20, bottom), gap: 4 }}><Knopf testID="weiter" titel={s === 0 ? "Los geht's" : s === 3 ? 'Fertig' : 'Weiter'} aus={s === 1 && !profilOk(e)} onPress={weiter} />{s === 0 && beispiel && <Knopf art="text" testID="beispiel" titel="Mit Beispieldaten ansehen" onPress={() => { const b = pruefe(beispiel()); if (b) setze(() => b); }} />}{s > 0 && <Knopf art="text" titel="Zurück" onPress={() => setS(s - 1)} />}</View>
  </View>;
}
const Kopf = ({ t, u }: { t: string; u: string }) => <View style={{ gap: 8, paddingHorizontal: 4 }}><T art="gross">{t}</T><T f={F.text2}>{u}</T></View>;
