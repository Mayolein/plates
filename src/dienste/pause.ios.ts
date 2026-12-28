import * as N from 'expo-notifications';
import { PausenAnzeige, type PausenProps } from '../widgets/PausenAnzeige';
import type { PausenInfo } from './pause';

N.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: false, shouldShowList: false, shouldPlaySound: true, shouldSetBadge: false }) });
let id: string | null = null, live: ReturnType<typeof PausenAnzeige.start> | null = null, lauf = 0;
export async function erlaube() { const s = await N.getPermissionsAsync(); if (s.granted) return true; if (!s.canAskAgain) return false; return (await N.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } })).granted; }
export async function zeige(p: PausenInfo) {
  const ich = ++lauf; if (id) await N.cancelScheduledNotificationAsync(id).catch(() => {}); id = null;
  const props: PausenProps = { uebung: p.uebung, naechster: p.naechster, von: p.bis - p.dauer * 1000, bis: p.bis };
  try { if (live) await live.update(props); else live = PausenAnzeige.start(props, undefined, new Date(p.bis + 120_000)); } catch { live = null; }
  if (p.bis - Date.now() < 1000 || !(await N.getPermissionsAsync()).granted || ich !== lauf) return;
  const neu = await N.scheduleNotificationAsync({ content: { title: 'Pause vorbei', body: `${p.uebung}: ${p.naechster}`, sound: true, interruptionLevel: 'active' }, trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: new Date(p.bis) } }).catch(() => null);
  if (ich !== lauf) { if (neu) await N.cancelScheduledNotificationAsync(neu).catch(() => {}); return; }
  id = neu;
}
export async function weg() {
  lauf++; if (id) await N.cancelScheduledNotificationAsync(id).catch(() => {}); id = null;
  const alt = live; live = null; try { await alt?.end('immediate'); for (const x of PausenAnzeige.getInstances()) await x.end('immediate'); } catch { /* schon beendet */ }
}
