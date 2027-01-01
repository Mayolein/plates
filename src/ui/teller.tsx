import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, TextInput, View } from 'react-native';
import { beispiel, buildNr, erkenne, waehleFoto } from '../dienste/essenfoto';
import { teileText } from '../dienste/teilen';
import { lies, zahl } from '../kern/format';
import { alsMahlzeit, ausAntwort, erklaere, groessen, lebensmittel, literText, startGroesse, suchLebensmittel, teilWert, testbericht, type KiAntwort, type Teil } from '../kern/mahlzeit';
import { etikettMahlzeit, istPackung, type Etikett } from '../kern/etikett';
import type { Mahlzeit } from '../kern/typen';
import { Icon, Karte, Knopf, Liste, Reihe, Rund, Segment, T, Tipp, Zaehl, Zeile, geschafft } from './basis';
import { Auftritt } from './bewegung';
import { sage } from './frage';
import { Feld } from './profil';
import { F, R, SCHRIFT, TEXT } from './stil';

type Lage = { art: 'zu' } | { art: 'laedt'; uri: string } | { art: 'da'; uri: string; a: KiAntwort } | { art: 'fehler'; uri: string; a: KiAntwort };
/** Essen per Foto: aufnehmen, bestätigen, Portion wählen. Die KI nennt nur, was sie sieht, gerechnet wird mit festen Werten. */
export function Teller({ onAn, onDazu }: { onAn: (an: boolean) => void; onDazu: (m: Pick<Mahlzeit, 'name' | 'kcal' | 'eiweiss'>) => void }) {
  const [l, setL] = useState<Lage>({ art: 'zu' }), [teile, setTeile] = useState<Teil[]>([]), [wahl, setWahl] = useState<number | 'neu' | null>(null), [q, setQ] = useState(''), lauf = useRef(0);
  useEffect(() => () => { lauf.current++; }, []);
  const zu = () => { lauf.current++; setL({ art: 'zu' }); setTeile([]); setWahl(null); onAn(false); };
  const werte = async (uri: string) => {
    const nr = ++lauf.current; onAn(true); setWahl(null); setTeile([]); setL({ art: 'laedt', uri });
    const a = await erkenne(uri); if (nr !== lauf.current) return;
    if (a.etikett) { setL({ art: 'da', uri, a }); return geschafft(); }
    const t = a.json && !a.fehler ? ausAntwort(a.json) : null; if (!t) return setL({ art: 'fehler', uri, a: a.fehler ? a : { ...a, fehler: 'antwort' } });
    setTeile(t); setL({ art: 'da', uri, a }); if (t.length) geschafft();
  };
  const neu = async (quelle: 'kamera' | 'fotos') => {
    try { const uri = await waehleFoto(quelle); if (uri === 'verboten') { sage('Kamera nicht erlaubt', 'Erlaube Plates die Kamera in den iOS-Einstellungen, oder nimm ein Bild aus deinen Fotos.');  } else if (uri) await werte(uri); }
    catch (e) { sage(quelle === 'kamera' ? 'Kamera' : 'Fotos', `Das ließ sich nicht öffnen. ${String((e as Error)?.message ?? e)}`); }
  };
  const bericht = (a: KiAntwort) => void teileText('plates-foto-test.txt', testbericht(a, buildNr())).catch(() => sage('Testbericht', 'Das hat nicht geklappt.'));
  if (l.art === 'zu') return <Reihe luft={10}><Knopf testID="f-kamera" z="kamera" titel="Essen fotografieren" onPress={() => void neu('kamera')} style={{ flex: 1 }} /><Rund testID="f-fotos" z="fotos" name="Aus Fotos wählen" g={50} onPress={() => void neu('fotos')} /></Reihe>;

  if (wahl !== null) {
    const nimm = (name: string) => { setTeile(wahl === 'neu' ? (teile.some((t) => t.name === name) ? teile : [...teile, { gesehen: '', name, portion: startGroesse(name) }]) : teile.map((t, i) => (i === wahl ? { ...t, name, portion: startGroesse(name) } : t)).filter((t, i) => i === wahl || t.name !== name)); setWahl(null); }, treffer = suchLebensmittel(q).slice(0, 30);
    return <><Reihe style={{ backgroundColor: F.karte, borderRadius: 22, paddingHorizontal: 14, height: 44 }} luft={8}><Icon z="suche" g={18} f={F.text2} /><TextInput testID="f-suche" accessibilityLabel="Lebensmittel suchen" value={q} onChangeText={setQ} placeholder="Lebensmittel oder Gericht" placeholderTextColor={F.text2} autoCorrect={false} keyboardAppearance="dark" returnKeyType="search" selectionColor={F.akzent} style={[TEXT.text, { lineHeight: undefined, flex: 1, minWidth: 0, color: F.text, fontFamily: SCHRIFT, outlineStyle: 'none' } as object]} /></Reihe>
      {treffer.length ? <Liste>{treffer.map((x) => <Zeile key={x.name} testID={`f-l-${x.name}`} titel={x.name} unter={`${x.kcal} kcal je 100 ${x.ml ? 'ml' : 'g'}`} pfeil={false} onPress={() => nimm(x.name)} />)}</Liste> : <T f={F.text2} mitte>Nichts gefunden. Trag es sonst von Hand ein.</T>}
      <Knopf titel="Zurück" art="text" onPress={() => setWahl(null)} /></>;
  }
  const m = alsMahlzeit(teile), waehle = (w: number | 'neu') => { setQ(''); setWahl(w); };
  return <><View><Image source={{ uri: l.uri }} accessibilityLabel="Dein Foto" resizeMode="cover" style={{ width: '100%', height: l.art === 'laedt' ? 260 : 170, borderRadius: R.karte }} /></View>
    {l.art === 'laedt' && <><Reihe style={{ justifyContent: 'center', minHeight: 32 }}><ActivityIndicator color={F.akzent} /><T f={F.text2}>Schaut sich dein Essen an</T></Reihe><Knopf titel="Abbrechen" art="text" onPress={zu} /></>}
    {l.art === 'fehler' && <><Karte><View testID="f-fehler" style={{ gap: 6 }}><T art="titel3">{erklaere(l.a).titel}</T><T f={F.text2}>{erklaere(l.a).text}</T><T art="fuss" f={F.text2} selectable>{`Grund: ${[l.a.fehler, l.a.modell && `Modell ${l.a.modell}`, l.a.bilder === false && 'keine Bilder', l.a.details?.split('\n')[0]].filter(Boolean).join(' · ')}`}</T></View></Karte>
      <Knopf testID="f-bericht" z="teilen" titel="Testbericht an Claude" onPress={() => bericht(l.a)} /><Reihe><Knopf titel="Nochmal" art="grau" onPress={() => void werte(l.uri)} style={{ flex: 1 }} /><Knopf testID="f-hand" titel="Von Hand" art="grau" onPress={zu} style={{ flex: 1 }} /></Reihe></>}
    {l.art === 'da' && l.a.etikett && <Packung e={l.a.etikett} onDazu={(x) => { onDazu(x); zu(); }} />}
    {l.art === 'da' && <>
      {!l.a.etikett && <>
      {!!l.a.text && istPackung(l.a.text) && <Karte rand={14}><T art="unter" f={F.text2}>Das sieht nach einer Packung aus. Fotografier die Nährwerttabelle, dann übernimmt Plates die genauen Werte.</T></Karte>}
      {!teile.length && <T f={F.text2} mitte>Kein Essen erkannt. Füg es selbst hinzu oder nimm ein neues Foto auf.</T>}
      {teile.map((t, i) => { const w = teilWert(t); return <Auftritt key={`${t.name}-${t.gesehen}`} nach={i * 70}><Karte rand={14}><View style={{ gap: 10 }}>
        <Reihe><Tipp testID={`f-t-${i}`} accessibilityLabel={`${t.name ?? t.gesehen} ändern`} onPress={() => waehle(i)} style={{ flex: 1, minHeight: 40, justifyContent: 'center' }}><Reihe luft={6}><T fett numberOfLines={1} style={{ flexShrink: 1 }}>{t.name ?? t.gesehen}</T><Icon z="runter" g={14} f={F.text2} /></Reihe><T art="unter" f={F.text2} zahlen>{t.name ? `${lebensmittel(t.name)?.ml ? literText(w.g) : `${w.g} g`} · ${zahl(Math.round(w.kcal))} kcal · ${Math.round(w.eiweiss)} g Eiweiß` : 'Kenne ich nicht. Tippe, um etwas Ähnliches zu wählen.'}</T></Tipp>
          <Rund z="muell" name={`${t.name ?? t.gesehen} entfernen`} g={36} grund="transparent" f={F.text2} onPress={() => setTeile(teile.filter((_, j) => j !== i))} /></Reihe>
        {t.name && <Segment name={`${lebensmittel(t.name)?.ml ? 'Größe' : 'Portion'} ${t.name}`} wert={t.portion} onWert={(portion) => setTeile(teile.map((x, j) => (j === i ? { ...x, portion } : x)))} wahl={groessen(t.name)} />}</View></Karte></Auftritt>; })}
      <Knopf testID="f-neu" z="plus" titel="Etwas hinzufügen" art="text" onPress={() => waehle('neu')} />
      {!!m.name && <Reihe style={{ justifyContent: 'center' }} luft={16}><Zaehl art="titel2" wert={m.kcal} dauer={350} form={(n) => `~${zahl(Math.round(n))} kcal`} /><Zaehl art="titel2" f={F.text2} wert={m.eiweiss} dauer={350} form={(n) => `~${Math.round(n)} g Eiweiß`} /></Reihe>}
      <Knopf testID="f-dazu" titel="Eintragen" art={m.name ? 'voll' : 'grau'} aus={!m.name} onPress={() => { onDazu(m); zu(); }} /></>}
      <Reihe><Knopf titel="Neues Foto" art="grau" onPress={() => void neu('kamera')} style={{ flex: 1 }} /><Knopf titel="Abbrechen" art="grau" onPress={zu} style={{ flex: 1 }} /></Reihe>
      <T art="fuss" f={F.text2} mitte>{beispiel ? 'Beispiel. Echte Erkennung gibt es nur in der iPhone-App.' : 'Testversion. Das Foto bleibt auf deinem iPhone.'}</T>
      <Knopf testID="f-bericht" titel="Testbericht an Claude" art="text" onPress={() => bericht(l.a)} />
    </>}</>;
}

/** Nährwerte vom Etikett. Fehlt nur noch, wie viel davon gegessen wurde. */
function Packung({ e, onDazu }: { e: Etikett; onDazu: (m: Pick<Mahlzeit, 'name' | 'kcal' | 'eiweiss'>) => void }) {
  const text = (n: number | null) => (n === null ? '' : String(n).replace('.', ',')), [name, setName] = useState(e.name), [k, setK] = useState(text(e.kcal)), [p, setP] = useState(text(e.ew)), [g, setG] = useState('');
  const kcal = lies(k), ew = p ? lies(p) : null, menge = lies(g), eh = e.fluessig ? 'ml' : 'g', kOk = kcal !== null && kcal >= 0 && kcal <= 900, eOk = ew !== null && ew >= 0 && ew <= 100, mOk = menge !== null && menge > 0 && menge <= 3000;
  const m = kOk && eOk && mOk ? etikettMahlzeit({ name, kcal, ew, fluessig: e.fluessig }, menge) : null, chips = [...(e.fluessig ? [200, 330, 500] : [15, 30, 50, 100]).filter((x) => x !== e.packung).map((x) => ({ x, t: `${x} ${eh}` })), ...(e.packung ? [{ x: e.packung, t: `Alles, ${e.packung} ${eh}` }] : [])];
  return <><Liste titel="Vom Etikett" fuss={e.unsicher ? 'Nicht alles war gut lesbar. Vergleich die Werte kurz mit der Packung.' : undefined}><Feld testID="p-name" titel="Was" platz="Produkt" wert={name} onWert={setName} /><Feld testID="p-kcal" titel={`Je 100 ${eh}`} zahl einheit="kcal" wert={k} onWert={setK} falsch={!kOk} /><Feld testID="p-ew" titel={`Eiweiß je 100 ${eh}`} komma einheit="g" platz="0" wert={p} onWert={setP} falsch={!!p && !eOk} /></Liste>
    <View style={{ gap: 10 }}><T art="titel3" style={{ paddingHorizontal: 4 }}>Wie viel davon?</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{chips.map((c) => { const an = menge === c.x; return <Tipp key={c.x} testID={`p-${c.x}`} accessibilityLabel={c.t} accessibilityState={{ selected: an }} onPress={() => setG(String(c.x))} style={{ height: 40, borderRadius: 20, paddingHorizontal: 15, justifyContent: 'center', backgroundColor: an ? F.text : F.karte }}><T art="unter" fett={an} f={an ? '#000' : F.text}>{c.t}</T></Tipp>; })}</View>
      <Liste><Feld testID="p-menge" titel="Genaue Menge" komma einheit={eh} platz="0" wert={g} onWert={setG} falsch={!!g && !mOk} /></Liste></View>
    {m && <Reihe style={{ justifyContent: 'center' }} luft={16}><Zaehl art="titel2" wert={m.kcal} dauer={350} form={(n) => `${zahl(Math.round(n))} kcal`} /><Zaehl art="titel2" f={F.text2} wert={m.eiweiss} dauer={350} form={(n) => `${Math.round(n)} g Eiweiß`} /></Reihe>}
    <Knopf testID="p-dazu" titel="Eintragen" art={m ? 'voll' : 'grau'} aus={!m} onPress={() => m && onDazu(m)} /></>;
}
