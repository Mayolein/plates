import type { Messung } from '../kern/energie';
import type { Training, Wiegen } from '../kern/typen';
/** Apple Health gibt es nur auf dem iPhone. Diese Fassung läuft überall sonst. */
export const verfuegbar = () => false;
export async function verbinde(): Promise<boolean> { return false; }
export async function holeSport(_seit: number): Promise<Messung[]> { return []; }
export async function holeGewicht(_seit: number): Promise<Wiegen[]> { return []; }
export async function schreibeTraining(_t: Training, _kg: number): Promise<void> {}
