import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { hole, neueId, setze, useBestand } from '../dienste/speicher';
import { koerperKg } from '../kern/bestand';
import { kg, lies, zahl } from '../kern/format';
import { VON_HAND, beginnFuer, sortiert, sportKcal, sportart, type Anstrengung } from '../kern/sport';
import type { Lauf } from '../kern/typen';
import { datum, tageZwischen, wochentag } from '../kern/zeit';
import { Blatt, Icon, Knopf, Liste, Reihe, Rund, Segment, T, Tipp, geschafft, tick } from '../ui/basis';
import { sportZeichen } from '../ui/bausteine';
import { Feld } from '../ui/profil';
import { F } from '../ui/stil';

const KURZ = 8, ANDERER = 'Anderer Sport';
export default function Sport() {
  const { id } = useLocalSearchParams<{ id?: string }>(), r = useRouter(), b = useBestand(), alt = b.laeufe.find((l) => l.id === id), [jetzt] = useState(Date.now);
  // Reihenfolge nur beim Öffnen berechnen, sonst springen die Kacheln beim Sichern
  const [arten] = useState(() => { const s = sortiert(hole().laeufe, Date.now()); return alt ? [alt.art, ...s.filter((x) => x !== alt.art)] : s; });
  const [art, setArt] = useState(arten[0]), [name, setName] = useState(''), [alle, setAlle] = useState(false), [m, setM] = useState(alt ? String(alt.minuten) : ''), [k, setK] = useState(alt?.km ? kg(alt.km) : ''), [her, setHer] = useState(alt ? tageZwischen(alt.beginn, jetzt) : 0), [hart, setHart] = useState<Anstrengung>(alt?.hart ?? 0);
  const minuten = lies(m), km = k.trim() ? lies(k) : 0, mitKm = !!sportart(art).km, mOk = minuten !== null && Number.isInteger(minuten) && minuten >= 1 && minuten <= 1440, kOk = !mitKm || (km !== null && km >= 0 && km <= 500), nOk = art !== ANDERER || !!name.trim(), ok = mOk && kOk && nOk;
  const l: Lauf | null = ok ? { id: alt?.id ?? VON_HAND + neueId(), beginn: beginnFuer(her, minuten, jetzt, alt?.beginn), minuten, km: mitKm ? Math.round(km! * 100) / 100 : 0, art: art === ANDERER ? name.trim().slice(0, 40) : art, ...(hart ? { hart } : {}) } : null;
  const tag = beginnFuer(her, 0, jetzt), sichern = () => { if (!l) return; geschafft(); setze((x) => ({ laeufe: [...x.laeufe.filter((y) => y.id !== l.id), l].sort((p, q) => p.beginn - q.beginn) })); r.back(); };
  const kachel = (n: string) => { const an = n === art; return <Tipp key={n} testID={`s-${n}`} accessibilityLabel={n} accessibilityState={{ selected: an }} onPress={() => { tick(); setArt(n); }} style={{ width: '23.5%', minHeight: 78, borderRadius: 18, borderCurve: 'continuous', backgroundColor: an ? F.akzent : F.feld, alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 2, paddingVertical: 8 }}><Icon z={sportZeichen(n)} g={26} f={an ? F.aufAkzent : F.text} /><T art="mini" f={an ? F.aufAkzent : F.text} fett={an} mitte numberOfLines={1} adjustsFontSizeToFit maxFontSizeMultiplier={1.15}>{n}</T></Tipp>; };
  const gezeigt = alle ? [...arten, ANDERER] : arten.slice(0, KURZ).includes(art) ? arten.slice(0, KURZ) : [art, ...arten.slice(0, KURZ - 1)];
  return <Blatt rollt titel={alt ? 'Sport ändern' : 'Sport eintragen'}>
    <View style={{ gap: 4 }}><View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: '2%', rowGap: 8 }}>{gezeigt.map(kachel)}</View><Knopf testID="s-alle" art="text" titel={alle ? 'Weniger' : 'Alle Sportarten'} onPress={() => setAlle(!alle)} /></View>
    <Liste>{art === ANDERER && <Feld testID="s-name" titel="Name" platz="Surfen" wert={name} onWert={setName} />}<Feld testID="s-min" titel="Dauer" zahl einheit="Min." platz="60" wert={m} onWert={setM} falsch={!!m && !mOk} />{mitKm && <Feld testID="s-km" titel="Strecke" komma einheit="km" platz="freiwillig" wert={k} onWert={setK} falsch={!kOk} />}
      <Reihe style={{ minHeight: 52, paddingHorizontal: 16 }}><T style={{ flex: 1 }}>Tag</T><Rund z="minus" name="Tag früher" testID="s-frueher" g={32} onPress={() => { tick(); setHer(her + 1); }} /><T mitte style={{ minWidth: 104 }} numberOfLines={1}>{her === 0 ? 'Heute' : her === 1 ? 'Gestern' : `${wochentag(tag).slice(0, 2)}, ${datum(tag)}`}</T><Rund z="plus" name="Tag später" testID="s-spaeter" g={32} aus={her <= 0} onPress={() => { tick(); setHer(her - 1); }} /></Reihe></Liste>
    <Segment name="Anstrengung" wert={hart} onWert={setHart} wahl={[{ w: -1, t: 'Locker' }, { w: 0, t: 'Normal' }, { w: 1, t: 'Hart' }]} />
    <Knopf testID="s-sichern" titel={alt ? 'Sichern' : 'Eintragen'} aus={!ok} onPress={sichern} />
    <T art="fuss" f={F.text2} mitte>{l ? `Etwa ${zahl(Math.round(sportKcal(l, koerperKg(b)) / 10) * 10)} kcal, geschätzt` : 'Sport zählt für Erholung und Kalorienbedarf.'}</T>
    {alt && <Knopf testID="s-weg" art="rot" titel="Eintrag löschen" style={{ backgroundColor: 'transparent' }} onPress={() => { setze((x) => ({ laeufe: x.laeufe.filter((y) => y.id !== alt.id) })); r.back(); }} />}
  </Blatt>;
}
