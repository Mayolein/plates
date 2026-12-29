// Abschluss nach dem Training: baut sich auf, lässt sich überspringen, Endstand stimmt. "ruhig" prüft "Bewegung reduzieren".
import { app } from './lib.mjs'; import assert from 'node:assert/strict';
const art = process.argv[2] ?? '', schmal = art === 'schmal', a = await app('voll', schmal ? { w: 320, h: 568 } : {}), { p } = a, t = (i) => p.getByTestId(i).last(), w = (n) => p.waitForTimeout(n), F = 'x' + (art[0] ?? ''); p.setDefaultTimeout(6000);
if (art === 'ruhig') await p.emulateMedia({ reducedMotion: 'reduce' });
const zahl = async () => Number((await t('kilos').innerText()).replace(/\D/g, ''));
try {
  // letztes Training als gerade beendet öffnen, einmal mit und einmal ohne Aufstieg
  const d = await a.daten(), soll = {}; let nr = 0;
  for (const x of [d.trainings.at(-1), d.trainings.at(-2)]) {
    await a.geh('/'); const vor = Date.now(); await p.goto(`${a.url}/fertig/${x.id}?neu=1`); await t('kilos').waitFor(); const f = [];
    for (let k = 0; k < (art ? 3 : 32); k++) { f.push(await zahl()); await p.screenshot({ path: `/tmp/foto/${F}${nr}-${String(k).padStart(2, '0')}.png`, scale: 'css' }); await w(art ? 60 : 170); }
    await w(art === 'ruhig' ? 0 : 5500); const ende = await zahl(); soll[x.id] = ende; assert.ok(ende > 1000); await a.foto(`${F}${nr}-ende`);
    if (art === 'ruhig') assert.equal(f[0], ende); else { assert.ok(f[0] < ende, 'zählt hoch'); assert.deepEqual([...f].sort((x, y) => x - y), f); }
    nr++;
  }
  if (!art) { // Tippen überspringt
    const x = d.trainings.at(-1); await a.geh('/'); await p.goto(`${a.url}/fertig/${x.id}?neu=1`); await t('kilos').waitFor(); await w(700); await p.touchscreen.tap(200, 300); await w(1500); assert.equal(await zahl(), soll[x.id]);
    await p.mouse.move(200, 500); await p.mouse.wheel(0, 700); await w(1500); await a.foto(F + 'unten'); await t('zurueck').click(); await w(500); assert.ok(await t('start-training').isVisible());
  }
  assert.deepEqual(a.fehler.filter((f) => !/Reduced motion/.test(f)), []); console.log('Abschluss ok', art, Object.values(soll));
} catch (e) { console.log('ABBRUCH', e.message.slice(0, 500), a.fehler.slice(0, 4)); await a.foto('xfehler'); process.exitCode = 1; } await a.zu();
