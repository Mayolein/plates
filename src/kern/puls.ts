/** Bluetooth "Heart Rate Measurement" (0x2A37): Byte 0 sagt, ob der Wert ein oder zwei Bytes hat */
export function liesPuls(base64: string): number | null {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', b: number[] = [];
  let puffer = 0, bits = 0;
  for (const c of base64.replace(/=+$/, '')) { const v = A.indexOf(c); if (v < 0) return null; puffer = ((puffer << 6) | v) & 0xffffff; bits += 6; if (bits >= 8) { bits -= 8; b.push((puffer >> bits) & 255); } }
  if (b.length < 2) return null;
  const w = b[0] & 1 ? (b.length >= 3 ? b[1] | (b[2] << 8) : 0) : b[1];
  return w >= 25 && w <= 240 ? w : null;
}
/** Zone 1 bis 5 aus der üblichen Schätzung 208 − 0,7 × Alter */
export const maxPuls = (alter: number) => Math.round(208 - 0.7 * alter);
export const zone = (bpm: number, max: number) => { const a = bpm / max; return a < 0.6 ? 1 : a < 0.7 ? 2 : a < 0.8 ? 3 : a < 0.9 ? 4 : 5; };
