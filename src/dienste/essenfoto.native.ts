import Constants from 'expo-constants';
import { requireOptionalNativeModule } from 'expo';
import * as Bilder from 'expo-image-picker';
import { ANLEITUNG, GEFAESSE, NAMEN, mitText, type KiAntwort } from '../kern/mahlzeit';
import type { Textzeile } from '../kern/etikett';

interface Modul { lies(uri: string): Promise<{ zeilen?: Textzeile[]; fehler?: string }>; erkenne(uri: string, namen: string[], gefaesse: string[], anleitung: string): Promise<KiAntwort> }
const M = requireOptionalNativeModule<Modul>('EssenKi');
export const beispiel = false;
export const buildNr = () => String(Constants.expoConfig?.ios?.buildNumber ?? '?');
/** null = abgebrochen */
export async function waehleFoto(quelle: 'kamera' | 'fotos'): Promise<string | 'verboten' | null> {
  if (quelle === 'kamera' && !(await Bilder.requestCameraPermissionsAsync()).granted) return 'verboten';
  const o: Bilder.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7, exif: false }, e = quelle === 'kamera' ? await Bilder.launchCameraAsync(o) : await Bilder.launchImageLibraryAsync(o);
  return e.canceled ? null : e.assets[0]?.uri ?? null;
}
async function frage(uri: string): Promise<KiAntwort> {
  const a = await M!.erkenne(uri, NAMEN, GEFAESSE, ANLEITUNG);
  // Passt die Liste nicht ins Modell, darf es frei antworten. Die Zuordnung macht dann finde().
  return a.fehler === 'zu-lang' || a.fehler === 'schema' ? { ...(await M!.erkenne(uri, [], GEFAESSE, ANLEITUNG)), details: `Erster Versuch mit Liste: ${a.details ?? a.fehler}` } : a;
}
export async function erkenne(uri: string): Promise<KiAntwort> {
  if (!M) return { fehler: 'ohne-sdk' };
  try { const t = await M.lies(uri), a = await mitText(t.zeilen ?? [], () => frage(uri)); return t.fehler ? { ...a, details: [a.details, `Text lesen: ${t.fehler}`].filter(Boolean).join('\n') } : a; }
  catch (e) { return { fehler: 'unbekannt', details: String(e) }; }
}
