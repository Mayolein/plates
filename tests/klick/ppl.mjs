import { app } from './lib.mjs'; import assert from 'node:assert/strict';
const a = await app('voll'), { p } = a, t = (i) => p.getByTestId(i).last(), l = (s) => p.getByLabel(s, { exact: true }).last(), w = (n = 400) => p.waitForTimeout(n); p.setDefaultTimeout(5000);
const sicht = (s) => p.getByText(s, { exact: true }).last().waitFor();
try {
  await a.geh('/plan'); await l('2').click(); await l('Push, Pull, Beine').click(); await w(); await a.foto('p1');
  let d = await a.daten(); assert.equal(d.profil.tage, 2); assert.equal(d.profil.split, 'ppl'); for (const s of ['Push', 'Pull', 'Beine']) await sicht(s);
  await l('So ist der Plan gebaut').click(); await w(700); await a.foto('p2'); await a.geh('/einheit/2'); await sicht('Beine'); await a.foto('p3');
  await a.geh('/anpassen/2'); await t('weg-0').click(); await t('sichern').click(); await w(); d = await a.daten(); assert.equal(d.plaene['ppl:2'].length, 5);
  await a.geh('/'); await sicht('Push'); await a.foto('p4');
  await p.evaluate(() => { const x = JSON.parse(localStorage.getItem('scheibe')), v = x.trainings.at(-1); x.trainings.push({ ...v, id: 'neu', name: 'Push', einheit: 0, beginn: Date.now() - 4e6, ende: Date.now() - 1e6 }); localStorage.setItem('scheibe', JSON.stringify(x)); });
  await a.geh('/plan'); await p.getByTestId('einheit-1').waitFor(); assert.match(await p.locator('[data-testid^="einheit-"]').first().getAttribute('aria-label'), /Pull/);
  await l('Ganzkörper').click(); await w(); d = await a.daten(); assert.equal(d.profil.split, undefined); assert.equal(await p.locator('[data-testid^="einheit-"]').count(), 2); await a.foto('p5');
  await p.evaluate(() => localStorage.setItem('scheibe', JSON.stringify({ version: 1 }))); await a.geh('/'); await t('weiter').click(); await t('jahr').fill('1995'); await t('groesse').fill('182'); await t('gewicht').fill('80'); await t('weiter').click(); await w(); await l('Push, Pull, Beine').click(); await w(); await a.foto('p6'); await t('weiter').click(); await t('weiter').click(); await w(700); assert.equal((await a.daten()).profil.split, 'ppl'); await sicht('Push');
  console.log('PPL ok');
} catch (e) { console.log('ABBRUCH', e.message.slice(0, 500), e.stack.match(/ppl.mjs:\d+:\d+/)?.[0]); await a.foto('y'); }
console.log([...new Set(a.fehler)].join('\n') || 'keine Fehler'); await a.zu();
