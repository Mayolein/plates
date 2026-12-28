import { useLocalSearchParams, useRouter } from 'expo-router';
import { antworte } from '../dienste/wahl';
import { Katalog } from '../ui/katalog';
export default function Auswahl() {
  const { titel, ohne } = useLocalSearchParams<{ titel?: string; ohne?: string }>(), r = useRouter();
  return <Katalog titel={titel ?? 'Übung hinzufügen'} ohne={ohne ? ohne.split(',') : []} onWahl={(id) => { r.back(); antworte(id); }} />;
}
