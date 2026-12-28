/** Ablage im Browser (nur für die Vorschau) */
export const lade = (k: string): string | null => { try { return localStorage.getItem(k); } catch { return null; } };
export const sichere = (k: string, v: string) => { try { localStorage.setItem(k, v); return Promise.resolve(); } catch (e) { return Promise.reject(e); } };
