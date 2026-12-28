import { useRouter } from 'expo-router';
import { useState } from 'react';
import { setze, useBestand } from '../dienste/speicher';
import { koerperKg } from '../kern/bestand';
import { Knopf, Unterseite } from '../ui/basis';
import { ProfilFelder, profilOk, vorlage, zuProfil } from '../ui/profil';
import { tagKey } from '../kern/zeit';
export default function ProfilSeite() {
  const b = useBestand(), r = useRouter(), [e, setE] = useState(() => vorlage({ ...b.profil!, gewicht: koerperKg(b) }));
  return <Unterseite titel="Über dich" fuss={<Knopf titel="Sichern" aus={!profilOk(e)} onPress={() => { const p = zuProfil(e)!; setze((x) => ({ profil: p, ...(p.gewicht !== koerperKg(x) ? { wiegen: [...x.wiegen.filter((w) => w.tag !== tagKey(Date.now())), { tag: tagKey(Date.now()), kg: p.gewicht }] } : {}) })); r.back(); }} />}><ProfilFelder e={e} setE={setE} teil="alles" /></Unterseite>;
}
