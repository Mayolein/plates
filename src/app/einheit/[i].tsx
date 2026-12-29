import { useLocalSearchParams, useRouter } from 'expo-router';
import { useBestand } from '../../dienste/speicher';
import { beginne } from '../../dienste/training';
import { einheit, gymVon } from '../../kern/bestand';
import { mz } from '../../kern/format';
import { minuten, naechsteEinheit, programm, saetzeSumme } from '../../kern/plan';
import { Knopf, Leer, Liste, Reihe, T, Unterseite } from '../../ui/basis';
import { Marke, PlanUebung } from '../../ui/bausteine';
import { F } from '../../ui/stil';

export default function EinheitSeite() {
  const { i: roh } = useLocalSearchParams<{ i: string }>(), b = useBestand(), r = useRouter(), p = b.profil!, jetzt = Date.now(), i = Math.min(programm(p).length - 1, Math.max(0, Number(roh) || 0)), e = einheit(b, i, jetzt, i === naechsteEinheit(b.trainings, p)), gym = gymVon(b), s = saetzeSumme(e.zeilen);
  return <Unterseite titel={e.name} rechts={[{ z: 'stift', name: 'Anpassen', onPress: () => r.push({ pathname: '/anpassen/[i]', params: { i } }) }]} fuss={!b.aktiv && e.zeilen.length ? <Knopf titel="Training starten" onPress={() => { beginne(i); r.push('/training'); }} /> : undefined}>
    <Reihe luft={16} style={{ flexWrap: 'wrap', paddingHorizontal: 4 }}><Marke z="uhr" text={`${minuten(s)} Min.`} /><Marke z="liste" text={mz(s, 'Satz', 'Sätze')} /><Marke z="ort" text={gym.name} /></Reihe>
    {e.zeilen.length ? <Liste>{e.zeilen.map((z) => <PlanUebung key={z.uebung} z={z} gym={gym} trainings={b.trainings} profil={p} jetzt={jetzt} onPress={() => r.push({ pathname: '/uebung/[id]', params: { id: z.uebung } })} />)}</Liste> : <Leer z="ort" titel="Hier geht gerade nichts" text="In diesem Gym fehlt die Ausstattung für alle Übungen. Wähl ein anderes Gym oder pass die Einheit an." />}
    {e.roh.length > e.zeilen.length && <T art="fuss" f={F.text2} style={{ paddingHorizontal: 16 }}>{mz(e.roh.length - e.zeilen.length, 'Übung entfällt', 'Übungen entfallen')}, weil es in diesem Gym keinen Ersatz gibt.</T>}
  </Unterseite>;
}
