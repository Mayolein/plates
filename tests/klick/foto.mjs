// Essen per Foto mit nachgestellter KI: bestätigen, Portion, tauschen, hinzufügen, Fehler
import { app } from './lib.mjs'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const eng = process.argv[2] === 'schmal', a = await app('voll', eng ? { w: 320, h: 568 } : {}), { p } = a, t = (i) => p.getByTestId(i).last(), w = (n = 400) => p.waitForTimeout(n), F = eng ? 'es' : 'e'; p.setDefaultTimeout(5000);
const bild = fs.readFileSync('assets/icon.png'), waehle = async (k = 'f-kamera') => { const [d] = await Promise.all([p.waitForEvent('filechooser'), t(k).click()]); await d.setFiles({ name: 'teller.png', mimeType: 'image/png', buffer: bild }); }, ki = (x) => p.evaluate((y) => { globalThis.__ESSEN_KI = y; }, x);
try {
  const n0 = (await a.daten()).essen.length; await a.geh('/essen'); await a.foto(F + '1'); await waehle(); await w(); await a.foto(F + '2'); assert.equal(await p.getByTestId('e-name').count(), 0);
  await t('f-dazu').waitFor(); await w(700); await a.foto(F + '3'); await p.getByLabel('Portion Reis').getByLabel('Groß').click(); await w(); assert.ok(await p.getByText('270 g · 351 kcal · 7 g Eiweiß').isVisible());
  await t('f-t-0').click(); await t('f-suche').fill('lachs'); await w(); await a.foto(F + '4'); await t('f-l-Lachs').click(); await w(); await t('f-neu').click(); await t('f-suche').fill('hollandaise'); await t('f-l-Helle Soße').click(); await w();
  await p.getByLabel('Brokkoli entfernen').click(); await w(700); await t('f-dazu').scrollIntoViewIfNeeded(); await a.foto(F + '5'); await t('f-dazu').click(); await w();
  let e = (await a.daten()).essen; assert.equal(e.length, n0 + 1); assert.deepEqual([e.at(-1).name, e.at(-1).kcal, e.at(-1).eiweiss], ['Lachs, Reis, Helle Soße', 760, 40]); assert.ok(await t('e-name').isVisible());
  await ki({ ios: '27.2.0', modell: 'bereit', bilder: true, json: '{"teile":[{"gesehen":"Zorbel","lebensmittel":"Etwas anderes"}]}' }); await waehle('f-fotos'); await t('f-dazu').waitFor(); await w(700); assert.ok(await t('f-dazu').isDisabled()); await a.foto(F + '6'); await p.getByLabel('Abbrechen').last().click(); await w();
  await ki({ modell: 'bereit', json: '{"teile":[]}' }); await waehle(); await p.getByText(/Kein Essen erkannt/).waitFor(); await p.getByLabel('Abbrechen').last().click(); await w();
  await ki({ ios: '27.2.0', region: 'DE', modell: 'bereit', bilder: false, fehler: 'keine-bilder', details: 'FoundationModels.LanguageModelError · FoundationModels.LanguageModelError -1\nLanger Text' }); await waehle(); await t('f-fehler').waitFor(); await w(); await a.foto(F + '7');
  const [d] = await Promise.all([p.waitForEvent('download'), t('f-bericht').click()]), txt = fs.readFileSync(await d.path(), 'utf8'); assert.ok(txt.includes('Fehler: keine-bilder') && txt.includes('Langer Text') && txt.includes('27.2.0')); await t('f-hand').click(); await w(); assert.ok(await t('e-name').isVisible()); assert.equal((await a.daten()).essen.length, n0 + 1);
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)); console.log('Foto ok');
} catch (e) { console.log('ABBRUCH', e.message.slice(0, 600), e.stack.match(/foto.mjs:\d+:\d+/)?.[0]); await a.foto('y'); process.exitCode = 1; }
console.log([...new Set(a.fehler)].join('\n') || 'keine Fehler'); await a.zu();
