export const TAG = 86_400_000;
export const STUNDE = 3_600_000;
/** Mitternacht am selben Tag, Ortszeit */
export const tagesbeginn = (t: number) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
/** Montag 0 Uhr der Woche, auch über die Zeitumstellung hinweg */
export const wochenbeginn = (t: number) => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
export const plusTage = (t: number, n: number) => { const d = new Date(t); d.setDate(d.getDate() + n); return d.getTime(); };
/** Kalendertage zwischen zwei Zeitpunkten */
export const tageZwischen = (a: number, b: number) => Math.round((tagesbeginn(b) - tagesbeginn(a)) / TAG);
export const wochenZwischen = (a: number, b: number) => Math.round(tageZwischen(wochenbeginn(a), wochenbeginn(b)) / 7);
export const tagKey = (t: number) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const WT = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const MO = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
export const wochentag = (t: number) => WT[new Date(t).getDay()];
export const datum = (t: number) => { const d = new Date(t); return `${d.getDate()}. ${MO[d.getMonth()]}`; };
export const datumKurz = (t: number) => { const d = new Date(t); return `${d.getDate()}.${d.getMonth() + 1}.`; };
export const relativ = (t: number, jetzt: number) => { const n = tageZwischen(t, jetzt); return n <= 0 ? 'heute' : n === 1 ? 'gestern' : n < 14 ? `vor ${n} Tagen` : n < 60 ? `vor ${Math.round(n / 7)} Wochen` : `vor ${Math.round(n / 30)} Monaten`; };
