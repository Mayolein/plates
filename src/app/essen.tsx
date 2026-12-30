import { useState } from 'react';
import { Teller } from '../ui/teller';
import { neueId, setze, useBestand } from '../dienste/speicher';
import { lies, zahl } from '../kern/format';
import type { Mahlzeit } from '../kern/typen';
import { tagKey } from '../kern/zeit';
import { Blatt, Icon, Knopf, Liste, T, Tipp, Zeile, tick } from '../ui/basis';
import { Feld } from '../ui/profil';
import { F } from '../ui/stil';
export default function Essen() {
  const b = useBestand(), [foto, setFoto] = useState(false), [n, setN] = useState(''), [k, setK] = useState(''), [e, setE] = useState(''), kcal = lies(k), ew = e ? lies(e) : 0, ok = kcal !== null && kcal > 0 && kcal <= 5000 && ew !== null && ew >= 0 && ew <= 400, heute = b.essen.filter((m) => tagKey(m.zeit) === tagKey(Date.now()));
  const dazu = (m: Pick<Mahlzeit, 'name' | 'kcal' | 'eiweiss'>) => { tick(); setze((x) => ({ essen: [...x.essen, { id: neueId(), zeit: Date.now(), name: m.name || 'Mahlzeit', kcal: Math.round(m.kcal), eiweiss: Math.round(m.eiweiss) }] })); };
  const oft = new Map<string, { m: Mahlzeit; n: number }>(); for (const m of b.essen) { const x = oft.get(m.name); oft.set(m.name, { m, n: (x?.n ?? 0) + 1 }); }
  const fav = [...oft.values()].filter((x) => x.m.name !== 'Mahlzeit').sort((x, y) => y.n - x.n || y.m.zeit - x.m.zeit).slice(0, 6).map((x) => x.m), t = (m: Mahlzeit) => `${zahl(m.kcal)} kcal${m.eiweiss ? `, ${m.eiweiss} g Eiweiß` : ''}`;
  return <Blatt rollt titel="Essen eintragen"><Teller onAn={setFoto} onDazu={dazu} />{!foto && <>
    <Liste><Feld testID="e-name" titel="Was" platz="Haferflocken" wert={n} onWert={setN} /><Feld testID="e-kcal" titel="Kalorien" zahl einheit="kcal" platz="0" wert={k} onWert={setK} falsch={kcal !== null && kcal > 5000} /><Feld testID="e-eiweiss" titel="Eiweiß" zahl einheit="g" platz="0" wert={e} onWert={setE} falsch={ew !== null && ew > 400} /></Liste>
    <Knopf testID="e-dazu" titel="Eintragen" art={ok ? 'voll' : 'grau'} aus={!ok} onPress={() => { dazu({ name: n.trim(), kcal: kcal!, eiweiss: ew ?? 0 }); setN(''); setK(''); setE(''); }} />
    {fav.length > 0 && <Liste titel="Oft gegessen">{fav.map((m) => <Zeile key={m.name} titel={m.name} unter={t(m)} rechts={<Icon z="plus" g={18} f={F.akzent} dick="semibold" />} onPress={() => dazu(m)} />)}</Liste>}
    {heute.length > 0 && <Liste titel="Heute">{heute.map((m) => <Zeile key={m.id} titel={m.name} unter={t(m)} rechts={<Tipp accessibilityLabel={`${m.name} löschen`} hitSlop={12} onPress={() => setze((x) => ({ essen: x.essen.filter((y) => y.id !== m.id) }))}><Icon z="muell" g={18} f={F.text2} /></Tipp>} />)}</Liste>}
    {!fav.length && !heute.length && <T art="fuss" f={F.text2} mitte>Was du öfter isst, merkt sich die App. Dann reicht ein Tipp.</T>}</>}</Blatt>;
}
