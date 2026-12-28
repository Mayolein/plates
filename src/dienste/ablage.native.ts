import Storage from 'expo-sqlite/kv-store';
export const lade = (k: string): string | null => Storage.getItemSync(k);
export const sichere = (k: string, v: string): Promise<void> => Storage.setItem(k, v);
