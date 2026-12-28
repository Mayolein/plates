import { NativeTabs } from 'expo-router/native-tabs';
import { F } from '../../ui/stil';
import { sf } from '../../ui/basis';

/** Echte iOS-Tableiste: bekommt Liquid Glass vom System und wird beim Scrollen klein */
export default function Tabs() {
  return <NativeTabs tintColor={F.akzent} minimizeBehavior="onScrollDown">
    <NativeTabs.Trigger name="(heute)"><NativeTabs.Trigger.Icon sf={sf('heute')} /><NativeTabs.Trigger.Label>Heute</NativeTabs.Trigger.Label></NativeTabs.Trigger>
    <NativeTabs.Trigger name="plan"><NativeTabs.Trigger.Icon sf={sf('plan')} /><NativeTabs.Trigger.Label>Plan</NativeTabs.Trigger.Label></NativeTabs.Trigger>
    <NativeTabs.Trigger name="fortschritt"><NativeTabs.Trigger.Icon sf={sf('fortschritt')} /><NativeTabs.Trigger.Label>Fortschritt</NativeTabs.Trigger.Label></NativeTabs.Trigger>
    <NativeTabs.Trigger name="koerper"><NativeTabs.Trigger.Icon sf={sf('koerper')} /><NativeTabs.Trigger.Label>Körper</NativeTabs.Trigger.Label></NativeTabs.Trigger>
  </NativeTabs>;
}
