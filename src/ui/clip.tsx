import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Pressable, View } from 'react-native';
import { uebung } from '../daten/uebungen';
import { BILD, FILM } from '../daten/medien';
import { Icon } from './basis';
import { F } from './stil';

export const Bild = ({ id, g }: { id: string; g: number }) => <Image source={BILD[id]} style={{ width: g, height: g, maxWidth: '100%' }} contentFit="contain" recyclingKey={id} accessible={false} />;

/** Übung als stummer Film in Schleife. Antippen hält an. Bei "Bewegung reduzieren" startet er nicht von selbst. */
export function Clip({ id, hoehe }: { id: string; hoehe: number }) {
  const [laeuft, setLaeuft] = useState(true), [da, setDa] = useState(false);
  const p = useVideoPlayer(FILM[id], (x) => { x.loop = true; x.muted = true; x.audioMixingMode = 'mixWithOthers'; });
  useEffect(() => { let weg = false; void AccessibilityInfo.isReduceMotionEnabled().then((r) => { if (!weg && r) setLaeuft(false); }); return () => { weg = true; }; }, []);
  useEffect(() => { if (laeuft) p.play(); else p.pause(); }, [p, laeuft]);
  return <Pressable accessibilityRole="button" accessibilityLabel={`${uebung(id).name}, Animation ${laeuft ? 'anhalten' : 'abspielen'}`} onPress={() => setLaeuft(!laeuft)} style={{ height: hoehe, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
    {!da && <Image source={BILD[id]} style={{ position: 'absolute', width: hoehe * 0.9, height: hoehe * 0.9 }} contentFit="contain" />}
    <VideoView player={p} style={{ width: hoehe, height: hoehe, opacity: da ? 1 : 0 }} contentFit="contain" nativeControls={false} allowsPictureInPicture={false} onFirstFrameRender={() => setDa(true)} />
    {/* Der Film ist quadratisch: Ränder weich in die Karte auslaufen lassen */}
    {da && <View pointerEvents="none" style={{ position: 'absolute', width: hoehe + 2, height: hoehe, flexDirection: 'row', justifyContent: 'space-between' }}><LinearGradient colors={[F.karte, 'rgba(28,28,30,0)']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ width: hoehe * 0.14 }} /><LinearGradient colors={['rgba(28,28,30,0)', F.karte]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ width: hoehe * 0.14 }} /></View>}
    {!laeuft && <View style={{ position: 'absolute', width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' }}><Icon z="play" g={24} f={F.text} /></View>}
  </Pressable>;
}
