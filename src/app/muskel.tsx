import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { MUSKELN, MUSKELNAME } from '../daten/uebungen';
import { levelStand, useBestand } from '../dienste/speicher';
import { kg, mz, tonnen } from '../kern/format';
import { muskelZeiten } from '../kern/gewicht';
import { muskelScheibe } from '../kern/level';
import { erholung, saetzeJeMuskel } from '../kern/statistik';
import type { Muskel } from '../kern/typen';
import { TAG, relativ } from '../kern/zeit';
import { Balken, Blatt, Liste, Reihe, T, Zeile } from '../ui/basis';
import { Scheibe } from '../ui/hantel';
import { F } from '../ui/stil';
const TEXT = { muede: 'Noch müde', fast: 'Fast erholt', bereit: 'Bereit fürs nächste Training' };
export default function MuskelBlatt() {
  const { m: roh } = useLocalSearchParams<{ m: string }>(), m = (MUSKELN.includes(roh as Muskel) ? roh : 'brust') as Muskel, b = useBestand(), jetzt = Date.now(), f = levelStand(b), s = muskelScheibe(f.muskeln[m]), e = erholung(b.trainings, b.laeufe, jetzt).find((x) => x.muskel === m)!, z = muskelZeiten(b.trainings, m).at(-1);
  return <Blatt titel={MUSKELNAME[m]}><Reihe luft={18}><Scheibe kg={s.scheibe} g={92} /><View style={{ flex: 1, gap: 8 }}><T art="titel3">{tonnen(f.muskeln[m])} bewegt</T><Balken anteil={s.anteil} name="Bis zur nächsten Scheibe" /><T art="unter" f={F.text2}>{s.naechste ? `Noch ${tonnen(s.rest)} bis ${s.naechste === 50 ? 'Gold' : `zur ${s.naechste}er`}` : 'Mehr geht nicht. Gold.'}</T></View></Reihe>
    <Liste><Zeile titel={TEXT[e.zustand]} wert={e.bereitIn ? `noch etwa ${e.bereitIn < 30 ? `${e.bereitIn} Std.` : mz(Math.round(e.bereitIn / 24), 'Tag', 'Tage')}` : undefined} /><Zeile titel="Sätze, letzte 7 Tage" wert={kg(saetzeJeMuskel(b.trainings, jetzt - 7 * TAG, jetzt + TAG)[m])} /><Zeile titel="Zuletzt trainiert" wert={z ? relativ(z, jetzt) : 'noch nie'} /></Liste></Blatt>;
}
