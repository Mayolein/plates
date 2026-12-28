import { useRouter } from 'expo-router';
import { useState } from 'react';
import { setze, useBestand } from '../dienste/speicher';
import { koerperKg } from '../kern/bestand';
import { kg, lies } from '../kern/format';
import { datum, tagKey } from '../kern/zeit';
import { Blatt, Icon, Knopf, Liste, Tipp, Zeile } from '../ui/basis';
import { Feld } from '../ui/profil';
import { F } from '../ui/stil';
export default function Gewicht() {
  const b = useBestand(), r = useRouter(), [w, setW] = useState(kg(koerperKg(b))), n = lies(w), ok = n !== null && n >= 30 && n <= 300, l = [...b.wiegen].sort((x, y) => y.tag.localeCompare(x.tag)).slice(0, 7);
  return <Blatt titel="Körpergewicht"><Liste><Feld testID="g-kg" titel="Heute" komma einheit="kg" wert={w} onWert={setW} falsch={!ok} /></Liste><Knopf testID="g-sichern" titel="Sichern" aus={!ok} onPress={() => { const tag = tagKey(Date.now()); setze((x) => ({ wiegen: [...x.wiegen.filter((y) => y.tag !== tag), { tag, kg: Math.round(n! * 10) / 10 }] })); r.back(); }} />
    {l.length > 0 && <Liste titel="Zuletzt">{l.map((x) => <Zeile key={x.tag} titel={datum(new Date(x.tag + 'T12:00').getTime())} wert={`${kg(x.kg)} kg`} rechts={<Tipp accessibilityLabel="Eintrag löschen" hitSlop={12} onPress={() => setze((y) => ({ wiegen: y.wiegen.filter((z) => z.tag !== x.tag) }))}><Icon z="muell" g={18} f={F.text2} /></Tipp>} />)}</Liste>}</Blatt>;
}
