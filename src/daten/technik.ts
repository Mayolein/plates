import type { Muster, Uebung } from '../kern/typen';

export interface Studie { text: string; grenze: string; quelle: string; url: string }
export interface Technik { schritte: [string, string, string]; fehler: string; studie?: Studie }

/** Gilt, wo zu einer Bewegung keine eigene Studie hinterlegt ist */
export const LEITLINIE: Studie = {
  text: 'Trainiere jeden Muskel mindestens zweimal pro Woche. Für Muskelaufbau sind etwa 10 Sätze pro Woche ein guter Richtwert.',
  grenze: 'Allgemeine Leitlinie für gesunde Erwachsene, nicht nur für diese Übung.', quelle: 'ACSM 2026', url: 'https://acsm.org/resistance-training-guidelines-update-2026/',
};

/** Hinweise sind allgemeine Trainingspraxis. Studien nur dort, wo die Quelle geprüft ist. */
export const TECHNIK: Record<Muster, Technik> = {
  druck: { schritte: ['Zieh die Schulterblätter nach hinten unten und halte sie dort.', 'Greif höchstens anderthalbmal so breit wie deine Schultern.', 'Lass das Gewicht kontrolliert zur Brust, dann drück kräftig hoch.'], fehler: 'Rollen die Schultern nach vorne, ist das Gewicht zu schwer.',
    studie: { text: 'Zurückgezogene Schulterblätter und ein engerer Griff senkten die Belastung im Schultergelenk.', grenze: 'Muskelmodell mit 10 erfahrenen Sportlern beim Bankdrücken. Verletzungen wurden nicht gemessen.', quelle: 'Noteboom et al. 2024', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11224528/' } },
  schraeg: { schritte: ['Stell die Bank auf etwa 30 Grad.', 'Schulterblätter bleiben hinten und unten auf der Bank.', 'Senk das Gewicht zur oberen Brust und drück es senkrecht hoch.'], fehler: 'Ist die Bank zu steil, übernehmen die Schultern.' },
  liege: { schritte: ['Setz die Hände unter der Brust auf.', 'Spann Bauch und Po an, der Körper bleibt eine Linie.', 'Senk die Brust bis kurz über den Boden, dann drück dich hoch.'], fehler: 'Lass die Hüfte nicht durchhängen. Leichter geht es mit den Händen auf einer Bank.' },
  flieg: { schritte: ['Halte die Ellenbogen die ganze Zeit leicht gebeugt.', 'Öffne die Arme weit, bis du die Brust dehnst.', 'Führ die Arme vor der Brust zusammen.'], fehler: 'Die Schultern bleiben unten. Nimm lieber weniger Gewicht.' },
  dip: { schritte: ['Starte mit gestreckten Armen und tiefen Schultern.', 'Senk dich, bis die Oberarme etwa waagerecht sind.', 'Drück dich hoch, ohne Schwung zu holen.'], fehler: 'Geh nur so tief, wie es sich in der Schulter gut anfühlt.' },
  ueberzug: { schritte: ['Halte die Arme fast gestreckt.', 'Führ das Gewicht weit über den Kopf, bis du eine Dehnung spürst.', 'Zieh es aus dem oberen Rücken zurück.'], fehler: 'Nicht ins Hohlkreuz fallen. Die Rippen bleiben unten.' },
  latzug: { schritte: ['Zieh zuerst die Schultern nach unten.', 'Führ dann die Ellenbogen Richtung Rippen.', 'Lass die Arme oben wieder ganz lang werden.'], fehler: 'Nicht mit Schwung nach hinten lehnen. Sonst arbeitet dein Körper statt des Rückens.',
    studie: { text: 'Mit den Handflächen nach vorne war der Latissimus aktiver als mit den Handflächen zum Körper. Die Griffbreite war weniger wichtig.', grenze: '12 Männer am Latzug. Gemessen wurde Muskelaktivität, nicht Wachstum.', quelle: 'Lusk et al. 2010', url: 'https://pure.psu.edu/en/publications/grip-width-and-forearm-orientation-effects-on-muscle-activity-dur/' } },
  rudern: { schritte: ['Halte den Rücken gerade und die Brust offen.', 'Zieh die Ellenbogen nach hinten, bis die Schulterblätter zusammenkommen.', 'Lass die Arme vorne ganz lang werden.'], fehler: 'Wer mit dem Oberkörper wippt, nimmt dem Rücken die Arbeit ab.',
    studie: { text: 'Rudern im Sitzen aktivierte den Rücken zwischen den Schulterblättern am stärksten. Der Latissimus arbeitete ähnlich stark wie beim Latzug.', grenze: 'Gemessen wurde Muskelaktivität beim Rudern im Sitzen, nicht Wachstum.', quelle: 'Lehman et al. 2004', url: 'https://link.springer.com/article/10.1186/1476-5918-3-4' } },
  schulter: { schritte: ['Spann den Bauch an, die Rippen bleiben unten.', 'Die Unterarme stehen senkrecht unter dem Gewicht.', 'Drück nach oben, bis die Arme fast gestreckt sind.'], fehler: 'Fällst du ins Hohlkreuz, ist das Gewicht zu schwer.',
    studie: { text: 'Kurzhanteln im Stehen aktivierten die Schultern am stärksten. Dafür schafften die Teilnehmer damit am wenigsten Gewicht.', grenze: '15 Männer. Gemessen wurde Muskelaktivität, nicht Wachstum.', quelle: 'Saeterbakken und Fimland 2013', url: 'https://www.bisp-surf.de/Record/PU201311007613' } },
  seit: { schritte: ['Lass die Arme leicht gebeugt.', 'Heb seitlich, bis die Hände auf Schulterhöhe sind.', 'Senk das Gewicht in etwa zwei Sekunden ab.'], fehler: 'Kein Schwung aus der Hüfte. Hier zählt Sauberkeit mehr als Gewicht.' },
  front: { schritte: ['Steh aufrecht mit festem Bauch.', 'Heb das Gewicht vor dir bis auf Schulterhöhe.', 'Senk es langsam wieder ab.'], fehler: 'Lehn dich nicht zurück, um das Gewicht hochzubekommen.' },
  aufrecht: { schritte: ['Greif etwa schulterbreit.', 'Führ die Ellenbogen nach außen oben.', 'Stopp, wenn sie auf Schulterhöhe sind.'], fehler: 'Zieh nicht höher als bis zur Schulter. Zwickt es, nimm Seitheben.' },
  reverse: { schritte: ['Halte die Schultern tief und den Nacken locker.', 'Führ die Arme weit nach außen und hinten.', 'Halte kurz und geh langsam zurück.'], fehler: 'Wenn der Nacken übernimmt, ist das Gewicht zu schwer.' },
  shrug: { schritte: ['Lass die Arme lang hängen.', 'Zieh die Schultern gerade nach oben.', 'Halte oben kurz und lass langsam ab.'], fehler: 'Nicht mit den Schultern kreisen und nicht aus den Beinen federn.' },
  bizeps: { schritte: ['Halte die Oberarme ruhig.', 'Streck die Arme unten fast ganz.', 'Heb ohne Schwung und lass langsam ab.'], fehler: 'Wippt der Rücken mit, nimm ein leichteres Gewicht.' },
  hammer: { schritte: ['Halte die Ellenbogen nah am Körper.', 'Das Handgelenk bleibt gerade.', 'Heb ohne Schwung und lass langsam ab.'], fehler: 'Wandern die Ellenbogen nach vorne, ist das Gewicht zu schwer.' },
  pushdown: { schritte: ['Die Oberarme bleiben fest an ihrem Platz.', 'Streck die Arme ganz durch.', 'Geh langsam zurück, bis die Unterarme über der Waagerechten sind.'], fehler: 'Drück nicht mit dem Oberkörper nach.' },
  trizeps: { schritte: ['Die Ellenbogen zeigen nach vorne und bleiben ruhig.', 'Senk das Gewicht weit ab, bis du eine Dehnung spürst.', 'Streck die Arme, ohne die Ellenbogen nach außen zu drehen.'], fehler: 'Du schaffst hier weniger Gewicht als beim Drücken nach unten. Das ist normal.',
    studie: { text: 'Mit den Armen über Kopf wuchs der Trizeps in 12 Wochen um 19,9 %, mit den Armen unten um 13,9 %.', grenze: '21 Erwachsene, jeder Arm trainierte eine der beiden Varianten.', quelle: 'Maeo et al. 2022', url: 'https://www.pubmed.gov/35819335/' } },
  knie: { schritte: ['Stell die Füße etwa schulterbreit, Zehen leicht nach außen.', 'Geh so tief, wie der Rücken stabil bleibt.', 'Die Knie folgen den Zehen, der ganze Fuß drückt in den Boden.'], fehler: 'Heben sich die Fersen, geh etwas weniger tief oder stell sie leicht erhöht.',
    studie: { text: 'Tiefe Kniebeugen ließen Po und Innenschenkel stärker wachsen als halbe.', grenze: '17 Einsteiger, 10 Wochen Training.', quelle: 'Kubo et al., erklärt bei Stronger by Science', url: 'https://www.strongerbyscience.com/research-spotlight-squat-depth/' } },
  presse: { schritte: ['Stell die Füße schulterbreit mittig auf die Platte.', 'Senk das Gewicht, solange der untere Rücken anliegt.', 'Drück gleichmäßig und streck die Knie nicht hart durch.'], fehler: 'Hebt sich der Po vom Polster, bist du zu tief.' },
  ausfall: { schritte: ['Mach einen Schritt, bei dem beide Füße stabil stehen.', 'Senk das hintere Knie gerade nach unten.', 'Drück dich über den ganzen vorderen Fuß hoch.'], fehler: 'Fällt das vordere Knie nach innen, nimm weniger Gewicht.' },
  strecker: { schritte: ['Das Knie liegt auf Höhe der Drehachse.', 'Streck die Beine kontrolliert.', 'Lass langsam ab, ohne das Gewicht abzulegen.'], fehler: 'Hebt der Po vom Sitz ab, ist es zu schwer.' },
  huefte: { schritte: ['Die Knie bleiben leicht gebeugt, der Winkel ändert sich kaum.', 'Schieb die Hüfte weit nach hinten.', 'Kehr um, wenn du hinten im Oberschenkel eine Dehnung spürst.'], fehler: 'Der Rücken bleibt gerade. Rundet er sich, bist du zu tief.',
    studie: { text: 'Beim Rumänischen Kreuzheben arbeitete der hintere Oberschenkel ähnlich stark wie beim klassischen Kreuzheben, der Po etwas weniger.', grenze: '21 Männer. Gemessen wurde Muskelaktivität, nicht Wachstum.', quelle: 'Lee et al. 2018, in einer Übersichtsarbeit', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7046193/' } },
  heben: { schritte: ['Das Gewicht steht dicht am Schienbein.', 'Spann Rücken und Bauch an, bevor du ziehst.', 'Drück den Boden weg, Hüfte und Schultern steigen gemeinsam.'], fehler: 'Rundet sich der Rücken, brich den Satz ab und nimm weniger.' },
  schwung: { schritte: ['Schieb die Hüfte nach hinten, der Rücken bleibt gerade.', 'Streck die Hüfte kraftvoll nach vorne.', 'Der Arm führt nur, der Schwung kommt aus der Hüfte.'], fehler: 'Das ist keine Kniebeuge und kein Frontheben.' },
  curl: { schritte: ['Hüfte und Oberschenkel bleiben fest.', 'Beug die Knie kontrolliert.', 'Geh langsam zurück, bis die Beine fast gestreckt sind.'], fehler: 'Nicht zurückfallen lassen. Der Rückweg gehört zur Übung.',
    studie: { text: 'Im Sitzen wuchs der hintere Oberschenkel in 12 Wochen um 14,1 %, im Liegen um 9,3 %.', grenze: '20 Erwachsene ohne aktuelle Trainingserfahrung.', quelle: 'Maeo et al. 2021', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7969179' } },
  thrust: { schritte: ['Stell die Füße so, dass die Schienbeine oben senkrecht stehen.', 'Drück die Hüfte hoch, bis der Körper eine Linie ist.', 'Halte oben kurz und spann den Po an.'], fehler: 'Nicht ins Hohlkreuz drücken. Die Rippen bleiben unten.' },
  abduktion: { schritte: ['Setz dich aufrecht und fest ins Polster.', 'Drück die Beine kontrolliert auseinander.', 'Halte kurz und lass langsam zurück.'], fehler: 'Lass das Gewicht zwischen den Wiederholungen nicht aufsetzen.' },
  adduktion: { schritte: ['Stell die Maschine so weit, dass du eine leichte Dehnung spürst.', 'Drück die Beine kontrolliert zusammen.', 'Lass langsam zurück.'], fehler: 'Starte leicht. Die Innenschenkel sind oft schnell gereizt.' },
  waden: { schritte: ['Der Fußballen steht auf der Kante.', 'Senk die Fersen weit ab und halte kurz.', 'Drück dich so hoch wie möglich.'], fehler: 'Nicht federn. Die Pause unten macht die Arbeit.',
    studie: { text: 'Im Stehen wuchs der äußere Wadenmuskel um 12,4 %, im Sitzen nur um 1,7 %.', grenze: '14 Einsteiger, 12 Wochen Training.', quelle: 'Kinoshita et al. 2023', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10753835' } },
  strecken: { schritte: ['Der Nacken bleibt in Verlängerung des Rückens.', 'Heb den Oberkörper, bis der Körper eine Linie ist.', 'Halte kurz und senk langsam ab.'], fehler: 'Nicht überstrecken und nicht mit Schwung arbeiten.' },
  rumpf: { schritte: ['Zieh die Rippen Richtung Becken.', 'Atme beim Zusammenrollen aus.', 'Geh langsam zurück, ohne ins Hohlkreuz zu fallen.'], fehler: 'Nicht am Kopf oder mit den Armen ziehen.' },
  beinheben: { schritte: ['Spann den Bauch an, bevor du die Beine hebst.', 'Roll das Becken am Ende leicht ein.', 'Senk die Beine langsam ab.'], fehler: 'Kein Schwung. Mit gebeugten Knien wird es leichter.' },
  stabil: { schritte: ['Spann Bauch und Po an.', 'Der Rücken bleibt die ganze Zeit in seiner Position.', 'Atme ruhig weiter.'], fehler: 'Hängt die Hüfte durch, ist der Satz vorbei.' },
  rotation: { schritte: ['Steh oder sitz stabil, das Becken bleibt ruhig.', 'Beweg dich kontrolliert aus der Körpermitte.', 'Geh langsam zurück zur Mitte.'], fehler: 'Die Arme halten nur. Die Arbeit macht der Bauch.' },
  tragen: { schritte: ['Heb die Gewichte mit geradem Rücken an.', 'Geh aufrecht mit kurzen, festen Schritten.', 'Halte die Schultern tief und den Bauch fest.'], fehler: 'Lehn dich nicht nach vorne. Setz ab, bevor der Griff aufgeht.' },
  sprung: { schritte: ['Hol mit einer kontrollierten Beuge Schwung.', 'Spring kraftvoll ab.', 'Lande leise mit gebeugten Knien.'], fehler: 'Werden die Landungen laut, mach eine Pause.' },
};
/** Studie nur zeigen, wenn sie zur Übung passt */
export function studieZu(u: Uebung): Studie {
  const s = TECHNIK[u.muster].studie;
  if (!s) return LEITLINIE;
  if (u.muster === 'trizeps' && u.id.includes('skull')) return LEITLINIE;
  return s;
}
