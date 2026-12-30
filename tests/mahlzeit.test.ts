import { describe, expect, it } from 'vitest';
import { LEBENSMITTEL } from '../src/daten/lebensmittel';
import { ANDERES, NAMEN, alsMahlzeit, ausAntwort, erklaere, finde, suchLebensmittel, teilWert, testbericht } from '../src/kern/mahlzeit';

describe('Lebensmittel', () => {
  it('hat plausible Werte und eindeutige Namen', () => {
    expect(LEBENSMITTEL.length).toBeGreaterThan(110); expect(new Set(NAMEN).size).toBe(NAMEN.length);
    for (const l of LEBENSMITTEL) { expect(l.kcal, l.name).toBeGreaterThanOrEqual(0); expect(l.kcal, l.name).toBeLessThanOrEqual(900); expect(l.ew * 4, l.name).toBeLessThanOrEqual(l.kcal * 1.02 + 1); expect(l.g, l.name).toBeGreaterThanOrEqual(10); expect(l.g, l.name).toBeLessThanOrEqual(550); }
    const alle = LEBENSMITTEL.flatMap((l) => [l.name, ...l.auch]).map((x) => x.toLowerCase()); expect(alle.filter((x, i) => alle.indexOf(x) !== i)).toEqual([]);
  });
  it('findet Einträge aus freiem Text', () => {
    const f = (x: string) => finde(x)?.name; expect(f('Basmatireis')).toBe('Reis'); expect(f('gebratenes Hähnchen')).toBe('Hähnchenbrust'); expect(f('BROCCOLI')).toBe('Brokkoli'); expect(f('Spaghetti Bolognese')).toBe('Spaghetti Bolognese'); expect(f('Kartoffelsuppe')).toBe('Suppe'); expect(f('Milchreis')).toBe('Pudding'); expect(f('Eis')).toBe('Eis'); expect(f('Teller')).toBeUndefined(); expect(f('')).toBeUndefined();
    expect(suchLebensmittel('pommes')[0].name).toBe('Pommes frites'); expect(suchLebensmittel('cola')[0].name).toBe('Limonade'); expect(suchLebensmittel('xyz')).toEqual([]);
  });
});
describe('Antwort der KI', () => {
  const a = (teile: unknown) => ausAntwort(JSON.stringify({ teile }));
  it('ordnet zu, lässt Doppeltes weg und Unbekanntes offen', () => {
    expect(a([{ gesehen: 'Reis', lebensmittel: 'Reis' }, { gesehen: 'Jasminreis' }, { gesehen: 'Brokkoli', lebensmittel: ANDERES }, { gesehen: 'Zorbel', lebensmittel: ANDERES }, null, {}])).toEqual([{ gesehen: 'Reis', name: 'Reis', portion: 1 }, { gesehen: 'Brokkoli', name: 'Brokkoli', portion: 1 }, { gesehen: 'Zorbel', name: null, portion: 1 }]);
    expect(a([])).toEqual([]); expect(ausAntwort('kaputt')).toBeNull(); expect(ausAntwort('null')).toBeNull(); expect(ausAntwort('{"teile":3}')).toBeNull();
  });
  it('rechnet Portionen mit festen Werten', () => {
    expect(teilWert({ gesehen: '', name: 'Reis', portion: 1 })).toEqual({ g: 180, kcal: 234, eiweiss: 4.68 }); expect(teilWert({ gesehen: 'x', name: null, portion: 1 }).kcal).toBe(0);
    expect(alsMahlzeit([{ gesehen: '', name: 'Reis', portion: 1.5 }, { gesehen: '', name: 'Hähnchenbrust', portion: 1 }, { gesehen: 'Zorbel', name: null, portion: 1 }])).toEqual({ name: 'Reis, Hähnchenbrust', kcal: 580, eiweiss: 49 });
  });
  it('nennt den genauen Grund', () => {
    expect(erklaere({ modell: 'aus' }).titel).toContain('aus'); expect(erklaere({ modell: 'bereit', fehler: 'keine-bilder' }).titel).toBe('Keine Fotos möglich'); expect(erklaere({ ios: '26.4.0', modell: 'bereit', fehler: 'zu-alt' }).text).toContain('26.4.0');
    const t = testbericht({ ios: '27.1.0', modell: 'bereit', bilder: false, fehler: 'unbekannt', details: 'ModelManagerError 1001' }, '20'); for (const x of ['27.1.0', 'Bilder: nein', 'ModelManagerError 1001', 'Build 20']) expect(t).toContain(x);
  });
});
