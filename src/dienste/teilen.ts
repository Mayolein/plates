import type { RefObject } from 'react';
import type { ComponentRef } from 'react';
import type { View } from 'react-native';
/** Browser-Vorschau: kein Teilen-Menü */
export async function teile(_r: RefObject<ComponentRef<typeof View> | null>): Promise<void> { throw new Error('Nur auf dem iPhone'); }
export async function teileText(name: string, inhalt: string): Promise<void> { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([inhalt], { type: name.endsWith('.txt') ? 'text/plain;charset=utf-8' : 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
export const waehleText = (art: 'json' | 'csv' = 'json'): Promise<string | null> => new Promise((ok) => { const i = document.createElement('input'); i.type = 'file'; i.accept = art === 'csv' ? '.csv,text/csv,text/plain' : '.json,application/json'; i.onchange = () => { const f = i.files?.[0]; if (f) f.text().then(ok, () => ok(null)); else ok(null); }; i.oncancel = () => ok(null); i.click(); });
