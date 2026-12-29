import { useLocalSearchParams, useRouter } from 'expo-router';
import { useBestand } from '../dienste/speicher';
import * as tr from '../dienste/training';
import { uebung } from '../daten/uebungen';
import { gymVon } from '../kern/bestand';
import { kg, mz } from '../kern/format';
import { letztesMal, mitGewicht, schritt } from '../kern/gewicht';
import { Blatt, Knopf, Liste, Reihe, Rund, T, Zeile } from '../ui/basis';
import { F } from '../ui/stil';

export default function SatzBlatt() {
  const { i: a0, k: b0 } = useLocalSearchParams<{ i: string; k: string }>(), i = Number(a0), k = Number(b0), b = useBestand(), r = useRouter(), z = b.aktiv?.zeilen[i]; if (!z) return <Blatt titel="Satz"><T>Diesen Satz gibt es nicht mehr.</T></Blatt>;
  const u = uebung(z.uebung), s = z.fertig[k], gym = b.gyms.find((g) => g.id === b.aktiv!.gym) ?? gymVon(b), d = u.zeit ? 5 : 1, offen = z.soll - z.fertig.length, alt = letztesMal(u.id, b.trainings, gym)?.saetze[k], tu = (f: () => void) => () => { f(); r.back(); };
  const Stufe = ({ w, n, runter, hoch }: { w: string; n: string; runter: () => void; hoch: () => void }) => <Reihe luft={6}><Rund z="minus" name={`Weniger ${n}`} g={36} onPress={runter} /><T mitte zahlen fett style={{ width: 62 }}>{w}</T><Rund z="plus" name={`Mehr ${n}`} g={36} onPress={hoch} /></Reihe>;
  return <Blatt titel={`Satz ${k + 1}`}>{alt ? <T testID="satz-letztes" art="unter" f={F.text2} style={{ paddingHorizontal: 4 }}>Letztes Mal: {tr.satzText(u.id, alt)}</T> : null}{s ? <><Liste>{mitGewicht(u) ? <Zeile titel="Gewicht" rechts={<Stufe n="Gewicht" w={kg(s.kg)} runter={() => tr.satzAendern(i, k, { kg: schritt(u, s.kg, -1, gym) })} hoch={() => tr.satzAendern(i, k, { kg: schritt(u, s.kg, 1, gym) })} />} /> : null}<Zeile titel={u.zeit ? 'Sekunden' : 'Wiederholungen'} rechts={<Stufe n="Wiederholungen" w={String(s.wdh)} runter={() => tr.satzAendern(i, k, { wdh: Math.max(1, s.wdh - d) })} hoch={() => tr.satzAendern(i, k, { wdh: s.wdh + d })} />} /></Liste><Knopf art="rot" z="muell" testID="satz-loeschen" titel="Satz löschen" onPress={tu(() => tr.satzLoeschen(i, k))} /></>
    : <><Liste fuss="Gilt nur heute. Dein Plan bleibt, wie er ist."><Zeile z="ueberspringen" testID="satz-weg" titel="Diesen Satz auslassen" onPress={tu(() => tr.satzWeg(i))} pfeil={false} />{offen > 1 || z.fertig.length === 0 ? <Zeile z="haken" testID="rest-weg" titel={z.fertig.length ? 'Rest der Übung auslassen' : 'Ganze Übung auslassen'} unter={mz(offen, 'offener Satz', 'offene Sätze')} pfeil={false} onPress={tu(() => tr.restWeg(i))} /> : null}</Liste></>}</Blatt>;
}
