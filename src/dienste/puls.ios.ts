import { BleManager, State, type Device, type Subscription } from 'react-native-ble-plx';
import { liesPuls } from '../kern/puls';
import type { PulsStand } from './puls';

const DIENST = '0000180d-0000-1000-8000-00805f9b34fb', WERT = '00002a37-0000-1000-8000-00805f9b34fb';
let ble: BleManager | null = null, s: PulsStand = { zustand: 'aus', bpm: null, geraete: [] }, abo: Subscription | null = null, weg: Subscription | null = null, soll: { id: string; name: string } | null = null, stopp: ReturnType<typeof setTimeout> | null = null, alt: ReturnType<typeof setTimeout> | null = null, wieder: ReturnType<typeof setTimeout> | null = null;
const hoerer = new Set<() => void>(), neu = (x: Partial<PulsStand>) => { s = { ...s, ...x }; hoerer.forEach((h) => h()); };
export const verfuegbar = () => true;
export const stand = () => s;
export const beobachte = (h: () => void) => { hoerer.add(h); return () => { hoerer.delete(h); }; };

/** Bluetooth erst anfassen, wenn die Person es will: sonst käme die Abfrage beim Start */
async function bereit(): Promise<BleManager> {
  ble ??= new BleManager(); const m = ble;
  await new Promise<void>((ok, nein) => {
    const zeit = setTimeout(() => { sub.remove(); nein(new Error('Bluetooth antwortet nicht.')); }, 15000);
    const sub = m.onStateChange((z) => {
      if (z === State.PoweredOn) { clearTimeout(zeit); sub.remove(); ok(); }
      else if (z === State.PoweredOff || z === State.Unauthorized || z === State.Unsupported) { clearTimeout(zeit); sub.remove(); nein(new Error(z === State.PoweredOff ? 'Bluetooth ist aus.' : 'Bluetooth ist für diese App nicht erlaubt. Das änderst du in den iOS-Einstellungen.')); }
    }, true);
  });
  return m;
}
const scanEnde = () => { if (stopp) clearTimeout(stopp); stopp = null; void ble?.stopDeviceScan(); };
export async function suche() {
  try {
    const m = await bereit(); neu({ zustand: 'sucht', geraete: [], fehler: undefined });
    await m.startDeviceScan([DIENST], null, (e, d) => { if (e) { scanEnde(); neu({ zustand: 'fehler', fehler: 'Die Suche hat nicht geklappt.' }); return; } if (d && !s.geraete.some((g) => g.id === d.id)) neu({ geraete: [...s.geraete, { id: d.id, name: d.localName ?? d.name ?? 'Pulssensor' }] }); });
    stopp = setTimeout(() => { scanEnde(); if (s.zustand === 'sucht') neu({ zustand: 'aus', fehler: s.geraete.length ? undefined : 'Nichts gefunden. Ist die Übertragung auf der Uhr an?' }); }, 30000);
  } catch (e) { neu({ zustand: 'fehler', fehler: e instanceof Error ? e.message : 'Bluetooth-Fehler' }); }
}
export async function verbinde(id: string, name: string) {
  soll = { id, name }; scanEnde(); if (wieder) clearTimeout(wieder);
  try {
    const m = await bereit(); neu({ zustand: 'sucht', fehler: undefined });
    let d: Device = await m.connectToDevice(id, { timeout: 20000 }); d = await d.discoverAllServicesAndCharacteristics();
    if (soll?.id !== id) { await m.cancelDeviceConnection(id); return; }
    neu({ zustand: 'verbunden' }); abo?.remove(); weg?.remove();
    abo = d.monitorCharacteristicForService(DIENST, WERT, (e, c) => {
      if (e || !c?.value) return; const w = liesPuls(c.value); if (!w) return;
      neu({ bpm: w }); if (alt) clearTimeout(alt); alt = setTimeout(() => neu({ bpm: null }), 10000);
    });
    weg = d.onDisconnected(() => { neu({ zustand: 'aus', bpm: null }); nochmal(id, name); });
  } catch { if (soll?.id === id) { neu({ zustand: 'fehler', bpm: null, fehler: 'Keine Verbindung zur Uhr.' }); nochmal(id, name); } }
}
const nochmal = (id: string, name: string) => { if (soll?.id === id) wieder = setTimeout(() => { if (soll?.id === id) void verbinde(id, name); }, 8000); };
export function trenne() {
  const id = soll?.id; soll = null; if (wieder) clearTimeout(wieder); if (alt) clearTimeout(alt); scanEnde(); abo?.remove(); weg?.remove(); abo = weg = null;
  if (id) ble?.cancelDeviceConnection(id).catch(() => {}); neu({ zustand: 'aus', bpm: null, fehler: undefined });
}
