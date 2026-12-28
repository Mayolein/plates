import { Alert } from 'react-native';
import { WEB } from './stil';
/** Browser-Vorschau: eigenes Fenster, weil confirm() in eingebetteten Seiten gesperrt ist */
function fenster(titel: string, text: string, ja: string, f?: () => void) {
  const d = document.createElement('dialog'), el = (n: string, t: string, s: string) => { const e = document.createElement(n); e.textContent = t; e.style.cssText = s; return e; }, k = 'flex:1;height:48px;border:0;border-radius:24px;font:600 17px -apple-system,Inter,sans-serif;background:#2C2C2E;color:';
  d.style.cssText = 'border:0;border-radius:32px;background:#1C1C1E;color:#fff;padding:22px;width:300px;font:15px/1.35 -apple-system,Inter,sans-serif';
  const r = el('div', '', 'display:flex;gap:10px;margin-top:20px'), zu = () => { d.close(); d.remove(); };
  if (f) { const a = el('button', 'Abbrechen', k + '#fff;font-size:15px'); a.onclick = zu; r.append(a); }
  const j = el('button', ja, k + (f ? '#FF453A' : '#fff')); j.dataset.testid = 'ja'; j.onclick = () => { zu(); f?.(); }; r.append(j);
  d.append(el('div', titel, 'font-size:17px;font-weight:600;margin-bottom:6px'), el('div', text, 'color:#A1A1A8'), r); document.body.append(d); d.showModal();
}
/** Rückfrage vor allem, was sich nicht zurücknehmen lässt */
export function frageJa(titel: string, text: string, ja: string, f: () => void) {
  if (WEB) return fenster(titel, text, ja, f);
  Alert.alert(titel, text, [{ text: 'Abbrechen', style: 'cancel' }, { text: ja, style: 'destructive', onPress: f }]);
}
export const sage = (titel: string, text: string) => { if (WEB) fenster(titel, text, 'OK'); else Alert.alert(titel, text); };
