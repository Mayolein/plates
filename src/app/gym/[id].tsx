import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { neueId, setze, useBestand } from '../../dienste/speicher';
import { ALLES_DA } from '../../kern/bestand';
import { lies } from '../../kern/format';
import type { Ausstattung, Gym } from '../../kern/typen';
import { frageJa } from '../../ui/frage';
import { Knopf, Liste, Unterseite, Zeile } from '../../ui/basis';
import { Feld } from '../../ui/profil';

const NAME: Record<Ausstattung, string> = { lang: 'Langhantel', kurz: 'Kurzhanteln', kabel: 'Kabelzug', masch: 'Maschinen', stange: 'Klimmzugstange', kettle: 'Kettlebells' };
const VORLAGEN: [string, Ausstattung[], number?][] = [['Volles Gym', ALLES_DA], ['Hotelgym', ['kurz', 'kabel', 'masch'], 24], ['Nur Körpergewicht', []]];
export default function GymSeite() {
  const { id } = useLocalSearchParams<{ id: string }>(), b = useBestand(), r = useRouter(), alt = b.gyms.find((g) => g.id === id);
  const [name, setName] = useState(alt?.name ?? ''), [hat, setHat] = useState<Ausstattung[]>(alt?.hat ?? ['kurz', 'kabel', 'masch']), [max, setMax] = useState(alt?.kurzMax ? String(alt.kurzMax).replace('.', ',') : '');
  const n = lies(max), falsch = max !== '' && (n === null || n < 2 || n > 100);
  const sichern = () => { const g: Gym = { id: alt?.id ?? neueId(), name: name.trim(), hat, ...(hat.includes('kurz') && n && !falsch ? { kurzMax: n } : {}) }; setze((x) => ({ gyms: alt ? x.gyms.map((y) => (y.id === g.id ? g : y)) : [...x.gyms, g], ...(alt ? {} : { gym: g.id }) })); r.back(); };
  return <Unterseite titel={alt ? 'Gym bearbeiten' : 'Neues Gym'} fuss={<Knopf testID="gym-sichern" titel="Sichern" aus={!name.trim() || falsch} onPress={sichern} />}>
    <Liste><Feld testID="gym-name" titel="Name" wert={name} onWert={setName} platz="Zum Beispiel Hotel Lissabon" /></Liste>
    {!alt && <Liste titel="Vorlage">{VORLAGEN.map(([t, h, m]) => <Zeile key={t} titel={t} haken={h.length === hat.length && h.every((x) => hat.includes(x))} onPress={() => { setHat(h); setMax(m ? String(m) : ''); if (!name) setName(t); }} />)}</Liste>}
    <Liste titel="Was gibt es dort?">{ALLES_DA.map((a) => <Zeile key={a} titel={NAME[a]} haken={hat.includes(a)} onPress={() => setHat(hat.includes(a) ? hat.filter((x) => x !== a) : ALLES_DA.filter((x) => x === a || hat.includes(x)))} />)}</Liste>
    {hat.includes('kurz') && <Liste fuss="Leer lassen, wenn es keine Grenze gibt."><Feld titel="Schwerste Kurzhantel" komma einheit="kg" platz="keine Grenze" wert={max} onWert={setMax} falsch={falsch} /></Liste>}
    {alt && b.gyms.length > 1 && <Knopf art="rot" titel="Gym löschen" onPress={() => frageJa('Gym löschen?', 'Deine Trainings dort bleiben gespeichert.', 'Löschen', () => { setze((x) => { const gyms = x.gyms.filter((g) => g.id !== alt.id); return { gyms, gym: x.gym === alt.id ? gyms[0].id : x.gym }; }); r.back(); })} />}
  </Unterseite>;
}
