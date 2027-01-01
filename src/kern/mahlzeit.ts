import { LEBENSMITTEL, type Lebensmittel } from '../daten/lebensmittel';
import { schlicht } from './format';
import { istPackung, liesEtikett, type Etikett, type Textzeile } from './etikett';
import type { Mahlzeit } from './typen';

const JE = new Map(LEBENSMITTEL.map((l) => [l.name, l]));
export const lebensmittel = (name: string) => JE.get(name);
/** Eintrag, den die KI wählt, wenn nichts aus der Liste passt */
export const ANDERES = 'Etwas anderes';
export const NAMEN = [...LEBENSMITTEL.map((l) => l.name), ANDERES];
export const ANLEITUNG = 'Du erkennst Essen auf Fotos. Nenne nur, was du wirklich siehst, jedes Lebensmittel einmal. Nenne ein fertiges Gericht wie Pizza oder Döner als Ganzes und zerlege es nicht. Nenne auch Getränke. Bei einer Packung nenne nur das Produkt selbst und nie die Zutaten, die darauf gedruckt sind. Rate nicht: Passt nichts, lass die Liste leer. Beschreibe keine Teller und kein Besteck. Antworte auf Deutsch.';

/** Portionen als Vielfaches der normalen */
export const PORTION = [{ w: 0.6, t: 'Klein' }, { w: 1, t: 'Normal' }, { w: 1.5, t: 'Groß' }];
export interface Teil { /** was die KI geschrieben hat */ gesehen: string; /** Name aus der Liste, null = noch offen */ name: string | null; portion: number }

/** Worin das Getränk steckt. Daraus wird die vorgeschlagene Größe, ablesen kann die KI sie meist nicht. */
export const GEFAESSE = ['Kein Getränk', 'Kleine Flasche', 'Große Flasche', 'Dose', 'Glas', 'Tasse'];
const FASST: Record<string, number> = { 'Kleine Flasche': 330, 'Große Flasche': 500, Dose: 330, Tasse: 200 };
export const literText = (ml: number) => `${String(ml / 1000).replace('.', ',')} l`;
/** Auswahl zum Antippen: Portionen beim Essen, Liter beim Trinken */
export const groessen = (name: string) => JE.get(name)?.ml?.map((w) => ({ w, t: literText(w) })) ?? PORTION;
/** Startwert: bei Getränken Milliliter, passend zum Gefäß, sonst die normale Portion */
export function startGroesse(name: string | null, gefaess?: string): number {
  const l = name ? JE.get(name) : undefined; if (!l?.ml) return 1;
  const ziel = (gefaess && FASST[gefaess]) || l.g; return l.ml.reduce((a, x) => (Math.abs(x - ziel) < Math.abs(a - ziel) ? x : a));
}

const worte = (x: string) => schlicht(x).split(/[^a-z0-9]+/).filter(Boolean);
const FORMEN = LEBENSMITTEL.flatMap((l) => [l.name, ...l.auch].map((n) => ({ l, w: worte(n) })));
/** Sucht zum freien Text den passenden Eintrag: erst genau, dann das längste enthaltene Wort */
export function finde(text: string): Lebensmittel | null {
  const w = worte(text), ganz = w.join(' '); if (!w.length) return null;
  const genau = FORMEN.find((f) => f.w.join(' ') === ganz); if (genau) return genau.l;
  const drin = FORMEN.filter((f) => f.w.every((x) => w.includes(x))).sort((a, b) => b.w.length - a.w.length || b.w.join('').length - a.w.join('').length)[0]; if (drin) return drin.l;
  // Zusammengesetzte Wörter: "Tomatennudeln" endet auf "nudeln"
  return FORMEN.filter((f) => f.w.length === 1 && f.w[0].length >= 4 && w.some((x) => x.endsWith(f.w[0]))).sort((a, b) => b.w[0].length - a.w[0].length)[0]?.l ?? null;
}
export function suchLebensmittel(q: string): Lebensmittel[] {
  const s = worte(q).join(' '); if (!s) return LEBENSMITTEL;
  const rang = (l: Lebensmittel) => { const n = worte(l.name).join(' '), a = l.auch.map((x) => worte(x).join(' ')); return n.startsWith(s) ? 0 : n.includes(s) ? 1 : a.some((x) => x.startsWith(s)) ? 2 : a.some((x) => x.includes(s)) ? 3 : 9; };
  return LEBENSMITTEL.map((l) => ({ l, r: rang(l) })).filter((x) => x.r < 9).sort((a, b) => a.r - b.r).map((x) => x.l);
}
/** Liest die Antwort der KI. Was sie frei beschrieben hat, geht vor: Die Wahl aus der Liste trifft sie auch, wenn nichts passt. Doppeltes fällt weg, Unbekanntes bleibt offen. null = keine lesbare Antwort */
export function ausAntwort(json: string): Teil[] | null {
  let x: unknown; try { x = JSON.parse(json); } catch { return null; }
  const l = (x as { teile?: unknown } | null)?.teile; if (!Array.isArray(l)) return null;
  const aus: Teil[] = [];
  for (const t of l) {
    const gesehen = typeof t?.gesehen === 'string' ? t.gesehen.trim().slice(0, 60) : '', wahl = typeof t?.lebensmittel === 'string' ? JE.get(t.lebensmittel) : undefined, name = (finde(gesehen) ?? wahl)?.name ?? null;
    if (!name && !gesehen) continue; if (aus.some((y) => (name ? y.name === name : !y.name && y.gesehen === gesehen))) continue; aus.push({ gesehen, name, portion: startGroesse(name, typeof t?.gefaess === 'string' ? t.gefaess : undefined) });
  }
  return aus.slice(0, 8);
}
export const teilWert = (t: Teil) => { const l = t.name ? JE.get(t.name) : undefined, g = l?.ml ? t.portion : l ? Math.round((l.g * t.portion) / 5) * 5 : 0; return { g, kcal: l ? (l.kcal * g) / 100 : 0, eiweiss: l ? (l.ew * g) / 100 : 0 }; };
export function alsMahlzeit(teile: Teil[]): Pick<Mahlzeit, 'name' | 'kcal' | 'eiweiss'> {
  const da = teile.filter((t) => t.name), w = da.map(teilWert);
  return { name: da.map((t) => (JE.get(t.name!)?.ml ? `${t.name} ${literText(t.portion)}` : t.name)).join(', ').slice(0, 80), kcal: Math.round(w.reduce((a, x) => a + x.kcal, 0) / 10) * 10, eiweiss: Math.round(w.reduce((a, x) => a + x.eiweiss, 0)) };
}

/** Was das iPhone zurückmeldet */
export interface KiAntwort { ios?: string; region?: string; sprache?: string; modell?: string; bilder?: boolean; deutsch?: boolean; kontext?: number; json?: string; tokens?: number; fehler?: string; details?: string; ms?: number; /** gedruckter Text auf dem Foto */ text?: Textzeile[]; /** Nährwerttabelle gefunden, dann wird die KI gar nicht gefragt */ etikett?: Etikett }
/** Erst der gedruckte Text, dann die KI */
export async function mitText(text: Textzeile[], ki: () => Promise<KiAntwort>): Promise<KiAntwort> { const etikett = liesEtikett(text); return etikett ? { text, etikett } : { ...(await ki()), text }; }
/** Fehler in klaren Worten, mit dem nächsten Schritt */
export function erklaere(a: KiAntwort): { titel: string; text: string } {
  if (a.fehler === 'zu-alt' || a.modell === 'zu-alt') return { titel: 'iOS 27 nötig', text: `Auf deinem iPhone läuft iOS ${a.ios ?? '?'}. Fotos kann Apples KI erst ab iOS 27 auswerten.` };
  if (a.modell === 'aus') return { titel: 'Apple Intelligence ist aus', text: 'Schalte es in den iOS-Einstellungen unter „Apple Intelligence & Siri“ ein und warte, bis das Modell geladen ist.' };
  if (a.modell === 'laedt' || a.fehler === 'modell-fehlt') return { titel: 'Das Modell fehlt noch', text: 'Das iPhone lädt es im Hintergrund. Lass es im WLAN am Strom und versuch es später noch einmal. Bleibt es dabei, ist die Bilderkennung hier vielleicht nicht verfügbar.' };
  if (a.modell === 'geraet') return { titel: 'Dieses iPhone kann das nicht', text: 'Apple Intelligence läuft erst ab dem iPhone 15 Pro.' };
  if (a.fehler === 'keine-bilder') return { titel: 'Keine Fotos möglich', text: 'Apples KI läuft auf deinem iPhone, nimmt hier aber keine Fotos an.' };
  if (a.fehler === 'abgelehnt') return { titel: 'Foto abgelehnt', text: 'Apples KI wollte dieses Foto nicht auswerten. Versuch es mit einem anderen Bild, nur mit dem Teller.' };
  if (a.fehler === 'bild') return { titel: 'Foto nicht lesbar', text: 'Das Bild konnte nicht geöffnet werden. Nimm bitte ein neues auf.' };
  if (a.fehler === 'zeit' || a.fehler === 'gebremst') return { titel: 'Hat zu lange gedauert', text: 'Versuch es in einer Minute noch einmal.' };
  if (a.fehler === 'ohne-sdk') return { titel: 'In diesem Build nicht dabei', text: 'Dieser Build wurde ohne die Bilderkennung von iOS 27 gebaut.' };
  return { titel: 'Das hat nicht geklappt', text: 'Apples KI hat einen Fehler gemeldet. Schick Claude den Testbericht, darin steht der genaue Grund.' };
}
/** Alles für die Fehlersuche, ohne Foto und ohne persönliche Daten */
export const testbericht = (a: KiAntwort, build: string) => ['Plates, Test Essen per Foto', `Build ${build}, iOS ${a.ios ?? '?'}, Region ${a.region ?? '?'}, Sprache ${a.sprache ?? '?'}`, `Modell: ${a.modell ?? '?'}, Bilder: ${a.bilder === undefined ? 'unbekannt' : a.bilder ? 'ja' : 'nein'}, Deutsch: ${a.deutsch === undefined ? 'unbekannt' : a.deutsch ? 'ja' : 'nein'}, Kontext: ${a.kontext ?? '?'}`, `Dauer: ${a.ms ?? '?'} ms, Tokens: ${a.tokens ?? '?'}`, a.fehler && `Fehler: ${a.fehler}`, a.details, a.json && `Antwort: ${a.json}`, a.etikett && `Etikett: ${JSON.stringify(a.etikett)}`, a.text && (a.etikett || istPackung(a.text)) && `Text auf der Packung:\n${a.text.slice(0, 60).map((z) => `${Math.round(z.ax)}/${Math.round(z.ay)} ${z.t}`).join('\n')}`].filter(Boolean).join('\n') + '\n';
