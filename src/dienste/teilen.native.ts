import * as Dokument from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import type { RefObject } from 'react';
import type { ComponentRef } from 'react';
import type { View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
export async function teile(r: RefObject<ComponentRef<typeof View> | null>) { const uri = await captureRef(r, { format: 'png', quality: 1, width: 1080, height: 1920, result: 'tmpfile' }); await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png' }); }
export async function teileText(name: string, inhalt: string) { const f = new File(Paths.cache, name); if (f.exists) f.delete(); f.create(); await f.write(inhalt); await Sharing.shareAsync(f.uri, name.endsWith('.txt') ? { mimeType: 'text/plain', UTI: 'public.plain-text' } : { mimeType: 'application/json', UTI: 'public.json' }); }
export async function waehleText(art: 'json' | 'csv' = 'json'): Promise<string | null> { const e = await Dokument.getDocumentAsync({ type: art === 'csv' ? ['text/csv', 'text/comma-separated-values', 'text/plain'] : 'application/json', copyToCacheDirectory: true }); return e.canceled ? null : new File(e.assets[0].uri).text(); }
