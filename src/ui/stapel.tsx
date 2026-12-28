import { Stack } from 'expo-router';
import { F, WEB } from './stil';
export const TabStapel = () => <Stack screenOptions={{ headerShown: !WEB, headerLargeTitleEnabled: true, headerTransparent: true, headerShadowVisible: false, headerLargeTitleShadowVisible: false, headerTintColor: F.text, contentStyle: { backgroundColor: F.grund } }} />;
