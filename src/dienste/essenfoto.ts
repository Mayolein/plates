import { mitText, type KiAntwort } from '../kern/mahlzeit';
/** Browser-Vorschau: kein Modell da, deshalb ein festes Beispiel. __ESSEN_KI ersetzt es in den Klicktests. */
export const beispiel = true;
export const buildNr = () => 'Vorschau';
export const waehleFoto = (_quelle: 'kamera' | 'fotos'): Promise<string | 'verboten' | null> => new Promise((ok) => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = () => { const f = i.files?.[0]; ok(f ? URL.createObjectURL(f) : null); }; i.oncancel = () => ok(null); i.click(); });
export async function erkenne(_uri: string): Promise<KiAntwort> { await new Promise((f) => setTimeout(f, 1200)); const a: KiAntwort = (globalThis as { __ESSEN_KI?: KiAntwort }).__ESSEN_KI ?? { modell: 'bereit', json: JSON.stringify({ teile: [{ gesehen: 'Gebratenes Hähnchen', lebensmittel: 'Hähnchenbrust' }, { gesehen: 'Reis', lebensmittel: 'Reis' }, { gesehen: 'Brokkoli', lebensmittel: 'Brokkoli' }] }), ms: 1200 }; return mitText(a.text ?? [], async () => a); }
