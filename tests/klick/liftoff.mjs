// LIFTOFF=/pfad/zur/datei.csv node tests/klick/liftoff.mjs
import { app } from './lib.mjs'; import assert from 'node:assert/strict';
const a = await app(null), { p } = a, t = (i) => p.getByTestId(i).last(), l = (s) => p.getByLabel(s, { exact: true }).last(), w = (n = 400) => p.waitForTimeout(n); p.setDefaultTimeout(5000);
const datei = async (f) => { const [c] = await Promise.all([p.waitForEvent('filechooser'), t('datei').click()]); await c.setFiles(f); await w(600); };
try {
  await t('weiter').click(); await t('jahr').fill('1995'); await t('groesse').fill('182'); await t('gewicht').fill('80'); await t('weiter').click(); await w(); await l('2 Tage pro Woche, Zweimal Ganzkörper').click(); await l('Push, Pull, Beine').click(); await t('weiter').click(); await t('weiter').click(); await w(700);
  await a.geh('/einstellungen'); await t('liftoff').click(); await w(600); await a.foto('l1');
  await datei({ name: 'x.csv', mimeType: 'text/csv', buffer: Buffer.from('a,b\n1,2') }); await a.foto('l2'); await p.getByText('Das ist kein Export aus Liftoff').last().waitFor(); await p.getByText('OK', { exact: true }).last().click().catch(() => p.keyboard.press('Escape')); await w();
  await datei(process.env.LIFTOFF); await a.foto('l3', true); await t('lo-Machine Lateral Raise').scrollIntoViewIfNeeded(); await w(200); await a.foto('l4');
  await t('lo-Machine Lateral Raise').click(); await w(600); await t('suche').fill('seitheben'); await w(); await p.getByTestId('u-dumbbell-lateral-raise').last().click(); await w(600); await t('lo-alle').click(); await w(); await a.foto('l5');
  await t('lo-los').click(); await w(700); await a.foto('l6'); let d = await a.daten(); const n = d.trainings.length, k = d.laeufe.length; console.log(n, 'Trainings', k, 'Ausdauer'); assert.ok(n && k); assert.ok(d.trainings.some((x) => x.eintraege.some((e) => e.uebung === 'dumbbell-lateral-raise' && e.saetze[0].kg === 10)));
  await p.getByText('OK', { exact: true }).last().click().catch(() => p.keyboard.press('Escape')); await w(); await datei(process.env.LIFTOFF); assert.equal(await t('lo-los').getAttribute('aria-disabled'), 'true'); await a.foto('l7');
  for (const [u, f] of [['/', 'm1'], ['/fortschritt', 'm2'], ['/verlauf', 'm3'], ['/koerper', 'm4'], ['/statistik/kraft', 'm5'], ['/level', 'm6']]) { await a.geh(u); await a.foto(f); }
  await a.geh('/fertig/' + d.trainings[Math.floor(n / 2)].id); await a.foto('m7', true); await a.geh('/liftoff'); await t('lo-weg').click(); await w(); await p.getByTestId('ja').click(); await w(); d = await a.daten(); assert.equal(d.trainings.length + d.laeufe.length, 0); assert.ok(d.profil);
  console.log('Liftoff ok');
} catch (e) { console.log('ABBRUCH', e.message.slice(0, 500), e.stack.match(/liftoff.mjs:\d+:\d+/)?.[0]); await a.foto('y'); }
console.log([...new Set(a.fehler)].join('\n') || 'keine Fehler'); await a.zu();
