import { WorkoutActivityType, isHealthDataAvailable, queryQuantitySamples, queryWorkoutSamples, requestAuthorization, saveWorkoutSample } from '@kingstinct/react-native-healthkit';
import type { Lauf, Training, Wiegen } from '../kern/typen';
import { tagKey } from '../kern/zeit';

const ART: Partial<Record<WorkoutActivityType, string>> = { [WorkoutActivityType.running]: 'Laufen', [WorkoutActivityType.hiking]: 'Wandern', [WorkoutActivityType.cycling]: 'Radfahren' };
export const verfuegbar = () => isHealthDataAvailable();
export const verbinde = () => requestAuthorization({ toRead: ['HKWorkoutTypeIdentifier', 'HKQuantityTypeIdentifierBodyMass'], toShare: ['HKWorkoutTypeIdentifier'] });
const meter = (q?: { quantity: number; unit: string }) => (!q ? 0 : q.quantity * ({ m: 1, km: 1000, mi: 1609.344 }[q.unit] ?? 1));
const sekunden = (q: { quantity: number; unit: string }) => q.quantity * ({ s: 1, min: 60, h: 3600 }[q.unit] ?? 1);

export async function holeLaeufe(seit: number): Promise<Lauf[]> {
  const alle = await queryWorkoutSamples({ limit: 400, ascending: false, filter: { date: { startDate: new Date(seit) } } });
  return alle.flatMap((w): Lauf[] => {
    const art = ART[w.workoutActivityType]; if (!art) return [];
    return [{ id: w.uuid, beginn: w.startDate.getTime(), minuten: Math.round(sekunden(w.duration) / 60), km: Math.round(meter(w.totalDistance) / 10) / 100, art }];
  });
}
export async function holeGewicht(seit: number): Promise<Wiegen[]> {
  const alle = await queryQuantitySamples('HKQuantityTypeIdentifierBodyMass', { limit: 400, ascending: true, unit: 'kg', filter: { date: { startDate: new Date(seit) } } });
  return [...new Map(alle.map((s) => [tagKey(s.startDate.getTime()), Math.round(s.quantity * 10) / 10])).entries()].map(([tag, kg]) => ({ tag, kg }));
}
/** Nur Dauer und Art. Kalorien schätzt die App nicht, damit Health keine erfundenen Werte bekommt. */
export async function schreibeTraining(t: Training): Promise<void> {
  await saveWorkoutSample(WorkoutActivityType.traditionalStrengthTraining, [], new Date(t.beginn), new Date(t.ende), undefined, { HKExternalUUID: t.id });
}
