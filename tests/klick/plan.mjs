import { app } from './lib.mjs'; import assert from 'node:assert/strict';
const a = await app('voll'), { p } = a, t = (i) => p.getByTestId(i).last(), l = (s) => p.getByLabel(s, { exact: true }).last(), w = (n = 350) => p.waitForTimeout(n); p.setDefaultTimeout(5000);
try {
  await a.geh('/anpassen/1'); await t('weg-0').click(); await l('Ein Satz mehr').click(); const g = await t('griff-0').boundingBox(); await p.mouse.move(g.x + 25, g.y + 34); await p.mouse.down(); await p.mouse.move(g.x + 25, g.y + 34 + 70, { steps: 8 }); await p.mouse.up(); await w(); await t('dazu').click(); await w(600); await t('suche').fill('plank'); await w(); await a.foto('q1'); await p.getByTestId('u-plank').last().click(); await w(); await a.foto('q2'); await t('sichern').click(); await w();
  let d = await a.daten(); assert.deepEqual(d.heute.zeilen.map((z) => z.uebung + z.saetze), ['seated-leg-curl3', 'barbell-romanian-deadlift3', 'standing-calf-raise-machine3', 'kneeling-cable-crunch4', 'plank3']); assert.deepEqual(d.plaene, {});
  await a.geh('/anpassen/1'); await l('Immer').click(); await t('weg-0').click(); await t('sichern').click(); await w(); d = await a.daten(); assert.equal(d.heute, null); assert.equal(d.plaene['3:1'].length, 4);
  await a.geh('/'); await t('gymwahl').click(); await w(); await t('gym-hotel').click(); await w(); assert.equal((await a.daten()).gym, 'hotel'); await a.foto('q3'); await a.geh('/einheit/1'); await a.foto('q4');
  await a.geh('/gym/neu'); await t('gym-name').fill('Park'); await p.getByText('Nur Körpergewicht').last().click(); await a.foto('q5'); await t('gym-sichern').click(); await w(); await a.geh('/einheit/0'); await a.foto('q6'); d = await a.daten(); assert.equal(d.gyms.length, 3); assert.equal(d.gym, d.gyms[2].id);
  await a.geh('/essen'); await t('e-name').fill('Quark'); await t('e-kcal').fill('250'); await t('e-eiweiss').fill('30'); await t('e-dazu').click(); await w(); d = await a.daten(); assert.equal(d.essen.at(-1).name, 'Quark');
  await a.geh('/gewicht'); await t('g-kg').fill('81,4'); await t('g-sichern').click(); await w(); d = await a.daten(); assert.equal(d.wiegen.at(-1).kg, 81.4);
  await a.geh('/koerper'); const f = await p.getByLabel(/Körper von vorne/).last().boundingBox(); await p.mouse.click(f.x + f.width * 0.42, f.y + f.height * 0.25); await w(600); await a.foto('q7'); assert.ok(p.url().includes('m=brust'), p.url());
  await a.geh('/statistik/kraft'); const c = await p.getByLabel(/Verlauf von/).last().boundingBox(); await p.mouse.click(c.x + 100, c.y + 80); await w(); await a.foto('q8');
  await a.geh('/uebungen'); await a.foto('q9'); await l('Waden').click(); await w(); const n = await p.locator('[data-testid^="u-"]').count(); assert.equal(n, 5);
  for (const [s, id] of [['Kreuzheben', 'barbell-deadlift'], ['KLIMMZUG', 'pull-up'], ['ruecken maschine', 'lever-seated-row'], ['bench press', 'barbell-bench-press']]) { await a.geh('/uebungen'); await t('suche').fill(s); await w(); assert.ok(await p.getByTestId('u-' + id).count(), s); }
  await a.geh('/fertig/t45'); await p.getByText('Training löschen').last().click(); await w(); await p.getByTestId('ja').click(); await w(); assert.equal((await a.daten()).trainings.some((x) => x.id === 't45'), false);
  console.log('Plan ok');
} catch (e) { console.log('ABBRUCH', e.message.slice(0, 600), e.stack.match(/plan.mjs:\d+:\d+/)?.[0]); await a.foto('y'); }
console.log([...new Set(a.fehler)].join('\n') || 'keine Fehler'); await a.zu();
