import { Platform } from 'react-native';
/** Farben nach den dunklen iOS-Systemfarben, Akzent Gelb wie eine 15-kg-Scheibe */
export const F = {
  grund: '#000000', karte: '#1C1C1E', feld: '#2C2C2E', feld2: '#3A3A3C', linie: 'rgba(84,84,88,0.55)',
  text: '#FFFFFF', text2: '#A1A1A8', text3: '#7C7C83', akzent: '#FFD60A', aufAkzent: '#000000', rot: '#FF453A', gruen: '#30D158',
  muede: '#FF6B3D', fast: '#F5B80E', koerper: '#8E8E96', linie1: '#6B9BF5',
};
export const R = { karte: 26, klein: 14 };
export const RAND = 16;
export const SCHRIFT = Platform.OS === 'ios' ? undefined : '-apple-system, "SF Pro Text", Inter, "Helvetica Neue", Arial, sans-serif';
/** iOS-Textstile */
export const TEXT = {
  gross: { fontSize: 34, lineHeight: 41, fontWeight: '700' }, titel1: { fontSize: 28, lineHeight: 34, fontWeight: '700' }, titel2: { fontSize: 22, lineHeight: 28, fontWeight: '700' }, titel3: { fontSize: 20, lineHeight: 25, fontWeight: '600' },
  kopf: { fontSize: 17, lineHeight: 22, fontWeight: '600' }, text: { fontSize: 17, lineHeight: 22, fontWeight: '400' }, unter: { fontSize: 15, lineHeight: 20, fontWeight: '400' }, fuss: { fontSize: 13, lineHeight: 18, fontWeight: '400' }, mini: { fontSize: 12, lineHeight: 16, fontWeight: '400' },
} as const;
export type TextArt = keyof typeof TEXT;
export const WEB = Platform.OS === 'web';
