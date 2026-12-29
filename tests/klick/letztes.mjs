// Im Training steht bei jedem Satz, was beim letzten Mal war
import { app } from './lib.mjs'; import assert from 'node:assert/strict';
const schmal = process.argv[2] === 'schmal', a = await app('voll', schmal ? { w: 320, h: 568 } : {}), { p } = a, t = (i) => p.getByTestId(i).last(), w = (n = 400) => p.waitForTimeout(n), F = schmal ? 'zs' : 'z'; p.setDefaultTimeout(5000);
const text = (x) => (x.kg ? `${String(x.kg).replace('.', ',')} × ${x.wdh}` : null);
try {
  await t('start-training').click(); await w(900);
  let geprueft = 0;
  const pruef = async () => { const d = await a.daten(), z = d.aktiv.zeilen[d.aktiv.jetzt], e = d.trainings.flatMap((x) => x.eintraege).filter((x) => x.uebung === z.uebung && !x.fremd).at(-1); if (!e) { assert.equal(await p.getByTestId('letztes').count(), 0); return; } for (let k = 0; k < z.soll; k++) { const x = e.saetze[k], soll = x ? text(x) : '–', ist = await t(`letztes-${k}`).innerText(); if (soll) { assert.equal(ist, soll); geprueft++; } } };
  await pruef(); await a.foto(F + '1');
  await t('satz-1').click(); await w(500); assert.match(await t('satz-letztes').innerText(), /^Letztes Mal: /); await a.foto(F + '2'); await p.getByLabel('Schließen', { exact: true }).last().click(); await w();
  await t('satz-fertig').click(); await w(500); await pruef(); await a.foto(F + '3'); await t('pause-weg').click(); await w();
  // ein Satz mehr als letztes Mal hat keinen Vergleich
  const z = (await a.daten()).aktiv.zeilen[0]; await p.getByLabel('Satz dazu', { exact: true }).last().click(); await w(); await t(`letztes-${z.soll}`).scrollIntoViewIfNeeded(); await pruef(); await a.foto(F + '4');
  // beim dritten Satz rückt die Leiste nach
  for (let k = 0; k < 2; k++) { await t('satz-fertig').click(); await w(300); await t('pause-weg').click(); await w(500); }
  const r = await t('satz-3').boundingBox(); assert.ok(r.x >= 0 && r.x + r.width <= p.viewportSize().width, 'Satz 4 sichtbar'); await a.foto(F + '5');
  assert.ok(geprueft >= 6); assert.deepEqual(a.fehler, []); console.log('ok letztes', geprueft);
} catch (e) { await a.foto('zfehler'); console.error(e, a.fehler); process.exitCode = 1; } finally { await a.zu?.(); }
