/** Merkt sich, wer die Übungsauswahl geöffnet hat. Die Auswahlseite ruft danach zurück. */
let f: ((id: string) => void) | null = null;
export const frage = (g: (id: string) => void) => { f = g; };
export const antworte = (id: string) => { f?.(id); f = null; };
