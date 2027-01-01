/**
 * Liest eine Nährwerttabelle aus erkannten Textzeilen. Die Zahlen kommen damit vom Etikett und nicht von der KI.
 * Koordinaten: links oben ist 0/0, a = linke Mitte, b = rechte Mitte der Zeile, h = Schrifthöhe.
 */
export interface Textzeile { t: string; ax: number; ay: number; bx: number; by: number; h: number }
export interface Etikett { name: string; /** je 100 g oder ml */ kcal: number; ew: number | null; fluessig: boolean; /** Packungsinhalt, falls lesbar */ packung: number | null; /** Werte passen nicht zusammen, bitte prüfen */ unsicher: boolean }

const ZAHL = /\d+(?:[.,]\d+)?/g;
const num = (x: string) => Number(x.replace(',', '.'));
/** O statt 0, und Tausender mit Lücke: "1 431 kJ" */
const glatt = (t: string) => t.replace(/(?<=\d[.,]?)[oO]|[oO](?=[.,]\d)/g, '0').replace(/(\d)\s*([.,])\s*(\d)/g, '$1$2$3').replace(/\b(\d)[ .](\d{3})(?=\s*kJ)/gi, '$1$2');
interface Ort { w: number; x: number; y: number }

export function liesEtikett(roh: Textzeile[]): Etikett | null {
  if (roh.length < 3) return null;
  // Schräg gehaltene Packung gerade drehen: mittlerer Winkel der längeren Zeilen
  const winkel = roh.filter((z) => z.t.length > 5).map((z) => Math.atan2(z.by - z.ay, z.bx - z.ax)).sort((a, b) => a - b), w = winkel[winkel.length >> 1] ?? 0, c = Math.cos(-w), s = Math.sin(-w);
  const l = roh.map((z) => ({ t: glatt(z.t), x: z.ax * c - z.ay * s, r: z.bx * c - z.by * s, y: ((z.ax + z.bx) * s + (z.ay + z.by) * c) / 2, h: z.h }));
  type Z = (typeof l)[number];
  const bei = (z: Z, i: number) => z.x + ((z.r - z.x) * i) / Math.max(1, z.t.length);
  const kopf = l.flatMap((z) => { const m = /(?:pro|je|per|pour|in|\/|^)\s*100\s*(g|ml|[yq9])(?![a-z0-9])/i.exec(z.t); return m ? [{ x: bei(z, m.index + m[0].length / 2), ml: m[1].toLowerCase() === 'ml' }] : []; })[0];
  const waehl = (k: Ort[]) => (k.length ? k.reduce((a, b) => (kopf ? Math.abs(b.x - kopf.x) < Math.abs(a.x - kopf.x) : b.x < a.x) ? b : a).w : null);
  const zahlen = (z: Z, ab = 0): Ort[] => [...z.t.slice(ab).matchAll(ZAHL)].filter((m) => !/^\s*%/.test(z.t.slice(ab + m.index + m[0].length))).map((m) => ({ w: num(m[0]), x: bei(z, ab + m.index + m[0].length / 2), y: z.y }));
  const reihe = (z: Z, h = 0.75) => l.filter((o) => o !== z && o.x > z.x && Math.abs(o.y - z.y) < h * Math.max(z.h, o.h));
  const wert = (wort: RegExp): number | null => {
    for (const z of l) {
      const m = wort.exec(z.t); if (!m) continue; const ab = m.index + m[0].length;
      const da = [...zahlen(z, ab), ...reihe(z).filter((o) => /^[\s<≤~]*\d/.test(o.t)).flatMap((o) => zahlen(o))].filter((o) => o.w <= 100); const v = waehl(da); if (v !== null) return v;
    }
    return null;
  };
  const mit = (e: RegExp) => l.flatMap((z) => [...z.t.matchAll(e)].map((m) => ({ w: num(m[1]), x: bei(z, m.index + m[0].length / 2), y: z.y, h: z.h })));
  const ENERGIE = /brennwert|energie|energy|énergie/i, zeilen = l.filter((z) => ENERGIE.test(z.t)), nah = (o: Ort & { h: number }) => zeilen.some((z) => Math.abs(o.y - z.y) < 2 * Math.max(z.h, o.h));
  const energie = (e: RegExp, tag: number) => { const k = mit(e).filter((o) => o.w !== tag), n = k.filter(nah); return waehl(n.length ? n : k); };
  let kcal = energie(/(\d+(?:[.,]\d+)?)\s*kcal/gi, 2000); const kj = energie(/(\d+(?:[.,]\d+)?)\s*kJ/gi, 8400);
  if (kcal === null) for (const z of l.filter((x) => /kcal/i.test(x.t))) { kcal = waehl([...zahlen(z), ...reihe(z).flatMap((o) => zahlen(o))]); if (kcal !== null) break; }
  // "1431 kJ1347 kc": Schrägstrich als 1 gelesen. Gilt nur, wenn die Zahl zu den kJ passt
  if (kj !== null && (kcal === null || Math.abs(kj / 4.184 - kcal) > kcal * 0.06)) for (const z of l) for (const m of z.t.matchAll(/kJ\W*(\d{2,5})/gi)) for (const n of [m[1], m[1].slice(1)].map(Number)) if (Math.abs(kj / 4.184 - n) <= Math.max(3, n * 0.04)) kcal = n;
  if (kcal === null && kj !== null) kcal = Math.round(kj / 4.184);
  const ew = wert(/eiwei(?:ß|ss|b|3|8)?|protein\w*|protéines/i), fett = wert(/^\W*(?:fett|fat|matières grasses)\b/i), kh = wert(/kohlenhydra\w*|carbohydrates?|glucides/i);
  // Nur eine echte Tabelle zählt, nicht ein einzelner Werbespruch mit kcal
  if (kcal === null || kcal > 900 || [ew, fett, kh].filter((x) => x !== null).length < 1 || (!kopf && [ew, fett, kh].filter((x) => x !== null).length < 2)) return null;
  const soll = ew !== null && fett !== null && kh !== null ? 9 * fett + 4 * kh + 4 * ew : null;
  const unsicher = ew === null || (soll !== null && Math.abs(soll - kcal) > Math.max(25, kcal * 0.2)) || (kj !== null && Math.abs(kj / 4.184 - kcal) > Math.max(5, kcal * 0.06));
  const ordnung = [...l].map((z) => z.h).sort((a, b) => a - b), mitte = ordnung[ordnung.length >> 1];
  const inhalt = l.flatMap((z) => { const m = /^\W*(\d{2,4})\s*(g|ml)\s*[e℮]?\W*$/i.exec(z.t); return m && z.h > mitte * 1.25 && Number(m[1]) !== 100 ? [Number(m[1])] : []; })[0] ?? null;
  return { name: produkt(l), kcal: Math.round(kcal), ew, fluessig: !!kopf?.ml, packung: inhalt, unsicher };
}
/** Bezeichnung steht auf deutschen Packungen direkt vor den Zutaten */
function produkt(l: { t: string; x: number; y: number; h: number }[]): string {
  const sauber = (t: string) => t.replace(/^\W*(?:DE|D|AT|CH)\s*[:.|/]\s*/, '').split(/[,;:(]|\.\s|\.$/)[0].trim();
  const gut = (t: string) => /[a-zäöü]{4}/i.test(t) && !/nährwert|durchschnitt|brennwert|energie|abbildung|kJ|kcal/i.test(t), fertig = (t: string) => (gut(t) ? t.slice(0, 50) : '');
  const de = l.find((z) => /^\W*(?:DE|D)\s*[:|]/.test(z.t)); if (de && fertig(sauber(de.t))) return fertig(sauber(de.t));
  const z = l.find((x) => /^\W*zutaten/i.test(x.t)); if (!z) return '';
  const oben = l.filter((o) => o.y < z.y && z.y - o.y < 4.5 * z.h && Math.abs(o.x - z.x) < 3 * z.h && gut(o.t)).sort((a, b) => a.y - b.y); return oben.length ? fertig(sauber(oben[0].t)) : '';
}
/** Packung fotografiert, aber ohne lesbare Tabelle */
export const istPackung = (l: Textzeile[]) => l.some((z) => /zutaten|ingredients|nährwert|mindestens haltbar|zu verbrauchen/i.test(z.t));
export const etikettMahlzeit = (e: { name: string; kcal: number; ew: number; fluessig: boolean }, menge: number) => ({ name: `${e.name.trim() || 'Produkt'}, ${menge} ${e.fluessig ? 'ml' : 'g'}`, kcal: Math.round((e.kcal * menge) / 100), eiweiss: Math.round((e.ew * menge) / 100) });
