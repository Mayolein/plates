import { WorkoutActivityType, isHealthDataAvailable, queryQuantitySamples, queryWorkoutSamples, requestAuthorization, saveWorkoutSample } from '@kingstinct/react-native-healthkit';
import type { Messung } from '../kern/energie';
import type { Training, Wiegen } from '../kern/typen';
import { ausHealth } from '../kern/sport';
import { tagKey } from '../kern/zeit';

export const verfuegbar = () => isHealthDataAvailable();
export const verbinde = () => requestAuthorization({ toRead: ['HKWorkoutTypeIdentifier', 'HKQuantityTypeIdentifierBodyMass', 'HKQuantityTypeIdentifierActiveEnergyBurned'], toShare: ['HKWorkoutTypeIdentifier'] });
const meter = (q?: { quantity: number; unit: string }) => (!q ? 0 : q.quantity * ({ m: 1, km: 1000, mi: 1609.344 }[q.unit] ?? 1));
const sekunden = (q: { quantity: number; unit: string }) => q.quantity * ({ s: 1, min: 60, h: 3600 }[q.unit] ?? 1);

const kcalVon = (q?: { quantity: number; unit: string }) => { const f = { kcal: 1, Cal: 1, cal: 0.001, kJ: 1 / 4.184, J: 1 / 4184 }[q?.unit ?? '']; return q && f && q.quantity > 0 ? Math.round(q.quantity * f) : undefined; };
/** Alles, was Plates als Krafttraining erfasst. Das gibt keinen eigenen Eintrag, sondern nur Kalorien zum Training. */
const KRAFT = [WorkoutActivityType.traditionalStrengthTraining, WorkoutActivityType.functionalStrengthTraining, WorkoutActivityType.coreTraining, WorkoutActivityType.crossTraining];
export async function holeSport(seit: number): Promise<Messung[]> {
  const alle = await queryWorkoutSamples({ limit: 1000, ascending: false, filter: { date: { startDate: new Date(seit) } } }), neu = Date.now() - 60 * 86_400_000;
  return (await Promise.all(alle.map(async (w): Promise<Messung[]> => {
    const art = ausHealth(w.workoutActivityType), beginn = w.startDate.getTime(); if (!art && !KRAFT.includes(w.workoutActivityType)) return [];
    let kcal = kcalVon(w.totalEnergyBurned);
    // Manche Apps hängen die Kalorien nur als einzelne Messwerte an
    if (kcal === undefined && beginn > neu) kcal = kcalVon((await w.getStatistic('HKQuantityTypeIdentifierActiveEnergyBurned', 'kcal').catch(() => undefined))?.sumQuantity);
    return [{ id: w.uuid, beginn, ende: w.endDate.getTime(), minuten: Math.round(sekunden(w.duration) / 60), km: Math.round(meter(w.totalDistance) / 10) / 100, art, kcal }];
  }))).flat();
}
export async function holeGewicht(seit: number): Promise<Wiegen[]> {
  const alle = await queryQuantitySamples('HKQuantityTypeIdentifierBodyMass', { limit: 400, ascending: true, unit: 'kg', filter: { date: { startDate: new Date(seit) } } });
  return [...new Map(alle.map((s) => [tagKey(s.startDate.getTime()), Math.round(s.quantity * 10) / 10])).entries()].map(([tag, kg]) => ({ tag, kg }));
}
/** Nur Dauer und Art. Kalorien schätzt die App nicht, damit Health keine erfundenen Werte bekommt. */
export async function schreibeTraining(t: Training): Promise<void> {
  await saveWorkoutSample(WorkoutActivityType.traditionalStrengthTraining, [], new Date(t.beginn), new Date(t.ende), undefined, { HKExternalUUID: t.id });
}
