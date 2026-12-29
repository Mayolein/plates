export type Muskel = 'brust' | 'ruecken' | 'schultern' | 'arme' | 'rumpf' | 'vorne' | 'hinten' | 'waden';
export type Geraet = 'lang' | 'sz' | 'kurz' | 'kurz1' | 'kabel' | 'masch' | 'kettle' | 'kettle1' | 'scheibe' | 'stange' | 'koerper';
export type Muster =
  | 'druck' | 'schraeg' | 'liege' | 'flieg' | 'dip' | 'ueberzug' | 'latzug' | 'rudern' | 'schulter' | 'seit' | 'front' | 'aufrecht' | 'reverse' | 'shrug'
  | 'bizeps' | 'hammer' | 'pushdown' | 'trizeps' | 'knie' | 'presse' | 'ausfall' | 'strecker' | 'huefte' | 'heben' | 'schwung' | 'curl' | 'thrust'
  | 'abduktion' | 'adduktion' | 'waden' | 'strecken' | 'rumpf' | 'beinheben' | 'stabil' | 'rotation' | 'tragen' | 'sprung';

export interface Uebung {
  id: string; name: string; geraet: Geraet; muster: Muster;
  /** übliches Arbeitsgewicht einer geübten Person mit 80 kg */
  ueblich: number;
  /** kleinster Gewichtssprung, 0 = Körpergewicht */
  schritt: number;
  wdh: [number, number];
  /** Wiederholungen sind Sekunden */
  zeit: boolean;
  haupt: Muskel[]; helfer: Muskel[];
}

/** Ausstattung eines Gyms */
export type Ausstattung = 'lang' | 'kurz' | 'kabel' | 'masch' | 'stange' | 'kettle';
export interface Gym { id: string; name: string; hat: Ausstattung[]; /** schwerste Kurzhantel in kg */ kurzMax?: number }

export interface Satz { kg: number; wdh: number; /** Wiederholungen in Reserve, 0 bis 4 */ rir: number; zeit: number }
export interface Eintrag { uebung: string; saetze: Satz[]; /** importierter Name, wenn es hier nur eine ähnliche Übung gibt. Zählt für Muskeln und Level, nicht für Gewichte und Bestwerte */ fremd?: string }
export interface Training {
  id: string; name: string; einheit: number | null; beginn: number; ende: number; gym: string;
  eintraege: Eintrag[]; /** Körpergewicht an dem Tag, für Übungen ohne Gerät */ koerper: number; /** aktive Kalorien, von der Uhr gemessen */ kcal?: number;
  puls?: { mittel: number; max: number };
}

/** Eine Zeile im Plan. rolle = austauschbar je Gym */
export interface PlanZeile { rolle?: string; uebung: string; saetze: number }
export interface Einheit { name: string; zeilen: PlanZeile[] }

export type Geschlecht = 'm' | 'w' | 'x';
export type Erfahrung = 0 | 1 | 2;
export interface Profil { name: string; geschlecht: Geschlecht; geburtsjahr: number; groesse: number; gewicht: number; erfahrung: Erfahrung; tage: 2 | 3 | 4; /** fehlt = Vorschlag passend zu den Tagen */ split?: 'ppl'; ziel: 'aufbau' | 'halten' | 'abnehmen'; alltag: 0 | 1 | 2 }

export interface Mahlzeit { id: string; zeit: number; name: string; kcal: number; eiweiss: number }
export interface Wiegen { tag: string; kg: number }
/** Sport neben dem Krafttraining. hart: -1 locker, 0 normal, 1 hart */
export interface Lauf { id: string; beginn: number; minuten: number; km: number; art: string; hart?: -1 | 0 | 1; /** aktive Kalorien, von der Uhr gemessen */ kcal?: number }
