// Sport eintragen, ändern, löschen; Kalorien in Körper, Verlauf und Training
import { app } from './lib.mjs'; import assert from 'node:assert/strict';
const a = await app('voll', process.argv[2] === 'schmal' ? { w: 320, h: 568 } : {}), { p } = a, t = (i) => p.getByTestId(i).last(), w = (n = 400) => p.waitForTimeout(n), F = process.argv[2] === 'schmal' ? 'ts' : 't'; p.setDefaultTimeout(5000);
try {
  const n0 = (await a.daten()).laeufe.length, eigene = async () => (await a.daten()).laeufe.filter((l) => l.id.startsWith('eigen-'));
  await t('sport-dazu').scrollIntoViewIfNeeded(); await a.foto(F + '1'); await t('sport-dazu').click(); await w(); await a.foto(F + '2');
  assert.ok(await t('s-sichern').isDisabled()); await t('s-Tennis').click(); await t('s-min').fill('90'); await w(); assert.equal(await p.getByTestId('s-km').count(), 0); await p.getByLabel('Hart', { exact: true }).last().click(); await w(); await a.foto(F + '3'); await t('s-sichern').click(); await w();
  let e = await eigene(); assert.equal(e.length, 1); assert.deepEqual([e[0].art, e[0].minuten, e[0].hart, e[0].km], ['Tennis', 90, 1, 0]); await a.foto(F + '4');
  await a.geh('/sport'); await t('s-alle').click(); await w(); await a.foto(F + '5'); await t('s-Squash').click(); await t('s-min').fill('45'); await t('s-frueher').click(); await t('s-alle').click(); await w(); assert.ok(await t('s-Squash').isVisible()); await t('s-sichern').click(); await w();
  await a.geh('/sport'); await t('s-Laufen').click(); await t('s-min').fill('52'); await t('s-km').fill('10,4'); await t('s-sichern').click(); await w();
  await a.geh('/sport'); await t('s-alle').click(); await t('s-Anderer Sport').click(); await t('s-min').fill('60'); assert.ok(await t('s-sichern').isDisabled()); await t('s-name').fill('Surfen'); await t('s-sichern').click(); await w();
  e = await eigene(); assert.deepEqual(e.map((l) => l.art).sort(), ['Laufen', 'Squash', 'Surfen', 'Tennis']); assert.equal(e.find((l) => l.art === 'Laufen').km, 10.4);
  await a.geh('/koerper'); await a.foto(F + '6', true); await t('sport-dazu').scrollIntoViewIfNeeded(); await a.foto(F + '7'); await p.getByText('Squash', { exact: true }).last().click(); await w(); assert.equal(await t('s-min').inputValue(), '45'); await a.foto(F + '8'); await t('s-min').fill('50'); await t('s-sichern').click(); await w(); assert.equal((await eigene()).find((l) => l.art === 'Squash').minuten, 50);
  await a.geh('/verlauf'); await a.foto(F + '9'); await p.getByText('Surfen', { exact: true }).last().click(); await w(); await t('s-weg').click(); await w(); assert.equal((await eigene()).length, 3); assert.equal((await a.daten()).laeufe.length, n0 + 3);
  await a.geh('/fertig/t45'); await a.foto(F + '10', true); await a.geh('/info/verbrannt'); await a.foto(F + '11'); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  console.log('Sport ok');
} catch (e) { console.log('ABBRUCH', e.message.slice(0, 600), e.stack.match(/sport.mjs:\d+:\d+/)?.[0]); await a.foto('y'); process.exitCode = 1; }
console.log([...new Set(a.fehler)].join('\n') || 'keine Fehler'); await a.zu();
