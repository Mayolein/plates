// Macht aus "expo export -p web" eine Vorschau, die in jedem Unterordner läuft: node werkzeug/vorschau.mjs <export> <ziel> <beispiel.json>
import fs from 'node:fs'; import path from 'node:path';
const [, , von, nach, bsp] = process.argv, glatt = (s) => s.replace(/[[\]]/g, '_').replace(/\.[0-9a-f]{32}(?=\.\w+$)/, ''), liste = [];
fs.mkdirSync(nach, { recursive: true });
const lauf = (d) => { for (const f of fs.readdirSync(path.join(von, d), { withFileTypes: true })) { const q = path.join(d, f.name); if (f.isDirectory()) lauf(q); else liste.push(q); } }; lauf('');
const ziel = (q) => glatt(q.replace('assets/assets/', 'm/').replace(/^assets\/node_modules\/.*\//, 'n/').replace('_expo/static/js/web/', 'js/').replace('_expo/static/css/', 'css/').replace(/^assets\/__node_modules\/.*\//, 'n/'));
const karte = new Map(liste.map((q) => ['/' + q, ziel(q)])); if (new Set(karte.values()).size !== karte.size) throw new Error('Doppelte Namen');
// Wenige Dateien: Bilder in einer, Filme in Paketen, die erst beim Ansehen laden
const b64 = (q) => fs.readFileSync(path.join(von, q)).toString('base64'), mp4 = liste.filter((q) => q.endsWith('.mp4')).sort(), bild = liste.filter((q) => /\.(webp|png)$/.test(q)), JE = 12;
const filme = new Map(mp4.map((q, i) => ['/' + q, `film:${Math.floor(i / JE)}:${path.basename(ziel(q), '.mp4')}`])), bilder = new Set(bild.map((q) => '/' + q));
fs.writeFileSync(path.join(nach, 'bilder.js'), 'self.__BILD=' + JSON.stringify(Object.fromEntries(bild.map((q) => [ziel(q), `data:image/${q.endsWith('png') ? 'png' : 'webp'};base64,${b64(q)}`]))));
fs.mkdirSync(path.join(nach, 'filme'), { recursive: true });
for (let i = 0; i * JE < mp4.length; i++) fs.writeFileSync(path.join(nach, `filme/p${i}.js`), `self.__FILM(${i},${JSON.stringify(Object.fromEntries(mp4.slice(i * JE, (i + 1) * JE).map((q) => [path.basename(ziel(q), '.mp4'), b64(q)])))})`);
fs.writeFileSync(path.join(nach, 'filme.js'), `// "film:Paket:Name" beim Setzen von video.src auflösen
{const w={},p={};self.__FILM=(i,d)=>w[i](d);const lade=i=>p[i]??=new Promise((ok,nein)=>{w[i]=ok;const s=document.createElement('script');s.src=self.__B+'filme/p'+i+'.js';s.onerror=()=>{delete p[i];nein()};document.body.append(s)});
const d=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'src'),will=new WeakMap();
const setz=function(u){will.set(this,u);const m=/^film:(\\d+):(.+)$/.exec(u??'');if(!m)return d.set.call(this,u);lade(m[1]).then(x=>{if(will.get(this)!==u)return;const b=Uint8Array.from(atob(x[m[2]]),c=>c.charCodeAt(0));d.set.call(this,URL.createObjectURL(new Blob([b],{type:'video/mp4'})));this.play().catch(()=>{})}).catch(()=>{})};
Object.defineProperty(HTMLMediaElement.prototype,'src',{...d,set:setz});const a=Element.prototype.setAttribute;HTMLMediaElement.prototype.setAttribute=function(n,v){n==='src'?setz.call(this,v):a.call(this,n,v)}}`);
for (const q of liste) {
  if (q === 'metadata.json' || q === 'index.html') continue; const z = path.join(nach, ziel(q)); fs.mkdirSync(path.dirname(z), { recursive: true });
  if (q.endsWith('.mp4') || /\.(webp|png)$/.test(q)) continue;
  if (!q.endsWith('.js')) { fs.copyFileSync(path.join(von, q), z); continue; }
  fs.writeFileSync(z, fs.readFileSync(path.join(von, q), 'utf8').replace(/"(\/(?:assets|_expo)\/[^"?]+)(\?[^"]*)?"/g, (g, p) => (p.includes('MaterialSymbols_400Regular') ? 'self.__SCHRIFT' : filme.has(p) ? JSON.stringify(filme.get(p)) : bilder.has(p) ? `self.__BILD[${JSON.stringify(ziel(p.slice(1)))}]` : karte.has(p) ? `(self.__B+${JSON.stringify(karte.get(p))})` : g)));
}
const s = JSON.parse(fs.readFileSync(bsp)), tag = new Date(); tag.setHours(0, 0, 0, 0);
fs.writeFileSync(path.join(nach, 'beispiel.js'), `// Erfundener Verlauf für die Vorschau, Datum wandert mit
self.__BEISPIEL=()=>{const s=${JSON.stringify(s)},h=new Date();h.setHours(0,0,0,0);const n=Math.round((h-${tag.getTime()})/864e5),t=x=>{const d=new Date(x);d.setDate(d.getDate()+n);return d.getTime()},k=x=>{const d=new Date(t(new Date(x+'T12:00').getTime()));return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
for(const x of s.trainings){x.beginn=t(x.beginn);x.ende=t(x.ende);for(const e of x.eintraege)for(const y of e.saetze)y.zeit=t(y.zeit)}for(const x of s.laeufe)x.beginn=t(x.beginn);for(const x of s.essen)x.zeit=t(x.zeit);for(const x of s.wiegen)x.tag=k(x.tag);return s};`);
let h = fs.readFileSync(path.join(von, 'index.html'), 'utf8').replace(/(href|src)="(\/[^"]+)"/g, (g, a, p) => (karte.has(p) ? `${a}="${karte.get(p)}"` : g));
h = h.replace(/<title>.*?<\/title>/, '').replace('<head>', `<head><title>Scheibe</title><meta name="claude:search" content="Vorschau einer Trainings-App für das iPhone auf Deutsch. Plan ansehen, Training mit animierten Übungen durchgehen, Gewichte und Wiederholungen speichern, Level und Kraftverlauf ansehen. Dunkel, mit Hantelscheiben als Grafik."><script>self.__B=location.href.split(/[?#]/)[0].replace(/[^/]*$/,'');</script>`);
// Adresse erst auf "/" setzen (der Router liest sie), dann alles mit voller Adresse nachladen
const ttf = liste.find((q) => q.includes('MaterialSymbols_400Regular')); fs.writeFileSync(path.join(nach, 'schrift.js'), `self.__SCHRIFT='data:font/ttf;base64,${fs.readFileSync(path.join(von, ttf)).toString('base64')}'`); fs.rmSync(path.join(nach, ziel(ttf)));
const js = []; h = h.replace(/<script src="([^"]+)" defer><\/script>/g, (_, u) => (js.push(u), '')).replace(/<link rel="preload"[^>]*>/g, '').replace(/ href="favicon.ico"/, ' href="favicon.ico"');
h = h.replace('</body>', `<script>try{history.replaceState(null,'','/')}catch(e){console.warn('Adresse',e)}for(const u of ${JSON.stringify(['beispiel.js', 'schrift.js', 'bilder.js', 'filme.js', ...js])}){const s=document.createElement('script');s.src=self.__B+u;s.async=false;document.body.append(s)}</script></body>`);
h = h.replace('</head>', '<style>body{background:#000}#root{max-width:460px;margin:0 auto;width:100%}</style></head>'); fs.writeFileSync(path.join(nach, 'index.html'), h); console.log(karte.size, 'Dateien');
