import type { Geraet, Muskel, Muster, Uebung } from '../kern/typen';

/*
 * Tabelle: Kennung | Name | Gerät | Bewegungsmuster | übliches Gewicht (kg, geübte Person mit 80 kg) | Ziel
 * Ziel: k = Kraft 6-10, s = Standard 8-12, i = Isolation 10-15, w = viele 12-20, z = Zeit in Sekunden, t = wenige 4-8
 * "kurz" meint zwei Kurzhanteln, "kurz1" eine. Die Kennungen entsprechen den Clips in assets/uebungen.
 */
const T = `
barbell-bench-press|Bankdrücken|lang|druck|75|k
dumbbell-bench-press|Bankdrücken mit Kurzhanteln|kurz|druck|28|s
machine-chest-press|Brustpresse|masch|druck|60|s
lever-chest-press|Brustpresse mit Scheiben|masch|druck|60|s
close-grip-barbell-bench-press|Enges Bankdrücken|lang|druck|62.5|s
wide-grip-barbell-bench-press|Breites Bankdrücken|lang|druck|70|s
smith-machine-bench-press|Bankdrücken, Smith Machine|masch|druck|65|s
decline-barbell-bench-press|Negativbankdrücken|lang|druck|75|s
decline-dumbbell-bench-press|Negativbankdrücken mit Kurzhanteln|kurz|druck|28|s
neutral-grip-dumbbell-bench-press|Bankdrücken, neutraler Griff|kurz|druck|26|s
dumbbell-floor-press|Bodendrücken|kurz|druck|26|s
seated-cable-chest-press|Brustpresse am Kabel|kabel|druck|25|s
incline-dumbbell-press|Schrägbankdrücken|kurz|schraeg|24|s
incline-barbell-bench-press|Schrägbankdrücken mit Langhantel|lang|schraeg|60|s
smith-machine-incline-bench-press|Schrägbankdrücken, Smith Machine|masch|schraeg|55|s
lever-incline-chest-press|Schräge Brustpresse|masch|schraeg|50|s
incline-hammer-grip-dumbbell-press|Schrägbankdrücken, Hammergriff|kurz|schraeg|22|s
push-up|Liegestütze|koerper|liege|0|i
wide-push-up|Breite Liegestütze|koerper|liege|0|i
close-grip-push-up|Enge Liegestütze|koerper|liege|0|s
incline-push-up|Liegestütze, Hände erhöht|koerper|liege|0|w
feet-elevated-push-up|Liegestütze, Füße erhöht|koerper|liege|0|s
pec-deck-fly|Butterfly|masch|flieg|50|i
dumbbell-fly|Fliegende mit Kurzhanteln|kurz|flieg|12|i
incline-dumbbell-fly|Fliegende auf der Schrägbank|kurz|flieg|12|i
decline-dumbbell-fly|Fliegende auf der Negativbank|kurz|flieg|12|i
cable-crossover|Fliegende am Kabel|kabel|flieg|12.5|i
low-cable-crossover|Fliegende am Kabel von unten|kabel|flieg|7.5|i
chest-dip|Dips für die Brust|stange|dip|0|s
triceps-dip|Dips für den Trizeps|stange|dip|0|s
bench-dip|Dips an der Bank|koerper|dip|0|i
dumbbell-pullover|Überzüge mit Kurzhantel|kurz1|ueberzug|22|i
barbell-pullover|Überzüge mit Langhantel|sz|ueberzug|25|i
straight-arm-pulldown|Überzüge am Kabel|kabel|ueberzug|25|i
wide-grip-lat-pulldown|Latzug|kabel|latzug|60|s
close-grip-lat-pulldown|Latzug, enger Griff|kabel|latzug|60|s
underhand-lat-pulldown|Latzug, Untergriff|kabel|latzug|60|s
v-bar-lat-pulldown|Latzug, V-Griff|kabel|latzug|60|s
pull-up|Klimmzüge|stange|latzug|0|t
chin-up|Klimmzüge, Untergriff|stange|latzug|0|t
v-bar-pull-up|Klimmzüge, V-Griff|stange|latzug|0|t
band-assisted-pull-up|Klimmzüge mit Band|stange|latzug|0|s
lever-high-row|Hohes Rudern an der Maschine|masch|latzug|55|s
lever-seated-row|Rudermaschine|masch|rudern|55|s
seated-cable-row|Rudern am Kabel|kabel|rudern|55|s
bent-over-barbell-row|Langhantelrudern|lang|rudern|60|s
reverse-grip-barbell-row|Langhantelrudern, Untergriff|lang|rudern|57.5|s
smith-machine-bent-over-row|Rudern, Smith Machine|masch|rudern|55|s
one-arm-dumbbell-row|Einarmiges Rudern|kurz1|rudern|28|s
bent-over-dumbbell-row|Vorgebeugtes Rudern mit Kurzhanteln|kurz|rudern|22|s
incline-dumbbell-row|Rudern auf der Schrägbank|kurz|rudern|22|s
t-bar-row|T-Bar-Rudern|lang|rudern|45|s
chest-supported-t-bar-row|T-Bar-Rudern mit Brustpolster|masch|rudern|40|s
inverted-row|Rudern an der Stange|stange|rudern|0|s
band-row|Rudern mit Band|koerper|rudern|0|i
standing-military-press|Überkopfdrücken|lang|schulter|42.5|k
seated-barbell-shoulder-press|Schulterdrücken mit Langhantel|lang|schulter|42.5|s
seated-dumbbell-shoulder-press|Schulterdrücken|kurz|schulter|20|s
standing-dumbbell-shoulder-press|Schulterdrücken im Stehen|kurz|schulter|18|s
arnold-dumbbell-press|Arnold Press|kurz|schulter|16|s
smith-machine-shoulder-press|Schulterdrücken, Smith Machine|masch|schulter|40|s
lever-shoulder-press|Schulterpresse|masch|schulter|40|s
seated-cable-shoulder-press|Schulterdrücken am Kabel|kabel|schulter|15|s
two-arm-kettlebell-press|Schulterdrücken mit Kettlebells|kettle|schulter|16|s
push-press|Push Press|lang|schulter|50|t
pike-push-up|Pike-Liegestütze|koerper|schulter|0|s
dumbbell-lateral-raise|Seitheben|kurz|seit|8|i
seated-dumbbell-lateral-raise|Seitheben im Sitzen|kurz|seit|7|i
cable-lateral-raise|Seitheben am Kabel|kabel|seit|5|i
dumbbell-front-raise|Frontheben|kurz|front|8|i
alternating-dumbbell-front-raise|Frontheben im Wechsel|kurz|front|8|i
cable-front-raise|Frontheben am Kabel|kabel|front|10|i
front-plate-raise|Frontheben mit Scheibe|scheibe|front|10|i
barbell-upright-row|Aufrechtes Rudern|sz|aufrecht|30|i
dumbbell-upright-row|Aufrechtes Rudern mit Kurzhanteln|kurz|aufrecht|12|i
face-pull|Face Pull|kabel|reverse|20|i
cable-rear-delt-fly|Reverse Fly am Kabel|kabel|reverse|5|i
incline-reverse-fly|Reverse Fly auf der Schrägbank|kurz|reverse|7|i
seated-rear-delt-raise|Reverse Fly im Sitzen|kurz|reverse|7|i
reverse-machine-fly|Reverse Butterfly|masch|reverse|35|i
band-pull-apart|Band auseinanderziehen|koerper|reverse|0|w
barbell-shrug|Schulterheben mit Langhantel|lang|shrug|80|i
dumbbell-shrug|Schulterheben mit Kurzhanteln|kurz|shrug|30|i
dumbbell-biceps-curl|Bizepscurls|kurz|bizeps|12|s
alternating-dumbbell-curl|Bizepscurls im Wechsel|kurz|bizeps|12|s
seated-dumbbell-curl|Bizepscurls im Sitzen|kurz|bizeps|12|s
incline-dumbbell-curl|Bizepscurls auf der Schrägbank|kurz|bizeps|10|s
concentration-curl|Konzentrationscurls|kurz1|bizeps|10|i
barbell-curl|Bizepscurls mit Langhantel|sz|bizeps|30|s
ez-bar-curl|Bizepscurls mit SZ-Stange|sz|bizeps|30|s
drag-curl|Drag Curls|sz|bizeps|25|s
preacher-curl|Scottcurls|sz|bizeps|25|s
machine-preacher-curl|Scottcurls an der Maschine|masch|bizeps|30|i
cable-curl|Bizepscurls am Kabel|kabel|bizeps|25|i
hammer-curl|Hammercurls|kurz|hammer|14|s
incline-hammer-curl|Hammercurls auf der Schrägbank|kurz|hammer|12|s
cross-body-hammer-curl|Hammercurls vor dem Körper|kurz|hammer|14|s
cable-rope-hammer-curl|Hammercurls am Seil|kabel|hammer|25|i
reverse-barbell-curl|Reverse Curls|sz|hammer|20|i
zottman-curl|Zottman-Curls|kurz|hammer|10|s
triceps-pushdown|Trizepsdrücken am Kabel|kabel|pushdown|25|i
rope-triceps-pushdown|Trizepsdrücken am Seil|kabel|pushdown|22.5|i
reverse-grip-triceps-pushdown|Trizepsdrücken, Untergriff|kabel|pushdown|17.5|i
machine-triceps-extension|Trizepsmaschine|masch|pushdown|35|i
dumbbell-triceps-kickback|Trizeps-Kickback|kurz|pushdown|7|i
cable-rope-overhead-triceps-extension|Trizepsstrecken über Kopf|kabel|trizeps|20|i
standing-dumbbell-triceps-extension|Trizeps über Kopf|kurz1|trizeps|16|i
skull-crusher|Stirndrücken|sz|trizeps|25|s
ez-bar-skull-crusher|Stirndrücken mit SZ-Stange|sz|trizeps|25|s
barbell-back-squat|Kniebeuge|lang|knie|90|k
barbell-front-squat|Frontkniebeuge|lang|knie|70|k
barbell-box-squat|Kniebeuge auf die Box|lang|knie|85|k
smith-machine-squat|Kniebeuge, Smith Machine|masch|knie|80|s
hack-squat|Hackenschmidt-Kniebeuge|masch|knie|80|s
leg-press|Beinpresse|masch|presse|130|s
goblet-squat|Goblet Squat|kurz1|knie|26|s
dumbbell-squat|Kniebeuge mit Kurzhanteln|kurz|knie|22|s
dumbbell-plie-squat|Breite Kniebeuge mit Kurzhantel|kurz1|knie|26|i
zercher-squat|Zercher-Kniebeuge|lang|knie|60|s
overhead-squat|Überkopf-Kniebeuge|lang|knie|40|t
bodyweight-squat|Kniebeuge ohne Gewicht|koerper|knie|0|w
kettlebell-thruster|Thruster|kettle|knie|12|s
dumbbell-bulgarian-split-squat|Bulgarische Kniebeuge|kurz|ausfall|14|s
smith-machine-bulgarian-split-squat|Bulgarische Kniebeuge, Smith Machine|masch|ausfall|40|s
dumbbell-forward-lunge|Ausfallschritte|kurz|ausfall|14|s
dumbbell-reverse-lunge|Ausfallschritte rückwärts|kurz|ausfall|14|s
barbell-lunge|Ausfallschritte mit Langhantel|lang|ausfall|45|s
barbell-walking-lunge|Gehende Ausfallschritte mit Langhantel|lang|ausfall|40|s
bodyweight-walking-lunge|Gehende Ausfallschritte|koerper|ausfall|0|w
dumbbell-step-up|Step-ups|kurz|ausfall|12|s
barbell-step-up|Step-ups mit Langhantel|lang|ausfall|40|s
leg-extension|Beinstrecker|masch|strecker|45|i
barbell-romanian-deadlift|Rumänisches Kreuzheben|lang|huefte|80|s
dumbbell-stiff-leg-deadlift|Rumänisches Kreuzheben mit Kurzhanteln|kurz|huefte|26|s
barbell-stiff-leg-deadlift|Kreuzheben mit gestreckten Beinen|lang|huefte|75|s
single-leg-dumbbell-deadlift|Rumänisches Kreuzheben einbeinig|kurz|huefte|12|s
good-morning|Good Mornings|lang|huefte|40|s
cable-pull-through|Hüftstrecken am Kabel|kabel|huefte|30|i
barbell-deadlift|Kreuzheben|lang|heben|110|t
sumo-deadlift|Sumo-Kreuzheben|lang|heben|110|t
trap-bar-deadlift|Kreuzheben mit Trap Bar|lang|heben|110|t
rack-pull|Rack Pulls|lang|heben|120|t
cable-deadlift|Kreuzheben am Kabel|kabel|heben|40|s
one-arm-kettlebell-swing|Kettlebell-Swing einarmig|kettle1|schwung|16|w
lying-leg-curl|Beincurl im Liegen|masch|curl|40|i
seated-leg-curl|Beincurl im Sitzen|masch|curl|45|i
nordic-curl|Nordic Curls|koerper|curl|0|t
barbell-hip-thrust|Hip Thrust|lang|thrust|90|s
barbell-glute-bridge|Beckenheben mit Langhantel|lang|thrust|80|s
glute-bridge|Beckenheben|koerper|thrust|0|w
single-leg-glute-bridge|Beckenheben einbeinig|koerper|thrust|0|i
single-leg-hip-thrust|Hip Thrust einbeinig|koerper|thrust|0|i
glute-kickback|Kickbacks im Vierfüßlerstand|koerper|thrust|0|w
hip-abduction-machine|Abduktoren|masch|abduktion|50|i
hip-adduction-machine|Adduktoren|masch|adduktion|50|i
standing-calf-raise-machine|Wadenheben im Stehen|masch|waden|70|i
standing-dumbbell-calf-raise|Wadenheben mit Kurzhanteln|kurz|waden|20|i
seated-calf-raise|Wadenheben im Sitzen|masch|waden|40|i
leg-press-calf-raise|Wadenheben in der Beinpresse|masch|waden|100|i
single-leg-calf-raise|Wadenheben einbeinig|koerper|waden|0|w
back-extension|Rückenstrecker|koerper|strecken|0|i
superman|Superman|koerper|strecken|0|i
kneeling-cable-crunch|Kabelcrunch|kabel|rumpf|30|i
ab-crunch-machine|Bauchmaschine|masch|rumpf|35|i
crunch|Crunches|koerper|rumpf|0|w
sit-up|Sit-ups|koerper|rumpf|0|i
cross-body-crunch|Diagonale Crunches|koerper|rumpf|0|w
bicycle-crunch|Fahrrad-Crunches|koerper|rumpf|0|w
reverse-crunch|Reverse Crunches|koerper|beinheben|0|i
toe-toucher|Zehenberühren|koerper|rumpf|0|i
jackknife-sit-up|Klappmesser|koerper|rumpf|0|i
alternating-heel-touch|Fersenberühren|koerper|rumpf|0|w
hanging-leg-raise|Beinheben im Hang|stange|beinheben|0|s
captains-chair-leg-raise|Beinheben im Stütz|stange|beinheben|0|i
lying-leg-raise|Beinheben im Liegen|koerper|beinheben|0|i
ab-wheel-rollout|Bauchroller|koerper|stabil|0|s
dead-bug|Dead Bug|koerper|stabil|0|i
plank|Unterarmstütz|koerper|stabil|0|z
side-plank|Seitstütz|koerper|stabil|0|z
mountain-climber|Bergsteiger|koerper|stabil|0|z
pallof-press|Pallof Press|kabel|rotation|15|i
standing-cable-wood-chop|Holzhacker am Kabel|kabel|rotation|15|i
russian-twist|Russian Twist|koerper|rotation|0|w
dumbbell-side-bend|Seitbeugen|kurz1|rotation|18|i
farmers-walk|Farmer's Walk|kurz|tragen|26|z
jump-squat|Sprungkniebeuge|koerper|sprung|0|s
split-squat-jump|Sprung-Ausfallschritte|koerper|sprung|0|s
star-jump|Sternsprünge|koerper|sprung|0|i
`;

const ZIEL: Record<string, [number, number]> = { k: [6, 10], s: [8, 12], i: [10, 15], w: [12, 20], t: [4, 8], z: [30, 60] };
const SCHRITT: Record<Geraet, number> = { lang: 2.5, sz: 2.5, kurz: 2, kurz1: 2, kabel: 2.5, masch: 5, kettle: 4, kettle1: 4, scheibe: 5, stange: 0, koerper: 0 };

/** Muskeln je Übung (Hauptmuskel | Helfer), Angaben aus free-exercise-3d (CC0) */
import muskeln from './muskeln.json';
const GRUPPE: Record<string, Muskel> = {
  chest: 'brust', lats: 'ruecken', traps: 'ruecken', lowerback: 'ruecken', frontdelt: 'schultern', sidedelt: 'schultern', reardelt: 'schultern',
  biceps: 'arme', triceps: 'arme', brachioradialis: 'arme', forearm: 'arme', abs: 'rumpf', obliques: 'rumpf', hipflexors: 'rumpf',
  quads: 'vorne', adductors: 'vorne', hamstrings: 'hinten', glutes: 'hinten', calves: 'waden',
};
const gruppen = (l: string[]) => [...new Set(l.map((m) => GRUPPE[m]))];

export const UEBUNGEN: Uebung[] = T.trim().split('\n').map((z) => {
  const [id, name, geraet, muster, kg, ziel] = z.split('|') as [string, string, Geraet, Muster, string, string];
  const m = (muskeln as Record<string, { p: string[]; s: string[] }>)[id];
  const haupt = gruppen(m.p);
  return {
    id, name, geraet, muster, ueblich: Number(kg), schritt: SCHRITT[geraet], wdh: ZIEL[ziel], zeit: ziel === 'z',
    haupt, helfer: gruppen(m.s).filter((x) => !haupt.includes(x)),
  };
});
const JE = new Map(UEBUNGEN.map((u) => [u.id, u]));
export const uebung = (id: string): Uebung => {
  const u = JE.get(id);
  if (!u) throw new Error('Unbekannte Übung: ' + id);
  return u;
};
export const gibtEs = (id: string) => JE.has(id);

export const MUSKELN: Muskel[] = ['brust', 'ruecken', 'schultern', 'arme', 'rumpf', 'vorne', 'hinten', 'waden'];
export const MUSKELNAME: Record<Muskel, string> = { brust: 'Brust', ruecken: 'Rücken', schultern: 'Schultern', arme: 'Arme', rumpf: 'Rumpf', vorne: 'Beine vorne', hinten: 'Beine hinten', waden: 'Waden' };
export const GERAETNAME: Record<Geraet, string> = { lang: 'Langhantel', sz: 'Kurze Stange', kurz: 'Kurzhanteln', kurz1: 'Kurzhantel', kabel: 'Kabelzug', masch: 'Maschine', kettle: 'Kettlebells', kettle1: 'Kettlebell', scheibe: 'Hantelscheibe', stange: 'Stange oder Holme', koerper: 'Ohne Gerät' };

/** Rollen im Plan: gleichwertige Übungen, die beste zuerst. Im nächsten Gym rückt die erste mögliche nach. */
export const ROLLEN: Record<string, string[]> = {
  druck: ['barbell-bench-press', 'machine-chest-press', 'dumbbell-bench-press', 'push-up'],
  schraeg: ['incline-dumbbell-press', 'incline-barbell-bench-press', 'smith-machine-incline-bench-press', 'feet-elevated-push-up'],
  latzug: ['wide-grip-lat-pulldown', 'pull-up', 'one-arm-dumbbell-row', 'band-row'],
  rudern: ['lever-seated-row', 'seated-cable-row', 'bent-over-barbell-row', 'incline-dumbbell-row', 'band-row', 'inverted-row', 'band-pull-apart'],
  schulter: ['seated-dumbbell-shoulder-press', 'lever-shoulder-press', 'standing-military-press', 'pike-push-up'],
  seit: ['dumbbell-lateral-raise', 'cable-lateral-raise', 'pike-push-up'],
  trizeps: ['cable-rope-overhead-triceps-extension', 'standing-dumbbell-triceps-extension', 'close-grip-push-up'],
  bizeps: ['dumbbell-biceps-curl', 'cable-curl', 'barbell-curl', 'band-row'],
  knie: ['barbell-back-squat', 'leg-press', 'goblet-squat', 'bodyweight-walking-lunge'],
  huefte: ['barbell-romanian-deadlift', 'dumbbell-stiff-leg-deadlift', 'single-leg-hip-thrust'],
  curl: ['seated-leg-curl', 'lying-leg-curl', 'nordic-curl'],
  waden: ['standing-calf-raise-machine', 'standing-dumbbell-calf-raise', 'single-leg-calf-raise'],
  flieg: ['pec-deck-fly', 'cable-crossover', 'dumbbell-fly', 'wide-push-up'],
  hinten: ['reverse-machine-fly', 'face-pull', 'incline-reverse-fly', 'band-pull-apart'],
  hammer: ['hammer-curl', 'cable-rope-hammer-curl'],
  strecker: ['leg-extension', 'dumbbell-reverse-lunge', 'bodyweight-walking-lunge'],
  rumpf: ['kneeling-cable-crunch', 'hanging-leg-raise', 'crunch'],
};
