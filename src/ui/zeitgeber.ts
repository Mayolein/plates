import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
/** Aktuelle Zeit, regelmäßig aufgefrischt und sofort nach dem Zurückkehren in die App */
export function useJetzt(ms = 60_000, an = true): number {
  const [t, setT] = useState(() => Date.now());
  useEffect(() => { if (!an) return; setT(Date.now()); const i = setInterval(() => setT(Date.now()), ms), s = AppState.addEventListener('change', (z) => { if (z === 'active') setT(Date.now()); }); return () => { clearInterval(i); s.remove(); }; }, [ms, an]);
  return t;
}
