import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { ROLLEN, UEBUNGEN, uebung } from '../src/daten/uebungen';
import type { Gym, Profil, Satz, Training } from '../src/kern/typen';
import { einstieg, nachSatz, pause, progression, rampe, runde, scheiben, letztesMal, schritt, vorschlag } from '../src/kern/gewicht';
import { einheit, pruefe } from '../src/kern/bestand';
import { PPL, PROGRAMME, programm, alternativen, fuerGym, geht, minuten, naechsteEinheit, naechsteTermine } from '../src/kern/plan';
import { bewegt, e1rm, erholung, neueRekorde, prognose, rekorde, saetzeJeMuskel, streak, volumen, wochen } from '../src/kern/statistik';
import { abzeichen, bisLevel, boni, fortschritt, hantelKg, muskelScheibe, stand } from '../src/kern/level';
import { bedarf, grundumsatz } from '../src/kern/ernaehrung';
import { TAG, plusTage, tagKey, tageZwischen, wochenbeginn } from '../src/kern/zeit';
import { kg, lies, schlicht, tonnen, uhr, zahl } from '../src/kern/format';

const JETZT = new Date(2026, 11, 28, 18).getTime();
const G: Gym = { id: 'a', name: 'A', hat: ['lang', 'kurz', 'kabel', 'masch', 'stange'] }, B: Gym = { ...G, id: 'b', name: 'B' }, H: Gym = { id: 'h', name: 'Hotel', hat: ['kurz'], kurzMax: 24 };
const P: Profil = { name: 'M', geschlecht: 'm', geburtsjahr: 1995, groesse: 182, gewicht: 80, erfahrung: 1, tage: 3, ziel: 'aufbau', alltag: 0 };
let n = 0;
const S = (k: number, w: number, r: number, m = 3): Satz[] => Array.from({ length: m }, () => ({ kg: k, wdh: w, rir: r, zeit: 0 }));
const T = (vorTagen: number, e: Record<string, Satz[]>, gym = 'a', einheit: number | null = 0): Training => { const t = plusTage(JETZT, -vorTagen); return { id: 't' + n++, name: 'x', einheit, beginn: t, ende: t + 3600_000, gym, koerper: 80, eintraege: Object.entries(e).map(([u, saetze]) => ({ uebung: u, saetze })) }; };
const BANK = 'barbell-bench-press', LAT = 'wide-grip-lat-pulldown', SEIT = 'dumbbell-lateral-raise';

describe('Katalog', () => {
  it('ist vollständig', () => {
    expect(UEBUNGEN).toHaveLength(188);
    expect(new Set(UEBUNGEN.map((u) => u.name)).size).toBe(188);
    for (const u of UEBUNGEN) { expect(u.haupt.length, u.id).toBeGreaterThan(0); expect(u.schritt > 0, u.id).toBe(u.ueblich > 0); expect(u.wdh, u.id).toBeTruthy(); }
    for (const l of Object.values(ROLLEN)) for (const id of l) uebung(id);
  });
  it('hat zu jeder Übung Clip und Vorschaubild', () => {
    const fehlt = UEBUNGEN.filter((u) => !existsSync(`assets/uebungen/${u.id}.mp4`) || !existsSync(`assets/uebungen/${u.id}.webp`)).map((u) => u.id);
    expect(fehlt).toEqual([]);
  });
});

describe('Gewichtsvorschlag', () => {
  const v = (id: string, t: Training[], g = G, p = P) => vorschlag(id, t, g, p, JETZT);
  it('startet vorsichtig mit Testsatz', () => { const x = v(BANK, []); expect(x.art).toBe('start'); expect(x.test).toBe(true); expect(x.kg).toBe(52.5); });
  it('gibt Leichteren und Einsteigern weniger', () => {
    expect(einstieg(uebung(BANK), { ...P, gewicht: 60 })).toBeLessThan(52.5);
    expect(einstieg(uebung(BANK), { ...P, erfahrung: 0, geschlecht: 'w', gewicht: 55 })).toBe(20);
  });
  it('geht hoch, wenn alle Sätze das obere Ziel schaffen', () => { const x = v(BANK, [T(3, { [BANK]: S(80, 10, 2) })]); expect([x.kg, x.art, x.ziel]).toEqual([82.5, 'hoch', 6]); });
  it('geht hoch, wenn viel Reserve da war', () => expect(v(BANK, [T(3, { [BANK]: S(80, 8, 3) })]).kg).toBe(82.5));
  it('springt zwei Schritte bei sehr viel Reserve, höchstens 10 %', () => { expect(v(BANK, [T(3, { [BANK]: S(80, 8, 4) })]).kg).toBe(85); expect(v(BANK, [T(3, { [BANK]: S(30, 8, 4) })]).kg).toBe(32.5); });
  it('hält das Gewicht und will eine Wiederholung mehr', () => { const x = v(BANK, [T(3, { [BANK]: S(80, 8, 2) })]); expect([x.kg, x.art, x.ziel]).toEqual([80, 'gleich', 9]); });
  it('geht runter, wenn das Ziel klar verfehlt wurde', () => { const x = v(BANK, [T(3, { [BANK]: S(80, 4, 0) })]); expect(x.art).toBe('runter'); expect(x.kg).toBe(75); });
  it('nimmt bei leichten Kurzhanteln kleine Schritte', () => expect(v(SEIT, [T(3, { [SEIT]: S(8, 15, 2) })]).kg).toBe(9));
  it('Pausen: 1 Woche nichts, 12 Tage 90 %, 3 Wochen 80 %, 8 Wochen 60 %', () => {
    const w = (d: number) => v(BANK, [T(d, { [BANK]: S(100, 8, 2) })]).kg;
    expect([w(7), w(9), w(12), w(14), w(21), w(28), w(56)]).toEqual([100, 100, 90, 80, 80, 80, 60]);
  });
  it('nach 3 Wochen Pause: eine leichte Woche, dann normal', () => {
    const alt = T(28, { [BANK]: S(100, 8, 2) });
    const x = v(BANK, [alt, T(5, { [BANK]: S(80, 8, 2) })]); expect(x.kg).toBe(80); expect(x.sonst).toBe(100);
    expect(v(BANK, [alt, T(5, { [BANK]: S(80, 8, 4) })]).kg).toBe(85);
    expect(v(BANK, [alt, T(5, { [BANK]: S(80, 4, 0) })]).kg).toBeLessThan(80);
  });
  it('lange Pause steigert Woche für Woche', () => {
    const alt = T(80, { [BANK]: S(100, 8, 2) }), ab = (tage: number) => v(BANK, [alt, ...[tage, tage - 7, tage - 14].filter((d) => d > 0).map((d) => T(d, { [BANK]: S(60, 8, 2) }))]).kg;
    expect([ab(2), ab(8), ab(15)]).toEqual([60, 70, 85]);
  });
  it('Vor-Pausen-Gewicht ist die Obergrenze in der Rückkehr', () => { const x = v(BANK, [T(30, { [BANK]: S(100, 10, 4) })]); expect(x.kg).toBe(60); });
  it('Pause gilt je Muskel: Beine frisch, Brust nicht', () => {
    const t = [T(20, { [BANK]: S(100, 8, 2), 'barbell-back-squat': S(120, 8, 2) }), T(3, { 'barbell-back-squat': S(100, 8, 2) })];
    expect(v(BANK, t).art).toBe('pause');
  });
  it('Körpergewicht: weniger Wiederholungen nach der Pause', () => { const x = v('push-up', [T(20, { 'push-up': S(0, 20, 2) })]); expect([x.ziel, x.art]).toEqual([16, 'pause']); });
  it('Maschinen: neues Gym bekommt Testsatz, freies Gewicht nicht', () => {
    const t = [T(3, { [LAT]: S(60, 10, 2), [BANK]: S(80, 8, 2) })];
    expect(v(LAT, t, B)).toMatchObject({ art: 'test', kg: 55, test: true }); expect(v(LAT, t, G).kg).toBe(60); expect(v(BANK, t, B).kg).toBe(80);
  });
  it('merkt sich das Maschinengewicht je Gym', () => { const t = [T(6, { [LAT]: S(60, 10, 2) }, 'a'), T(3, { [LAT]: S(40, 10, 2) }, 'b')]; expect(v(LAT, t, G).kg).toBe(60); expect(v(LAT, t, B).kg).toBe(40); });
  it('Letztes Mal: neueste Sätze, an Maschinen aus demselben Gym, ähnliche nur als Notlösung', () => {
    const a = T(9, { [BANK]: S(80, 8, 2) }), b = T(3, { [BANK]: S(82.5, 7, 1) }), M = 'lever-seated-row', x = letztesMal(BANK, [a, b], G)!; expect([x.saetze[0].kg, x.t]).toEqual([82.5, b.beginn]); expect(letztesMal(BANK, [], G)).toBeNull();
    const hier = T(9, { [M]: S(60, 10, 2) }), dort = { ...T(3, { [M]: S(35, 10, 2) }), gym: 'anderswo' }; expect(letztesMal(M, [hier, dort], G)!.saetze[0].kg).toBe(60); expect(letztesMal(M, [dort], G)!.saetze[0].kg).toBe(35);
    const f = { ...hier, eintraege: hier.eintraege.map((e) => ({ ...e, fremd: 'Machine Row' })) }; expect(letztesMal(M, [f, dort], G)!.fremd).toBeUndefined(); expect(letztesMal(M, [f], G)!.fremd).toBe('Machine Row');
  });
  it('deckelt Kurzhanteln und erhöht die Wiederholungen', () => { const id = 'dumbbell-bench-press', x = v(id, [T(3, { [id]: S(30, 10, 2) })], H); expect([x.kg, x.art]).toEqual([24, 'deckel']); expect(x.ziel).toBeGreaterThan(11); expect(x.wdh[1]).toBeGreaterThanOrEqual(x.ziel); });
  it('lange nicht gemachte Übung startet leichter, obwohl der Muskel im Training war', () => { const x = v(BANK, [T(70, { [BANK]: S(80, 8, 2) }), ...Array.from({ length: 12 }, (_, i) => T(60 - i * 5, { 'push-up': S(0, 12, 2) }))]); expect([x.art, x.kg]).toEqual(['test', 72.5]); });
  it('rundet passend zum Gerät', () => { const u = uebung(BANK); expect(runde(u, 61)).toBe(60); expect(runde(u, 5)).toBe(20); expect(schritt(uebung(SEIT), 10, -1)).toBe(9); expect(schritt(uebung(SEIT), 9, 1)).toBe(10); expect(schritt(u, 20, -1)).toBe(20); });
  it('passt nach jedem Satz an', () => {
    const u = uebung(BANK), s = (w: number, r: number) => nachSatz(u, { kg: 80, wdh: w, rir: r, zeit: 0 }).kg;
    expect([s(8, 2), s(8, 4), s(8, 3), s(8, 0), s(10, 0), s(4, 1), s(4, 4)]).toEqual([80, 85, 82.5, 77.5, 80, 77.5, 80]);
  });
  it('liest das Arbeitsgewicht aus gemischten Sätzen', () => { const x = progression(uebung(BANK), [...S(80, 10, 4, 1), ...S(85, 8, 2, 2)]); expect([x.alt, x.kg]).toEqual([85, 85]); });
  it('Pausensuche verträgt leere und einzelne Daten', () => { expect(pause([], JETZT)).toBeNull(); expect(pause([JETZT], JETZT)).toBeNull(); expect(rampe(9)).toEqual([]); });
  it('Scheiben ergeben immer das Gewicht', () => { for (let w = 20; w <= 300; w += 2.5) expect(20 + 2 * scheiben(w).reduce((a, b) => a + b, 0)).toBe(w); });
});

describe('Plan', () => {
  it('trifft jeden Muskel, große mindestens zweimal', () => {
    for (const p of Object.values(PROGRAMME)) for (const m of ['brust', 'ruecken', 'vorne', 'hinten'] as const) {
      const mal = p.filter((e) => e.zeilen.some((z) => [...uebung(z.uebung).haupt, ...(m === 'brust' ? [] : uebung(z.uebung).helfer)].includes(m))).length;
      expect(mal, m).toBeGreaterThanOrEqual(2);
    }
  });
  it('findet in jedem Gym Ersatz ohne Doppelte', () => {
    for (const g of [G, H, { ...H, hat: [] }]) for (const p of Object.values(PROGRAMME)) for (const e of p) {
      const z = fuerGym(e.zeilen, g as Gym); expect(z.length).toBeGreaterThanOrEqual(e.zeilen.length - (g.hat.length ? 0 : 1)); expect(new Set(z.map((x) => x.uebung)).size).toBe(z.length); for (const x of z) expect(geht(uebung(x.uebung), g as Gym)).toBe(true);
    }
  });
  it('Alternativen passen zum Muskel und enthalten nie sich selbst', () => { for (const u of UEBUNGEN) { const a = alternativen(u.id, G); expect(a.some((x) => x.id === u.id)).toBe(false); } expect(alternativen(BANK, H)[0].id).toBe('dumbbell-bench-press'); });
  it('dreht die Einheiten reihum und ignoriert freie Trainings und andere Pläne', () => {
    const N = (d: number, name: string, e: number | null) => ({ ...T(d, {}, 'a', e), name }), drei = { tage: 3 } as const, ppl = { tage: 2, split: 'ppl' } as const;
    expect(naechsteEinheit([], drei)).toBe(0); expect(naechsteEinheit([N(3, 'Ganzkörper', 2)], drei)).toBe(0); expect(naechsteEinheit([N(3, 'Unterkörper', 1), N(1, 'Freies Training', null)], drei)).toBe(2);
    expect(naechsteEinheit([N(3, 'Ganzkörper A', 0)], ppl)).toBe(0); expect(naechsteEinheit([N(9, 'Push', 0), N(6, 'Pull', 1), N(3, 'Ganzkörper B', 1)], ppl)).toBe(2); expect(naechsteEinheit([N(1, 'Beine', 2)], ppl)).toBe(0); expect(naechsteEinheit([N(1, 'Beine', 2)], { tage: 2 })).toBe(0);
  });
  it('Push, Pull, Beine: jeder große Muskel hat seinen Tag, Ersatz ohne Doppelte, eigener Plan bleibt erhalten', () => {
    for (const [i, m] of [[0, 'brust'], [1, 'ruecken'], [2, 'vorne'], [2, 'hinten']] as const) expect(PPL[i].zeilen.some((z) => uebung(z.uebung).haupt.includes(m)), m).toBe(true);
    for (const g of [G, H, { ...H, hat: [] }]) for (const e of PPL) { const z = fuerGym(e.zeilen, g as Gym); expect(z.length, e.name).toBeGreaterThanOrEqual(e.zeilen.length - (g.hat.length ? 0 : 2)); expect(new Set(z.map((x) => x.uebung)).size).toBe(z.length); }
    const b = pruefe({ version: 1, profil: { ...P, tage: 2, split: 'ppl' }, plaene: { 'ppl:2': PPL[2].zeilen.slice(0, 2), 'ppl:3': PPL[0].zeilen } })!;
    expect(programm(b.profil!)).toBe(PPL); expect(Object.keys(b.plaene)).toEqual(['ppl:2']); expect(einheit(b, 2, JETZT).zeilen).toHaveLength(2); expect(einheit(b, 0, JETZT).name).toBe('Push');
    expect(pruefe({ version: 1, profil: { ...P, split: 'quatsch' } })!.profil).not.toHaveProperty('split');
  });
  it('Termine liegen nie in der Vergangenheit und steigen', () => { for (const t of [2, 3, 4] as const) for (const d of [0, 1, 5, 30]) { const x = naechsteTermine([T(d, {})], t, JETZT, 8); expect(x[0]).toBeGreaterThanOrEqual(JETZT - TAG); for (let i = 1; i < 8; i++) expect(x[i]).toBeGreaterThan(x[i - 1]); } });
  it('Dauer', () => expect(minuten(17)).toBe(55));
});

describe('Statistik', () => {
  it('bewegte Kilos', () => { const s = S(20, 10, 2, 1)[0]; expect(bewegt(uebung('dumbbell-bench-press'), s, 80)).toBe(400); expect(bewegt(uebung('one-arm-dumbbell-row'), s, 80)).toBe(200); expect(bewegt(uebung('pull-up'), { ...s, kg: 0 }, 80)).toBe(800); });
  it('Maximalkraft', () => { expect(e1rm({ kg: 100, wdh: 1, rir: 0, zeit: 0 })).toBe(100); expect(e1rm({ kg: 100, wdh: 5, rir: 1, zeit: 0 })).toBe(120); expect(e1rm({ kg: 100, wdh: 20, rir: 0, zeit: 0 })).toBe(0); expect(e1rm({ kg: 100, wdh: 0, rir: 0, zeit: 0 })).toBe(0); });
  it('Rekorde erst ab dem zweiten Mal', () => { const a = T(5, { [BANK]: S(80, 8, 2) }), b = T(1, { [BANK]: S(82.5, 8, 2) }); expect(neueRekorde([], a)).toEqual([]); expect(neueRekorde([a], b)).toHaveLength(1); expect(rekorde([a, b])[0].kg).toBe(82.5); });
  it('Streak: Wochen zählen, Pause friert ein, 5 freie Wochen beenden', () => {
    const w = (k: number) => [T(k * 7, { [BANK]: S(1, 1, 1) }), T(k * 7, { [BANK]: S(1, 1, 1) })], st = (l: number[]) => streak(l.flatMap(w), 3, JETZT);
    expect(st([]).wochen).toBe(0); expect(st([2, 1, 0]).wochen).toBe(3); expect(st([2, 1])).toMatchObject({ wochen: 2, gefroren: false });
    expect(st([6, 5, 1])).toMatchObject({ wochen: 3 }); expect(st([5, 4])).toMatchObject({ wochen: 2, gefroren: true }); expect(st([9, 8, 7])).toMatchObject({ wochen: 0, rekord: 3 }); expect(st([8, 7, 1]).wochen).toBe(1);
  });
  it('Sätze je Muskel', () => { const x = saetzeJeMuskel([T(0, { [BANK]: S(80, 8, 2, 4) })], wochenbeginn(JETZT), JETZT + 1); expect([x.brust, x.arme, x.vorne]).toEqual([4, 2, 0]); });
  it('Wochenbalken', () => { const w = wochen([T(0, { [BANK]: S(100, 10, 2, 1) }), T(7, { [BANK]: S(100, 10, 2, 1) })], 4, JETZT); expect(w.map((x) => x.kg)).toEqual([0, 0, 1000, 1000]); });
  it('Erholung klingt ab, Läufe zählen für die Beine', () => {
    const z = (d: number, laeufe = [] as never[]) => Object.fromEntries(erholung([T(d, { [BANK]: S(80, 8, 1, 6) })], laeufe, JETZT + 3600_000).map((x) => [x.muskel, x.zustand]));
    expect(z(0).brust).toBe('muede'); expect(z(1).brust).toBe('fast'); expect(z(3).brust).toBe('bereit'); expect(z(0).vorne).toBe('bereit');
    expect(erholung([], [{ id: 'l', beginn: JETZT - 3600_000, minuten: 60, km: 10, art: 'Laufen' }], JETZT).find((x) => x.muskel === 'waden')!.zustand).toBe('muede');
  });
  it('Prognose bleibt vernünftig', () => { const p = Array.from({ length: 12 }, (_, i) => ({ t: JETZT - (12 - i) * 7 * TAG, wert: 80 + i })), f = prognose(p); expect(f).toHaveLength(7); expect(f[6].wert).toBeGreaterThan(91); expect(f[6].wert).toBeLessThan(97); expect(prognose(p.slice(0, 3))).toEqual([]); });
});

describe('Level', () => {
  it('alle 25 t ein Level, jedes Level 2,5 kg', () => { expect(stand(0)).toMatchObject({ level: 0, hantel: 20 }); expect(stand(24_999).level).toBe(0); expect(stand(25_000)).toMatchObject({ level: 1, inLevel: 0, hantel: 22.5 }); expect(hantelKg(33)).toBe(102.5); });
  it('Boni', () => {
    const e = { [BANK]: S(80, 8, 2) }, a = T(40, e), c0 = T(20, e), c1 = T(18, e), c2 = T(16, e), namen = (v: Training[], t: Training) => boni(v, t, 3).map((b) => b.name);
    expect(namen([], a)).toEqual([]); expect(namen([a], c0)).toContain('Comeback'); expect(namen([a, c0], c1)).not.toContain('Drei nach der Pause'); expect(namen([a, c0, c1], c2)).toContain('Drei nach der Pause'); expect(namen([a], T(39, e, 'b'))).toContain('Neues Gym');
  });
  it('Fortschritt summiert Volumen und Boni', () => { const t = [T(5, { [BANK]: S(100, 10, 2, 5) }), T(3, { [BANK]: S(110, 10, 2, 5) })], f = fortschritt(t, 3); expect(f.total).toBe(5000 + 5500 + 500); expect(f.muskeln.brust).toBe(10_500); expect(bisLevel(f.rest, t, f, 7000)).toBe(2); });
  it('Muskelscheiben', () => { expect(muskelScheibe(0)).toMatchObject({ scheibe: 5, naechste: 10 }); expect(muskelScheibe(25_000).scheibe).toBe(10); expect(muskelScheibe(999_999)).toMatchObject({ gold: true, anteil: 1, naechste: null }); });
});

describe('Ernährung', () => {
  it('Formel', () => { expect(grundumsatz(P, 2026)).toBe(800 + 1137.5 - 155 + 5); const b = bedarf(P, [], [], [], JETZT); expect(b.gelernt).toBe(false); expect(b.eiweiss).toBe(130); expect(b.ziel).toBeGreaterThan(b.erhalt); });
  it('lernt aus dem Gewichtsverlauf', () => {
    const essen = Array.from({ length: 27 }, (_, i) => ({ id: '' + i, zeit: plusTage(JETZT, -1 - i), name: '', kcal: 2500, eiweiss: 100 })), w = (d: number) => Array.from({ length: 9 }, (_, i) => ({ tag: tagKey(plusTage(JETZT, -27 + i * 3)), kg: 80 + d * i * 3 }));
    expect(bedarf(P, [], essen, w(0), JETZT)).toMatchObject({ gelernt: true, erhalt: 2500 }); expect(bedarf(P, [], essen, w(-0.03), JETZT).erhalt).toBe(2730);
  });
});

describe('Hilfen', () => {
  it('Zahlen auf Deutsch', () => { expect([kg(62.5), kg(60), zahl(12345), tonnen(838_200), tonnen(1250), uhr(125), zahl(-3)]).toEqual(['62,5', '60', '12.345', '838 t', '1,3 t', '2:05', '−3']); expect(lies('72,5')).toBe(72.5); expect(lies('')).toBeNull(); expect(lies('abc')).toBeNull(); });
  it('Suche ohne Umlaute', () => { expect(schlicht('Bankdrücken')).toBe('bankdrucken'); expect(schlicht('Fliegende drueck')).toBe('fliegende druck'); });
  it('Zeitumstellung verschiebt keine Tage', () => { const a = new Date(2026, 9, 24, 12).getTime(), b = new Date(2026, 9, 26, 12).getTime(); expect(tageZwischen(a, b)).toBe(2); expect(wochenbeginn(b)).toBe(new Date(2026, 9, 26).getTime()); });
});

describe('Ein Jahr simuliert', () => {
  it.each([1, 2, 3, 4, 5, 6])('bleibt stabil und wird stärker (Lauf %i)', (saat) => {
    let z = saat * 7919; const zufall = () => (z = (z * 16807) % 2147483647) / 2147483647, max: Record<string, number> = {}, l: Training[] = [], gyms = [G, B, H], start = new Date(2026, 0, 5, 18).getTime();
    let tag = 0; const erste: Record<string, number> = {}, letzte: Record<string, number> = {};
    while (tag < 365) {
      const t0 = plusTage(start, tag), gym = gyms[zufall() < 0.75 ? 0 : 1 + Math.floor(zufall() * 2)], i = naechsteEinheit(l, { tage: 3 }), zeilen = fuerGym(PROGRAMME[3][i].zeilen, gym);
      const eintraege = zeilen.map((q) => {
        const u = uebung(q.uebung), v = vorschlag(u.id, l, gym, P, t0); max[u.id] ??= (u.ueblich || 60) * 1.35;
        expect(v.kg, u.id).toBeGreaterThanOrEqual(0); expect(Number.isFinite(v.ziel)).toBe(true); expect(v.kg).toBeLessThanOrEqual(max[u.id] * 1.15); expect(v.ziel).toBeGreaterThan(0); expect(v.grund.length).toBeGreaterThan(20);
        if (u.geraet === 'lang') expect((v.kg * 100) % 250).toBe(0); if (u.geraet.startsWith('kurz') && gym.kurzMax) expect(v.kg).toBeLessThanOrEqual(gym.kurzMax);
        let kgJetzt = v.kg; const saetze: Satz[] = [];
        for (let k = 0; k < q.saetze; k++) { const moeglich = u.schritt ? Math.floor(30 * ((max[u.id] * (1 - k * 0.02)) / kgJetzt - 1)) : 14 + Math.floor(tag / 60), wdh = Math.max(1, Math.min(v.ziel, moeglich)), s = { kg: kgJetzt, wdh, rir: Math.max(0, Math.min(4, moeglich - wdh)), zeit: t0 }; saetze.push(s); kgJetzt = nachSatz(u, s, gym).kg; }
        max[u.id] *= 1.002; erste[u.id] ??= Math.max(...saetze.map((s) => s.kg)); letzte[u.id] = Math.max(...saetze.map((s) => s.kg)); return { uebung: u.id, saetze };
      });
      l.push({ id: 's' + l.length, name: PROGRAMME[3][i].name, einheit: i, beginn: t0, ende: t0 + 3000_000, gym: gym.id, koerper: 80, eintraege });
      tag += zufall() < 0.03 ? 14 + Math.floor(zufall() * 30) : 2 + Math.floor(zufall() * 2);
    }
    expect(letzte[BANK]).toBeGreaterThan(erste[BANK] * 1.1);
    const f = fortschritt(l, 3), ende = plusTage(start, 366); expect(f.total).toBeGreaterThan(l.reduce((a, t) => a + volumen(t), 0)); expect(f.level).toBeGreaterThan(5);
    const s = streak(l, 3, ende); expect(s.rekord).toBeGreaterThanOrEqual(s.wochen); expect(abzeichen(l, f, s.rekord).filter((a) => a.da).length).toBeGreaterThan(3); expect(erholung(l, [], ende)).toHaveLength(8);
  });
});
