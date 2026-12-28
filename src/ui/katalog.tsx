import { Stack, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GERAETNAME, MUSKELN, MUSKELNAME, UEBUNGEN } from '../daten/uebungen';
import { useBestand } from '../dienste/speicher';
import { gymVon } from '../kern/bestand';
import { suche } from '../kern/suche';
import type { Muskel } from '../kern/typen';
import { Icon, Leer, Reihe, Rund, T, Tipp, Zeile } from './basis';
import { Kachel, artText } from './bausteine';
import { F, RAND, SCHRIFT, TEXT, WEB } from './stil';

/** Übungsliste mit Suche. Dient zum Stöbern und zum Auswählen. */
export function Katalog({ titel, ohne = [], onWahl }: { titel: string; ohne?: string[]; onWahl?: (id: string) => void }) {
  const [q, setQ] = useState(''), [m, setM] = useState<Muskel | null>(null), [hier, setHier] = useState(false), b = useBestand(), r = useRouter(), { top, bottom } = useSafeAreaInsets(), gym = gymVon(b);
  const zuletzt = useMemo(() => new Set(b.trainings.slice(-20).flatMap((t) => t.eintraege.map((e) => e.uebung))), [b.trainings]);
  const l = useMemo(() => suche(UEBUNGEN, q, { muskel: m, gym: hier ? gym : null, ohne, zuletzt }), [q, m, hier, gym, ohne.join(), zuletzt]);
  const Chip = ({ t, an, onPress }: { t: string; an: boolean; onPress: () => void }) => <Tipp accessibilityState={{ selected: an }} accessibilityLabel={t} onPress={onPress} hitSlop={4} style={{ height: 36, borderRadius: 18, paddingHorizontal: 14, justifyContent: 'center', backgroundColor: an ? F.text : F.karte }}><T art="unter" fett={an} f={an ? '#000' : F.text}>{t}</T></Tipp>;
  return <View style={{ flex: 1, backgroundColor: F.grund, paddingTop: WEB ? top + 14 : top + 56 }}>
    <Stack.Screen options={{ title: titel, headerShown: !WEB }} />
    {WEB && <Reihe style={{ paddingHorizontal: RAND, paddingBottom: 10 }}><View style={{ transform: [{ scaleX: -1 }] }}><Rund glas z="weiter" name="Zurück" onPress={() => (r.canGoBack() ? r.back() : r.replace('/'))} /></View><T art="kopf" mitte style={{ flex: 1 }}>{titel}</T><View style={{ width: 44 }} /></Reihe>}
    <View style={{ paddingHorizontal: RAND }}><Reihe style={{ backgroundColor: F.karte, borderRadius: 22, paddingHorizontal: 14, height: 44 }} luft={8}><Icon z="suche" g={18} f={F.text2} /><TextInput testID="suche" accessibilityLabel="Übung suchen" value={q} onChangeText={setQ} placeholder="Übung, Muskel oder Gerät" placeholderTextColor={F.text2} autoCorrect={false} keyboardAppearance="dark" returnKeyType="search" clearButtonMode="while-editing" selectionColor={F.akzent} style={[TEXT.text, { lineHeight: undefined, flex: 1, color: F.text, fontFamily: SCHRIFT, outlineStyle: 'none' } as object]} /></Reihe></View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0 }} contentContainerStyle={{ padding: RAND, paddingVertical: 12, gap: 8 }}><Chip t={`Geht in ${gym.name}`} an={hier} onPress={() => setHier(!hier)} />{MUSKELN.map((x) => <Chip key={x} t={MUSKELNAME[x]} an={m === x} onPress={() => setM(m === x ? null : x)} />)}</ScrollView>
    <FlatList data={l} keyExtractor={(u) => u.id} keyboardDismissMode="on-drag" keyboardShouldPersistTaps="handled" initialNumToRender={12} contentContainerStyle={{ paddingBottom: bottom + 32 }} ItemSeparatorComponent={() => <View style={{ height: 0.5, backgroundColor: F.linie, marginLeft: 84 }} />}
      ListEmptyComponent={<Leer z="suche" titel="Nichts gefunden" text={hier ? 'Schalte den Gym-Filter aus oder such nach etwas anderem.' : `Such zum Beispiel nach „Rücken“ oder „${GERAETNAME.kabel}“.`} />}
      renderItem={({ item: u }) => <Zeile testID={`u-${u.id}`} links={<Kachel id={u.id} />} titel={u.name} unter={artText(u.id)} pfeil={false} onPress={() => (onWahl ? onWahl(u.id) : r.push({ pathname: '/uebung/[id]', params: { id: u.id } }))} rechts={onWahl && <Rund z="info" name={`${u.name} ansehen`} g={36} grund="transparent" f={F.text2} onPress={() => r.push({ pathname: '/uebung/[id]', params: { id: u.id } })} />} />} />
  </View>;
}
