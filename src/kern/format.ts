export const zahl = (n: number, stellen = 0) => {
  const r = Math.round(Math.abs(n) * 10 ** stellen) / 10 ** stellen, [g, k = ''] = String(r).split('.');
  return (n < 0 && r > 0 ? '−' : '') + g.replace(/\B(?=(\d{3})+$)/g, '.') + (k ? ',' + k : '');
};
/** 62.5 wird zu "62,5", 60 bleibt "60" */
export const kg = (n: number) => zahl(n, 2);
export const tonnen = (n: number) => { const r = Math.round(n / 100) / 10; return (r >= 100 ? zahl(r) : r.toFixed(1).replace('.', ',')) + ' t'; };
export const uhr = (sek: number) => { const s = Math.max(0, Math.round(sek)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export const mz = (n: number, eins: string, viele: string) => `${zahl(n)} ${n === 1 ? eins : viele}`;
export const wdhText = ([a, b]: [number, number], zeit = false) => `${a} bis ${b}${zeit ? ' Sek.' : ''}`;
/** Für die Suche: klein, ohne Umlaute und Akzente */
export const schlicht = (x: string) => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/([aou])e/g, '$1');
/** Eingaben wie "72,5" lesen */
export const lies = (x: string) => { const n = Number(x.trim().replace(',', '.')); return x.trim() && Number.isFinite(n) ? n : null; };
