import { View } from 'react-native';
import { MUSKELN, MUSKELNAME } from '../daten/uebungen';
import { levelStand, useBestand } from '../dienste/speicher';
import { kg, mz, tonnen } from '../kern/format';
import { JE_LEVEL, abzeichen, bisLevel, hantelKg, muskelScheibe } from '../kern/level';
import { streak } from '../kern/statistik';
import { datum } from '../kern/zeit';
import { Balken, Dehn, Icon, Info, Karte, Liste, Reihe, T, Unterseite, Zeile, type Zeichen } from '../ui/basis';
import { Plopp } from '../ui/bewegung';
import { HantelBau, Scheibe } from '../ui/hantel';
import { F } from '../ui/stil';

const Z: Record<string, Zeichen> = { erstes: 'haken', zehn: 'heute', fuenfzig: 'heute', hundert: 'heute', tonnen: 'waage', woche: 'flamme', comeback: 'tausch', reise: 'ort', bank: 'pokal' };
export default function Level() {
  const b = useBestand(), f = levelStand(b), jetzt = Date.now(), noch = bisLevel(f.rest, b.trainings, f, 5000), ab = abzeichen(b.trainings, f, streak(b.trainings, b.profil!.tage, jetzt).rekord), boni = b.trainings.slice(-12).reverse().flatMap((t) => f.jeTraining.get(t.id)!.boni.map((x) => ({ ...x, t: t.beginn }))).slice(0, 6);
  return <Unterseite lebt titel="Level">
    <Karte style={{ gap: 16 }}><View style={{ alignItems: 'center' }}><T art="gross">Level {f.level}</T><Reihe luft={8}><T f={F.text2}>Deine Hantel wiegt {kg(f.hantel)} kg</T><Info id="level" /></Reihe></View><HantelBau kg={f.hantel} hoehe={120} spuerbar nach={400} />
      <View style={{ gap: 8 }}><Balken anteil={f.anteil} h={8} name="Bis zum nächsten Level" /><Reihe><T art="unter" f={F.text2} zahlen>{tonnen(f.inLevel)} von {tonnen(JE_LEVEL)}</T><Dehn /><T art="unter" f={F.text2}>{b.trainings.length ? 'etwa' : 'geschätzt'} {mz(noch, 'Training', 'Trainings')}</T></Reihe></View></Karte>
    <Karte style={{ gap: 12 }}><T art="kopf">Als Nächstes: Level {f.level + 1}</T><Reihe luft={14}><Scheibe kg={1.25} g={48} /><T art="unter" f={F.text2} style={{ flex: 1 }}>Auf jede Seite kommt eine 1,25er. Dann liegen {kg(hantelKg(f.level + 1))} kg auf.</T></Reihe></Karte>
    <Karte style={{ gap: 18 }}><Reihe luft={8}><T art="kopf">Scheiben je Muskel</T><Info id="muskelscheiben" /></Reihe><View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 20 }}>{MUSKELN.map((m, i) => { const s = muskelScheibe(f.muskeln[m]); return <View key={m} accessible accessibilityLabel={`${MUSKELNAME[m]}, ${s.gold ? 'Gold' : s.scheibe + ' Kilo'}${s.naechste ? `, noch ${tonnen(s.rest)} bis zur nächsten` : ''}`} style={{ width: '25%', alignItems: 'center', gap: 6 }}><Plopp nach={i * 60}><Scheibe kg={s.scheibe} g={62} /></Plopp><T art="mini" fett numberOfLines={1}>{MUSKELNAME[m]}</T><View style={{ width: 48 }}><Balken anteil={s.anteil} h={4} f={F.text2} /></View></View>; })}</View></Karte>
    <Karte style={{ gap: 18 }}><Reihe><T art="kopf">Abzeichen</T><Dehn /><T art="unter" f={F.text2}>{ab.filter((a) => a.da).length} von {ab.length}</T></Reihe><View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 20 }}>{ab.map((a, i) => <View key={a.id} accessible accessibilityLabel={`${a.name}. ${a.text}. ${a.da ? 'Geschafft' : Math.floor(a.anteil * 100) + ' Prozent'}`} style={{ width: '33.33%', alignItems: 'center', gap: 6, paddingHorizontal: 4 }}><Plopp nach={i * 50} style={{ width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', backgroundColor: a.da ? '#3A3208' : F.feld }}><Icon z={Z[a.id]} g={26} f={a.da ? F.akzent : F.text3} /></Plopp><T art="mini" fett mitte f={a.da ? F.text : F.text2}>{a.name}</T><T art="mini" mitte f={F.text2} style={{ fontSize: 11, lineHeight: 14 }}>{a.text}</T></View>)}</View></Karte>
    {boni.length > 0 && <Liste titel="Extra-Kilos">{boni.map((x, i) => <Zeile key={i} titel={x.name} unter={datum(x.t)} wert={`+${kg(x.kg / 1000)} t`} />)}</Liste>}
  </Unterseite>;
}
