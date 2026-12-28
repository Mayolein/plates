// Schreibt src/daten/medien.ts neu: Metro braucht für jede Datei ein festes require()
import { readdirSync, writeFileSync } from 'node:fs';
const ids = readdirSync('assets/uebungen').filter((f) => f.endsWith('.mp4')).map((f) => f.slice(0, -4)).sort(), k = readdirSync('assets/koerper').filter((f) => f.endsWith('.webp'));
const teil = (a) => `{ basis: require('../../assets/koerper/${a}_basis.webp'), gruppen: { ${k.filter((f) => f.startsWith(a + '_') && !f.includes('basis')).map((f) => `${f.slice(2, -5)}: require('../../assets/koerper/${f}')`).join(', ')} } }`;
writeFileSync('src/daten/medien.ts', `// Erzeugt von werkzeug/medien.mjs
import type { Muskel } from '../kern/typen';
export const FILM: Record<string, number> = {
${ids.map((i) => `  '${i}': require('../../assets/uebungen/${i}.mp4'),`).join('\n')}
};
export const BILD: Record<string, number> = {
${ids.map((i) => `  '${i}': require('../../assets/uebungen/${i}.webp'),`).join('\n')}
};
export const KOERPER: Record<'v' | 'h', { basis: number; gruppen: Partial<Record<Muskel, number>> }> = {
  v: ${teil('v')},
  h: ${teil('h')},
};
`);
console.log(ids.length, 'Übungen');
