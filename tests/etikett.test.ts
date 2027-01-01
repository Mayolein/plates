import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { etikettMahlzeit, istPackung, liesEtikett, type Textzeile } from '../src/kern/etikett';

/** Zeilen mit linker Kante, Höhe und Schriftgröße 20, auf Wunsch gedreht */
const z = (l: [string, number, number, number?][], grad = 0): Textzeile[] => l.map(([t, x, y, h = 20]) => { const a = (grad * Math.PI) / 180, d = (px: number, py: number) => [px * Math.cos(a) - py * Math.sin(a), px * Math.sin(a) + py * Math.cos(a)], [ax, ay] = d(x, y), [bx, by] = d(x + t.length * h * 0.5, y); return { t, ax, ay, bx, by, h }; });
const AUFSTRICH: [string, number, number, number?][] = [['KI-generierte Abbildung', 20, 0], ['DE: Pflanzlicher Aufstrich mit Räuchertofu,', 10, 40], ['pasteurisiert.', 10, 64], ['Zutaten: Sojadrink (Wasser, Sojabohnen), Rapsöl, 17 %', 10, 88], ['geräucherter Tofu (Sojabohnen, Wasser, Speisesalz,', 10, 112], ['Durchschnittliche', 560, 40], ['Nährwerte pro 100 g', 560, 64], ['Energie:', 560, 90], ['1 431 kJ/347 kcal', 690, 90], ['Fett', 560, 116], ['35 g', 820, 116], ['– davon gesättigte', 560, 142], ['Fettsäuren', 580, 166], ['2,5 g', 815, 154], ['Kohlenhydrate', 560, 192], ['1,2 g', 815, 192], ['– davon Zucker', 560, 218], ['0,5 g', 815, 218], ['Ballaststoffe', 560, 244], ['2,0 g', 815, 244], ['Eiweiß', 560, 270], ['5,0 g', 815, 270], ['Salz', 560, 296], ['0,91 g', 810, 296], ['140 g e', 20, 420, 40]];
describe('Nährwerttabelle', () => {
  it('liest den Aufstrich, auch schräg gehalten', () => { for (const g of [0, 4, -7, 15]) expect(liesEtikett(z(AUFSTRICH, g)), String(g)).toEqual({ name: 'Pflanzlicher Aufstrich mit Räuchertofu', kcal: 347, ew: 5, fluessig: false, packung: 140, unsicher: false }); });
  it('nimmt die Spalte je 100, egal wo sie steht', () => {
    const t = (a: string, b: string, k: [string, string], e: [string, string]): [string, number, number][] => [[a, 300, 0], [b, 480, 0], ['Brennwert', 0, 30], [k[0], 300, 30], [k[1], 480, 30], ['Fett', 0, 60], ['10 g', 300, 60], ['3 g', 480, 60], ['Eiweiß', 0, 90], [e[0], 300, 90], [e[1], 480, 90]];
    expect(liesEtikett(z(t('pro 100 g', 'pro 30 g', ['400 kcal', '120 kcal'], ['20 g', '6,0 g'])))).toMatchObject({ kcal: 400, ew: 20 }); expect(liesEtikett(z(t('pro 30 g', 'pro 100 g', ['120 kcal', '400 kcal'], ['6,0 g', '20 g'])))).toMatchObject({ kcal: 400, ew: 20 });
  });
  it('liest Fließtext, Getränke und fehlende kcal', () => {
    expect(liesEtikett(z([['Nährwerte je 100 ml: Brennwert 180 kJ / 42 kcal,', 0, 0], ['Fett 0 g, Kohlenhydrate 10,6 g, davon Zucker 10,6 g,', 0, 24], ['Eiweiß 0 g, Salz 0 g', 0, 48]]))).toMatchObject({ kcal: 42, ew: 0, fluessig: true, unsicher: false });
    expect(liesEtikett(z([['pro 100 g', 300, 0], ['Energie', 0, 30], ['1431 kJ', 300, 30], ['Protein', 0, 60], ['5.0g', 300, 60]]))).toMatchObject({ kcal: 342, ew: 5 });
  });
  it('verkraftet Lesefehler der Texterkennung', () => {
    const falsch: Record<string, string> = { '1 431 kJ/347 kcal': '1431 kJ1347 kc', '5,0 g': '5,Og', 'Nährwerte pro 100 g': 'Nährwerte pro 100 y', Kohlenhydrate: 'Kohlenhydraie', 'Energie:': 'Energie..' };
    expect(liesEtikett(z(AUFSTRICH.map(([t, ...r]) => [falsch[t] ?? t, ...r] as typeof AUFSTRICH[number])))).toMatchObject({ kcal: 347, ew: 5, unsicher: false });
  });
  it('warnt, wenn Werte nicht zusammenpassen oder fehlen', () => {
    expect(liesEtikett(z(AUFSTRICH.map(([t, ...r]) => [t === '5,0 g' ? '50 g' : t, ...r] as typeof AUFSTRICH[number])))?.unsicher).toBe(true); expect(liesEtikett(z(AUFSTRICH.filter(([t]) => t !== 'Eiweiß')))).toMatchObject({ kcal: 347, ew: null, unsicher: true });
  });
  it('erfindet nichts ohne Tabelle', () => {
    expect(liesEtikett([])).toBeNull(); expect(liesEtikett(z([['Bitburger', 0, 0], ['Premium Pils', 0, 30], ['Seit 1817', 0, 60]]))).toBeNull(); expect(liesEtikett(z([['Nur 99 kcal', 0, 0], ['Lecker', 0, 30], ['Neu', 0, 60]]))).toBeNull();
    expect(istPackung(z([['Zutaten: Wasser', 0, 0]]))).toBe(true); expect(istPackung(z([['Bitburger', 0, 0]]))).toBe(false);
  });
  it('rechnet auf die Menge um', () => { expect(etikettMahlzeit({ name: 'Aufstrich', kcal: 347, ew: 5, fluessig: false }, 30)).toEqual({ name: 'Aufstrich, 30 g', kcal: 104, eiweiss: 2 }); });
});

// Läuft nur auf dem Mac in GitHub Actions, mit dem echten Ergebnis von Vision für tests/etikett/*.png.
// Der virtuelle Mac kann nur das schnelle, grobe Verfahren. Lücken sind dort erlaubt, aber dann muss die App warnen und darf nichts Falsches behaupten.
it.skipIf(!process.env.ETIKETT)('Apples Texterkennung', () => {
  const t = JSON.parse(readFileSync(process.env.ETIKETT!, 'utf8')) as Textzeile[], e = liesEtikett(t); console.log(JSON.stringify(e), t.map((x) => x.t).join(' | '));
  expect(e).toMatchObject({ kcal: 347, fluessig: false }); expect(e!.name).toMatch(/^Cremiger Aufstri.h mit Paprika$/i); expect(e!.unsicher ? [5, null] : [5]).toContain(e!.ew);
});
