import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Stack, useRouter } from 'expo-router';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Children, Fragment, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type PressableProps, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { F, R, RAND, SCHRIFT, TEXT, WEB, type TextArt } from './stil';

export function T({ art = 'text', f = F.text, fett, mitte, zahlen, rund, style, ...p }: TextProps & { art?: TextArt; f?: string; fett?: boolean; mitte?: boolean; /** Ziffern gleich breit */ zahlen?: boolean; rund?: boolean }) {
  return <Text maxFontSizeMultiplier={1.5} accessibilityRole={art === 'gross' || art.startsWith('titel') ? 'header' : undefined} {...p}
    style={[TEXT[art] as TextStyle, { color: f, fontFamily: rund && !WEB ? 'ui-rounded' : SCHRIFT }, fett && { fontWeight: '600' }, mitte && { textAlign: 'center' }, zahlen && { fontVariant: ['tabular-nums'] }, style]} />;
}

/** SF Symbols auf dem iPhone, Material-Zeichen in der Browser-Vorschau */
const ZEICHEN = {
  heute: ['dumbbell.fill', 'fitness_center'], plan: ['calendar', 'calendar_month'], fortschritt: ['chart.line.uptrend.xyaxis', 'trending_up'], koerper: ['figure.stand', 'accessibility_new'],
  info: ['info.circle', 'info'], weiter: ['chevron.right', 'chevron_right'], runter: ['chevron.down', 'keyboard_arrow_down'], zu: ['xmark', 'close'], haken: ['checkmark', 'check'], plus: ['plus', 'add'], minus: ['minus', 'remove'],
  weg: ['minus.circle.fill', 'do_not_disturb_on'], muell: ['trash', 'delete'], ort: ['mappin.and.ellipse', 'location_on'], rad: ['gearshape', 'settings'], flamme: ['flame.fill', 'local_fire_department'], frost: ['snowflake', 'ac_unit'], herz: ['heart.fill', 'favorite'],
  liste: ['list.bullet', 'format_list_bulleted'], griff: ['line.3.horizontal', 'drag_handle'], tausch: ['arrow.triangle.2.circlepath', 'sync'], suche: ['magnifyingglass', 'search'], teilen: ['square.and.arrow.up', 'ios_share'], pokal: ['trophy.fill', 'trophy'],
  uhr: ['timer', 'timer'], stift: ['slider.horizontal.3', 'tune'], play: ['play.fill', 'play_arrow'], pause: ['pause.fill', 'pause'], lauf: ['figure.run', 'directions_run'], rad2: ['figure.outdoor.cycle', 'directions_bike'], tennis: ['figure.tennis', 'sports_tennis'], sport: ['figure.mixed.cardio', 'exercise'],
  schwimmen: ['figure.pool.swim', 'pool'], squash: ['figure.squash', 'sports_tennis'], fussball: ['figure.soccer', 'sports_soccer'], wandern: ['figure.hiking', 'hiking'], gehen: ['figure.walk', 'directions_walk'], badminton: ['figure.badminton', 'sports_tennis'], padel: ['figure.racquetball', 'sports_tennis'], tischtennis: ['figure.table.tennis', 'sports_tennis'], basketball: ['figure.basketball', 'sports_basketball'], volleyball: ['figure.volleyball', 'sports_volleyball'], handball: ['figure.handball', 'sports_handball'], hockey: ['figure.hockey', 'sports_hockey'], rudern: ['figure.rower', 'rowing'], crosstrainer: ['figure.elliptical', 'exercise'], hiit: ['figure.highintensity.intervaltraining', 'sprint'], klettern: ['figure.climbing', 'landscape'], kampf: ['figure.martial.arts', 'sports_martial_arts'], boxen: ['figure.boxing', 'sports_mma'], yoga: ['figure.yoga', 'self_improvement'], pilates: ['figure.pilates', 'sports_gymnastics'], tanzen: ['figure.dance', 'nightlife'], golf: ['figure.golf', 'golf_course'], ski: ['figure.skiing.downhill', 'downhill_skiing'], snowboard: ['figure.snowboarding', 'snowboarding'], eis: ['figure.skating', 'ice_skating'],
  essen: ['fork.knife', 'restaurant'], waage: ['scalemass', 'monitor_weight'],
  watch: ['applewatch.radiowaves.left.and.right', 'watch'], health: ['heart.text.square', 'health_metrics'], datei: ['doc', 'description'], hoch: ['arrow.up', 'arrow_upward'], pfeilrunter: ['arrow.down', 'arrow_downward'], verlauf: ['clock.arrow.circlepath', 'history'], person: ['person.crop.circle', 'account_circle'], glocke: ['bell', 'notifications'], link: ['arrow.up.right', 'arrow_outward'], ueberspringen: ['forward.end.fill', 'skip_next'], schloss: ['lock.fill', 'lock'], waerme: ['bandage', 'healing'],
} as const;
export type Zeichen = keyof typeof ZEICHEN;
export const sf = (z: Zeichen) => ZEICHEN[z][0];
export function Icon({ z, g = 20, f = F.text, dick = 'medium', style }: { z: Zeichen; g?: number; f?: string; dick?: 'regular' | 'medium' | 'semibold' | 'bold'; style?: StyleProp<ViewStyle> }) {
  const [ios, web] = ZEICHEN[z];
  return <SymbolView name={{ ios, android: web, web } as SymbolViewProps['name']} size={g} tintColor={f} weight={WEB ? undefined : dick} style={[{ width: g, height: g }, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden />;
}

export const tick = () => { if (!WEB) void Haptics.selectionAsync(); };
export const geschafft = () => { if (!WEB) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); };

/** Antippen: kurz abdunkeln, wie bei iOS-Listen */
export function Tipp({ style, children, ...p }: Omit<PressableProps, 'style' | 'children'> & { style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  return <Pressable accessibilityRole="button" {...p} style={({ pressed }) => [style, pressed && { opacity: 0.6 }, p.disabled ? { opacity: 0.35 } : null]}>{children}</Pressable>;
}

const GLAS = !WEB && isLiquidGlassAvailable();
/** Liquid Glass ab iOS 26, sonst eine ruhige dunkle Fläche */
export function Glas({ children, style, tippbar }: { children?: ReactNode; style?: StyleProp<ViewStyle>; tippbar?: boolean }) {
  if (GLAS) return <GlassView glassEffectStyle="regular" isInteractive={tippbar} colorScheme="dark" style={style}>{children}</GlassView>;
  return <View style={[{ backgroundColor: 'rgba(44,44,46,0.78)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.18)' }, WEB && ({ backdropFilter: 'blur(24px) saturate(180%)' } as object), style]}>{children}</View>;
}

export const Karte = ({ children, style, rand = 18 }: { children: ReactNode; style?: StyleProp<ViewStyle>; rand?: number }) => <View style={[{ backgroundColor: F.karte, borderRadius: R.karte, borderCurve: 'continuous', padding: rand, overflow: 'hidden' }, style]}>{children}</View>;

export function Knopf({ titel, z, onPress, art = 'voll', aus, style, testID }: { titel: string; z?: Zeichen; onPress: () => void; art?: 'voll' | 'grau' | 'text' | 'rot'; aus?: boolean; style?: StyleProp<ViewStyle>; testID?: string }) {
  const f = art === 'voll' ? F.aufAkzent : art === 'rot' ? F.rot : art === 'text' ? F.akzent : F.text;
  return <Tipp disabled={aus} onPress={onPress} accessibilityLabel={titel} testID={testID} style={[{ minHeight: art === 'text' ? 44 : 50, borderRadius: 25, paddingHorizontal: 20, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: art === 'voll' ? F.akzent : art === 'text' ? 'transparent' : F.feld }, style]}>
    {z && <Icon z={z} f={f} g={18} dick="semibold" />}<T art="kopf" f={f} numberOfLines={1}>{titel}</T>
  </Tipp>;
}
/** Runder Knopf, mindestens 44 Punkte Trefferfläche */
export function Rund({ z, name, onPress, g = 44, f = F.text, grund = F.feld, glas, testID, aus }: { z: Zeichen; name: string; onPress: () => void; g?: number; f?: string; grund?: string; glas?: boolean; testID?: string; aus?: boolean }) {
  const s: ViewStyle = { width: g, height: g, borderRadius: g / 2, alignItems: 'center', justifyContent: 'center' }, i = <Icon z={z} f={f} g={g * 0.42} dick="semibold" />;
  return <Tipp disabled={aus} accessibilityLabel={name} testID={testID} onPress={onPress} hitSlop={Math.max(0, (44 - g) / 2)}>{glas ? <Glas tippbar style={s}>{i}</Glas> : <View style={[s, { backgroundColor: grund }]}>{i}</View>}</Tipp>;
}
/** Erklärungen stehen hinter dem kleinen i */
export function Info({ id, name = 'Erklärung' }: { id: string; name?: string }) {
  const r = useRouter();
  return <Tipp accessibilityLabel={name} hitSlop={12} onPress={() => r.push({ pathname: '/info/[id]', params: { id } })}><Icon z="info" f={F.text2} g={19} dick="regular" /></Tipp>;
}
export const Reihe = ({ children, style, luft = 10 }: { children: ReactNode; style?: StyleProp<ViewStyle>; luft?: number }) => <View style={[{ flexDirection: 'row', alignItems: 'center', gap: luft }, style]}>{children}</View>;
export const Dehn = () => <View style={{ flex: 1 }} />;

export function Segment<W extends string | number>({ wahl, wert, onWert, name }: { wahl: { w: W; t: string }[]; wert: W; onWert: (w: W) => void; name?: string }) {
  return <View accessibilityRole="tablist" accessibilityLabel={name} style={{ flexDirection: 'row', backgroundColor: F.karte, borderRadius: 22, padding: 3 }}>
    {wahl.map((x) => { const an = x.w === wert; return <Pressable key={String(x.w)} accessibilityRole="tab" accessibilityLabel={x.t} accessibilityState={{ selected: an }} aria-selected={an} onPress={() => { tick(); onWert(x.w); }} style={{ flex: 1, minHeight: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 19, backgroundColor: an ? F.feld2 : 'transparent', paddingHorizontal: 6 }}><T art="unter" fett={an} f={an ? F.text : F.text2} numberOfLines={1}>{x.t}</T></Pressable>; })}
  </View>;
}

/** Gruppierte Liste wie in den iOS-Einstellungen */
export function Liste({ titel, fuss, children, info }: { titel?: string; fuss?: string; children: ReactNode; info?: string }) {
  const k = Children.toArray(children);
  return <View style={{ gap: 8 }}>
    {titel && <Reihe style={{ paddingHorizontal: 4 }} luft={8}><T art="titel3">{titel}</T>{info && <Info id={info} />}</Reihe>}
    <View style={{ backgroundColor: F.karte, borderRadius: R.karte, borderCurve: 'continuous', overflow: 'hidden' }}>{k.map((c, i) => <Fragment key={i}>{i > 0 && <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: F.linie, marginLeft: 16 }} />}{c}</Fragment>)}</View>
    {fuss && <T art="fuss" f={F.text2} style={{ paddingHorizontal: 16 }}>{fuss}</T>}
  </View>;
}
export function Zeile({ titel, unter, wert, z, zf = F.text, links, rechts, onPress, haken, pfeil = !!onPress && !rechts && haken === undefined, rot, testID, name }: { titel: string; unter?: string; wert?: string; z?: Zeichen; zf?: string; links?: ReactNode; rechts?: ReactNode; onPress?: () => void; pfeil?: boolean; haken?: boolean; rot?: boolean; testID?: string; name?: string }) {
  const innen = <>{links ?? (z ? <View style={{ width: 28, alignItems: 'center' }}><Icon z={z} f={zf} g={22} /></View> : null)}
    <View style={{ flex: 1, gap: 1 }}><T f={rot ? F.rot : F.text} numberOfLines={2}>{titel}</T>{unter ? <T art="unter" f={F.text2} numberOfLines={2}>{unter}</T> : null}</View>
    {wert ? <T f={F.text2} zahlen numberOfLines={1} style={{ maxWidth: '50%' }}>{wert}</T> : null}{rechts}{haken !== undefined && <View style={{ width: 22 }}>{haken && <Icon z="haken" f={F.akzent} g={18} dick="semibold" />}</View>}{pfeil && <Icon z="weiter" f={F.text3} g={14} dick="semibold" />}</>;
  const s: ViewStyle = { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingHorizontal: 16, paddingVertical: 10 };
  return onPress ? <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={name ?? [titel, unter, wert].filter(Boolean).join(', ')} accessibilityState={{ selected: haken }} onPress={onPress} style={({ pressed }) => [s, pressed && { backgroundColor: F.feld }]}>{innen}</Pressable> : <View style={s}>{innen}</View>;
}

/** Hauptseite eines Tabs mit großem Titel. Auf dem iPhone kommt der Titel von der echten Navigationsleiste. */
export function Seite({ titel, rechts, children, unter = 40 }: { titel: string; rechts?: { z: Zeichen; name: string; onPress: () => void }[]; children: ReactNode; unter?: number }) {
  const oben = useSafeAreaInsets().top;
  return <>
    <Stack.Screen options={{ title: titel }} />
    {!WEB && rechts?.length ? <Stack.Toolbar placement="right">{rechts.map((k) => <Stack.Toolbar.Button key={k.name} icon={sf(k.z)} accessibilityLabel={k.name} onPress={k.onPress} />)}</Stack.Toolbar> : null}
    <ScrollView contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" style={{ backgroundColor: F.grund }} contentContainerStyle={{ padding: RAND, paddingTop: WEB ? oben + 24 : 8, paddingBottom: WEB ? unter + 90 : unter, gap: 16 }}>
      {WEB && <Reihe style={{ minHeight: 44 }}><T art="gross" style={{ flex: 1 }}>{titel}</T>{rechts?.map((k) => <Rund key={k.name} z={k.z} name={k.name} onPress={k.onPress} glas />)}</Reihe>}
      {children}
    </ScrollView>
  </>;
}
/** Geöffnete Unterseite */
export function Unterseite({ titel, rechts, children, fuss, luft = 20 }: { titel: string; rechts?: { z: Zeichen; name: string; onPress: () => void }[]; children: ReactNode; fuss?: ReactNode; luft?: number }) {
  const { top, bottom } = useSafeAreaInsets(), r = useRouter();
  return <View style={{ flex: 1, backgroundColor: F.grund }}>
    <Stack.Screen options={{ title: titel, headerShown: !WEB }} />
    {!WEB && rechts?.length ? <Stack.Toolbar placement="right">{rechts.map((k) => <Stack.Toolbar.Button key={k.name} icon={sf(k.z)} accessibilityLabel={k.name} onPress={k.onPress} />)}</Stack.Toolbar> : null}
    {WEB && <Reihe style={{ paddingTop: top + 14, paddingHorizontal: RAND, paddingBottom: 6 }}><View style={{ transform: [{ scaleX: -1 }] }}><Rund glas z="weiter" name="Zurück" onPress={() => (r.canGoBack() ? r.back() : r.replace('/'))} /></View><T art="kopf" mitte numberOfLines={1} style={{ flex: 1 }}>{titel}</T>{rechts?.length ? rechts.map((k) => <Rund key={k.name} glas z={k.z} name={k.name} onPress={k.onPress} />) : <View style={{ width: 44 }} />}</Reihe>}
    <ScrollView contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ padding: RAND, paddingTop: 10, paddingBottom: (fuss ? 110 : 40) + bottom, gap: luft }}>{children}</ScrollView>
    {fuss && <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.92)']} locations={[0, 0.6]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 110 + bottom }} />}
    {fuss && <View pointerEvents="box-none" style={{ position: 'absolute', left: RAND, right: RAND, bottom: Math.max(16, bottom) }}>{fuss}</View>}
  </View>;
}
/** Blatt von unten: auf dem iPhone ein echtes System-Blatt, im Browser nachgebaut */
export function Blatt({ titel, children, fertig, luft = 16, rollt }: { titel?: string; /** Für Blätter mit fester Höhe. Sonst misst iOS den Inhalt, und eine rollende Liste hätte dabei keine Höhe. */ rollt?: boolean; children: ReactNode; /** Knopf oben rechts */ fertig?: { t: string; onPress: () => void; aus?: boolean }; luft?: number }) {
  const { bottom } = useSafeAreaInsets(), r = useRouter(), zu = () => (r.canGoBack() ? r.back() : r.replace('/'));
  const innen = <>
    <Reihe style={{ minHeight: 44 }}><Rund z="zu" name="Schließen" g={34} onPress={zu} /><T art="kopf" mitte numberOfLines={1} style={{ flex: 1 }}>{titel ?? ''}</T>{fertig ? <Rund z="haken" name={fertig.t} g={34} grund={F.akzent} f="#000" aus={fertig.aus} onPress={fertig.onPress} /> : <View style={{ width: 34 }} />}</Reihe>
    {children}</>;
  if (!WEB && !rollt) return <View style={{ padding: RAND, paddingTop: 20, paddingBottom: Math.max(24, bottom), gap: luft }}>{innen}</View>;
  if (!WEB) return <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ padding: RAND, paddingTop: 20, paddingBottom: Math.max(24, bottom), gap: luft }}>{innen}</ScrollView>;
  return <View style={{ flex: 1, justifyContent: 'flex-end' }}><Pressable accessibilityLabel="Hintergrund" onPress={zu} style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.55)' }]} />
    <Glas style={{ borderTopLeftRadius: 34, borderTopRightRadius: 34, maxHeight: '88%', overflow: 'hidden' }}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: RAND, paddingTop: 16, paddingBottom: 28, gap: luft }}>{innen}</ScrollView></Glas></View>;
}
export function Balken({ anteil, f = F.akzent, h = 6, name }: { anteil: number; f?: string; h?: number; name?: string }) {
  const p = Math.max(0, Math.min(1, anteil));
  return <View accessibilityRole="progressbar" accessibilityLabel={name} accessibilityValue={{ min: 0, max: 100, now: Math.round(p * 100) }} style={{ height: h, borderRadius: h / 2, backgroundColor: F.feld2, overflow: 'hidden' }}><View style={{ width: `${p * 100}%`, minWidth: p > 0 ? h : 0, height: h, borderRadius: h / 2, backgroundColor: f }} /></View>;
}
export const Leer = ({ z, titel, text, children }: { z: Zeichen; titel: string; text: string; children?: ReactNode }) => <View style={{ alignItems: 'center', gap: 10, paddingVertical: 36, paddingHorizontal: 24 }}><Icon z={z} g={40} f={F.text3} /><T art="titel3" mitte>{titel}</T><T art="unter" f={F.text2} mitte>{text}</T>{children}</View>;
