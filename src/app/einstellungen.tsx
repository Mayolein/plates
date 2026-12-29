import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { Switch } from 'react-native';
import * as health from '../dienste/health';
import * as pause from '../dienste/pause';
import { hole, setze, useBestand } from '../dienste/speicher';
import { teileText, waehleText } from '../dienste/teilen';
import { abgleich } from '../dienste/training';
import { bericht } from '../kern/bericht';
import { pruefe } from '../kern/bestand';
import { mz } from '../kern/format';
import { tagKey } from '../kern/zeit';
import { Liste, Reihe, Rund, T, Unterseite, Zeile } from '../ui/basis';
import { frageJa, sage } from '../ui/frage';
import { F, WEB } from '../ui/stil';

export default function Einstellungen() {
  const b = useBestand(), r = useRouter(), e = b.einst, einst = (x: Partial<typeof e>) => setze((y) => ({ einst: { ...y.einst, ...x } }));
  const Schalter = ({ an, name, f }: { an: boolean; name: string; f: (x: boolean) => void }) => <Switch accessibilityLabel={name} value={an} onValueChange={f} trackColor={{ true: F.gruen, false: F.feld2 }} {...(WEB ? { thumbColor: '#fff', activeThumbColor: '#fff' } : {})} />;
  const healthAn = async (x: boolean) => { if (!x) return einst({ health: false }); if (!health.verfuegbar()) return sage('Apple Health', 'Das klappt nur in der iPhone-App.'); try { if (await health.verbinde()) { einst({ health: true }); void abgleich(); } } catch { sage('Apple Health', 'Die Verbindung hat nicht geklappt.'); } };
  const einlesen = async () => { const t = await waehleText().catch(() => null); if (t === null) return; let n = null; try { n = pruefe(JSON.parse(t)); } catch { /* unten */ } if (!n?.profil) return sage('Das ist keine Sicherung', 'Die Datei stammt nicht aus dieser App oder ist beschädigt.'); const g = n; frageJa('Sicherung einlesen?', `Darin sind ${mz(g.trainings.length, 'Training', 'Trainings')}. Deine jetzigen Daten mit ${mz(hole().trainings.length, 'Training', 'Trainings')} werden ersetzt.`, 'Ersetzen', () => setze(() => ({ ...g, aktiv: null }))); };
  return <Unterseite titel="Einstellungen">
    <Liste><Zeile z="person" titel="Über dich" unter="Größe, Gewicht, Ziel" onPress={() => r.push('/profil')} /><Zeile z="ort" titel="Gyms" wert={String(b.gyms.length)} onPress={() => r.push('/gyms')} /></Liste>
    <Liste titel="Verbinden" fuss="Aus Health liest die App Sport, Kalorien und Gewicht. Damit auch deine Garmin dabei ist, verbinde Garmin Connect mit Apple Health. Fertige Trainings schreibt sie dorthin."><Zeile z="health" zf={F.rot} titel="Apple Health" rechts={<Schalter name="Apple Health" an={e.health} f={(x) => void healthAn(x)} />} /><Zeile z="watch" titel="Garmin-Puls" wert={e.puls ? 'an' : 'aus'} onPress={() => r.push('/uhr')} /></Liste>
    <Liste titel="Pausen zwischen Sätzen" fuss="Die App wählt je nach Übung 1 bis 2,5 Minuten. Hier machst du alle länger oder kürzer."><Zeile z="glocke" titel="Hinweis, wenn die Pause endet" rechts={<Schalter name="Hinweis bei Pausenende" an={e.hinweise} f={(x) => { einst({ hinweise: x }); if (x) void pause.erlaube(); else void pause.weg(); }} />} /><Zeile z="uhr" titel="Länge" rechts={<Reihe luft={6}><Rund z="minus" name="Pausen kürzer" g={34} aus={e.pause <= -60} onPress={() => einst({ pause: e.pause - 15 })} /><T mitte zahlen style={{ width: 62 }}>{e.pause === 0 ? 'normal' : `${e.pause > 0 ? '+' : '−'}${Math.abs(e.pause)} s`}</T><Rund z="plus" name="Pausen länger" g={34} aus={e.pause >= 120} onPress={() => einst({ pause: e.pause + 15 })} /></Reihe>} /></Liste>
    <Liste titel="Auswerten" fuss="Erstellt eine Textdatei mit Trainings, Sport, Kalorien, Gewicht und Essen, aber ohne deinen Namen. Teile sie direkt mit Claude oder sichere sie in Dateien und häng sie im Chat an."><Zeile testID="an-claude" z="teilen" titel="An Claude schicken" pfeil={false} onPress={() => void teileText(`plates-training-${tagKey(Date.now())}.txt`, bericht(hole(), Date.now())).catch(() => sage('An Claude schicken', 'Das hat nicht geklappt.'))} /></Liste>
    <Liste titel="Deine Daten" fuss="Alles liegt nur auf deinem iPhone, bis du es selbst teilst. Eine Sicherung kannst du zum Beispiel in iCloud Drive ablegen."><Zeile testID="sichern" z="teilen" titel="Sicherung speichern" pfeil={false} onPress={() => void teileText(`plates-${tagKey(Date.now())}.json`, JSON.stringify({ ...hole(), aktiv: null })).catch(() => sage('Sicherung', 'Das hat nicht geklappt.'))} /><Zeile z="datei" titel="Sicherung einlesen" pfeil={false} onPress={() => void einlesen()} /><Zeile testID="liftoff" z="pfeilrunter" titel="Aus Liftoff importieren" onPress={() => r.push('/liftoff')} /></Liste>
    <Liste><Zeile z="info" titel="Quellen und Lizenzen" onPress={() => r.push('/quellen')} /></Liste>
    <T art="fuss" f={F.text2} mitte>Version {Constants.expoConfig?.version ?? '1.0'}</T></Unterseite>;
}
