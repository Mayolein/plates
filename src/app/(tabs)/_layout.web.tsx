import { usePathname } from 'expo-router';
import { TabList, Tabs, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable } from 'react-native';
import { Icon, T, type Zeichen } from '../../ui/basis';
import { F } from '../../ui/stil';

/** Nur für die Browser-Vorschau: Nachbau der iOS-Tableiste */
export default function WebTabs() {
  return <Tabs style={{ flex: 1 }}><TabSlot style={{ flex: 1 }} />
    <TabList style={{ position: 'absolute', left: 24, right: 24, bottom: 20, borderRadius: 34, padding: 4, backgroundColor: 'rgba(44,44,46,0.78)', borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.18)', backdropFilter: 'blur(24px) saturate(180%)' } as object}>
      <TabTrigger name="heute" href="/" asChild><Punkt z="heute" t="Heute" /></TabTrigger>
      <TabTrigger name="plan" href="/plan" asChild><Punkt z="plan" t="Plan" /></TabTrigger>
      <TabTrigger name="fortschritt" href="/fortschritt" asChild><Punkt z="fortschritt" t="Fortschritt" /></TabTrigger>
      <TabTrigger name="koerper" href="/koerper" asChild><Punkt z="koerper" t="Körper" /></TabTrigger>
    </TabList></Tabs>;
}
function Punkt({ z, t, isFocused: _f, ref: _ref, ...p }: TabTriggerSlotProps & { z: Zeichen; t: string }) {
  const pfad = usePathname(), isFocused = z === 'heute' ? pfad === '/' : pfad.startsWith('/' + z);
  return <Pressable {...p} accessibilityRole="tab" accessibilityLabel={t} accessibilityState={{ selected: isFocused }} style={{ flex: 1, alignItems: 'center', gap: 2, paddingVertical: 8, borderRadius: 30, backgroundColor: isFocused ? 'rgba(255,255,255,0.12)' : 'transparent' }}><Icon z={z} g={24} f={isFocused ? F.akzent : F.text} /><T art="mini" fett style={{ fontSize: 10, lineHeight: 13 }} f={isFocused ? F.akzent : F.text}>{t}</T></Pressable>;
}
