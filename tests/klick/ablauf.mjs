// Ein ganzes Training wie auf dem iPhone: neu anmelden, trainieren, pausieren, auslassen, tauschen, beenden
import { app } from './lib.mjs'; import assert from 'node:assert/strict';
const a = await app(null), { p } = a, t = (i) => p.getByTestId(i).last(), tx = (s, e = true) => p.getByText(s, { exact: e }).last(), l = (s) => p.getByLabel(s, { exact: true }).last(), w = (n = 250) => p.waitForTimeout(n);
p.setDefaultTimeout(5000);
try {
  await t('weiter').click(); assert.equal(await t('weiter').getAttribute('aria-disabled'), 'true'); await t('jahr').fill('1995'); await t('groesse').fill('183'); await t('gewicht').fill('80,5'); await l('Männlich').click(); await a.foto('o1'); await t('weiter').click(); await a.foto('o2'); await t('weiter').click(); await a.foto('o3'); await t('weiter').click(); await w(500);
  assert.equal((await a.daten()).profil.gewicht, 80.5); await a.foto('t0'); await t('start-training').click(); await w(900); await a.foto('t1');
  let d = (await a.daten()).aktiv; assert.equal(d.zeilen.length, 5); const kg = d.zeilen[0].kg;
  await t('kg-plus').click(); await t('wdh-minus').click(); await w(); d = (await a.daten()).aktiv; assert.equal(d.zeilen[0].kg, kg + 2.5);
  await t('kg').click(); await t('kg').fill('61,3'); await t('kg').blur(); await w(); d = (await a.daten()).aktiv; assert.equal(d.zeilen[0].kg, 62.5);
  await t('rir-4').click(); await t('satz-fertig').click(); await w(400); await a.foto('t2'); d = (await a.daten()).aktiv; assert.equal(d.zeilen[0].fertig.length, 1); assert.equal(d.zeilen[0].kg, 67.5); assert.ok(d.pause);
  await l('15 Sekunden mehr').click(); await w(); assert.equal((await a.daten()).aktiv.pause.dauer, d.pause.dauer + 15); await t('pause-weg').click(); await w(); assert.equal((await a.daten()).aktiv.pause, null);
  await t('satz-0').click(); await w(500); await a.foto('t3'); await l('Weniger Gewicht').click(); await w(); assert.equal((await a.daten()).aktiv.zeilen[0].fertig[0].kg, 60); await l('Schließen').click(); await w(400);
  await t('satz-3').click(); await w(400); await a.foto('t4'); await t('satz-weg').click(); await w(400); assert.equal((await a.daten()).aktiv.zeilen[0].soll, 3);
  await t('tauschen').click(); await w(500); await a.foto('t5'); await t('t-machine-chest-press').click(); await w(500); d = (await a.daten()).aktiv; assert.equal(d.zeilen[1].uebung, 'machine-chest-press'); assert.equal(d.zeilen[0].soll, 1); assert.equal(d.zeilen.length, 6);
  await t('ablauf').click(); await w(500); await a.foto('t6');
  const g = await t('griff-1').boundingBox(); await p.mouse.move(g.x + 25, g.y + 30); await p.mouse.down(); await p.mouse.move(g.x + 25, g.y + 60, { steps: 4 }); await p.mouse.move(g.x + 25, g.y + 30 + 62 * 2, { steps: 8 }); await a.foto('t7'); await p.mouse.up(); await w(500);
  d = (await a.daten()).aktiv; assert.equal(d.zeilen[3].uebung, 'machine-chest-press'); assert.equal(d.zeilen[d.jetzt].uebung, 'machine-chest-press');
  await t('anhaengen').click(); await w(500); await t('suche').fill('waden'); await w(300); await a.foto('t8'); await t('u-standing-calf-raise-machine').click(); await w(500); assert.equal((await a.daten()).aktiv.zeilen.length, 7); await l('Schließen').click(); await w(400);
  await p.reload(); await w(1200); assert.ok((await a.daten()).aktiv, 'nach Neustart weg');
  await a.geh('/'); await a.foto('t9'); await t('weiter-training').click(); await w(600);
  for (let i = 0; i < 40 && await t('satz-fertig').isVisible().catch(() => false); i++) { await t('satz-fertig').click(); await w(80); if (await t('pause-weg').isVisible().catch(() => false)) await t('pause-weg').click(); await w(80); }
  await a.foto('ta'); await t('beenden').click(); await w(900); await a.foto('tb'); d = await a.daten(); assert.equal(d.aktiv, null); assert.equal(d.trainings.length, 1); assert.equal(d.trainings[0].eintraege.length, 7);
  await t('zurueck').click(); await w(600); await a.foto('tc'); console.log('Ablauf ok');
} catch (e) { console.log('ABBRUCH', e.message.slice(0, 600), e.stack.match(/ablauf.mjs:\d+:\d+/)?.[0]); await a.foto('x'); }
console.log([...new Set(a.fehler)].join('\n') || 'keine Fehler'); await a.zu();
