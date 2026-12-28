export interface PausenInfo { uebung: string; naechster: string; bis: number; dauer: number }
/** Mitteilung und Live-Aktivität gibt es nur auf dem iPhone */
export async function erlaube(): Promise<boolean> { return false; }
export async function zeige(_p: PausenInfo): Promise<void> {}
export async function weg(): Promise<void> {}
