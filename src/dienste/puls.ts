export interface PulsStand { zustand: 'aus' | 'sucht' | 'verbunden' | 'fehler'; bpm: number | null; geraete: { id: string; name: string }[]; fehler?: string }
export const verfuegbar = () => false;
const aus: PulsStand = { zustand: 'aus', bpm: null, geraete: [] };
export const stand = () => aus;
export const beobachte = (_h: () => void) => () => {};
export async function suche() {}
export async function verbinde(_id: string, _name: string) {}
export function trenne() {}
