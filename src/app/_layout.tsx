import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useBestand } from '../dienste/speicher';
import { abgleich, aufwachen } from '../dienste/training';
import { DarkTheme, ThemeProvider } from 'expo-router/react-navigation';
import { F, WEB } from '../ui/stil';

const thema = { ...DarkTheme, colors: { ...DarkTheme.colors, primary: F.akzent, background: F.grund, card: F.grund, text: F.text, border: 'transparent' } };
/** Auf dem iPhone ein echtes Blatt mit Liquid Glass, im Browser ein Nachbau */
const blatt = (teile: number[] | 'fitToContents' = 'fitToContents') => (WEB ? ({ presentation: 'transparentModal', animation: 'fade', headerShown: false, contentStyle: { backgroundColor: 'transparent' } } as const) : ({ presentation: 'formSheet', headerShown: false, sheetAllowedDetents: teile, sheetGrabberVisible: true, contentStyle: { backgroundColor: 'transparent' } } as const));

export default function Wurzel() {
  const da = !!useBestand().profil;
  useEffect(() => { aufwachen(); void abgleich(); const s = AppState.addEventListener('change', (z) => { if (z === 'active') void abgleich(); }); return () => s.remove(); }, []);
  return <GestureHandlerRootView style={{ flex: 1, backgroundColor: F.grund }}><ThemeProvider value={thema}><StatusBar style="light" />
    <Stack screenOptions={{ headerTransparent: !WEB, headerShown: !WEB, headerTintColor: F.text, headerBackButtonDisplayMode: 'minimal', headerShadowVisible: false, contentStyle: { backgroundColor: F.grund } }}>
      <Stack.Protected guard={da}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Zurück' }} />
        <Stack.Screen name="training" options={{ presentation: 'fullScreenModal', headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="fertig/[id]" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="anpassen/[i]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="auswahl" options={{ presentation: 'modal' }} />
        {['einheit/[i]', 'uebung/[id]', 'uebungen', 'gym/[id]', 'gyms', 'statistik/[art]', 'level', 'verlauf', 'einstellungen', 'profil', 'quellen', 'liftoff'].map((n) => <Stack.Screen key={n} name={n} />)}
        <Stack.Screen name="info/[id]" options={blatt()} />
        <Stack.Screen name="gymwahl" options={blatt()} />
        <Stack.Screen name="ablauf" options={blatt([0.7, 1])} />
        <Stack.Screen name="satz" options={blatt()} />
        <Stack.Screen name="tausch" options={blatt([0.6, 1])} />
        <Stack.Screen name="muskel" options={blatt()} />
        <Stack.Screen name="essen" options={blatt([0.75, 1])} />
        <Stack.Screen name="sport" options={blatt([0.85, 1])} />
        <Stack.Screen name="gewicht" options={blatt()} />
        <Stack.Screen name="uhr" options={blatt([0.6, 1])} />
      </Stack.Protected>
      <Stack.Protected guard={!da}><Stack.Screen name="start" options={{ headerShown: false }} /></Stack.Protected>
    </Stack></ThemeProvider></GestureHandlerRootView>;
}
