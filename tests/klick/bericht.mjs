// "An Claude schicken" erzeugt die Textdatei
import { app } from './lib.mjs'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const a = await app('voll'), { p } = a; p.setDefaultTimeout(5000);
try {
  await a.geh('/einstellungen'); const k = p.getByTestId('an-claude').last(); await k.scrollIntoViewIfNeeded(); await a.foto('b0'); const [d] = await Promise.all([p.waitForEvent('download'), k.click()]);
  assert.match(d.suggestedFilename(), /^plates-training-\d{4}-\d\d-\d\d\.txt$/); const x = fs.readFileSync(await d.path(), 'utf8'); fs.writeFileSync('/tmp/bericht.txt', x);
  for (const s of ['## Person', '## Plan', '## Trainings der letzten 12 Wochen', '## Sport', '## Bester Satz pro Monat', '## Körpergewicht']) assert.ok(x.includes(s), s); assert.doesNotMatch(x, /NaN|undefined/); assert.deepEqual(a.fehler, []); console.log('Bericht ok', x.length);
} catch (e) { console.log('ABBRUCH', e.message); process.exitCode = 1; } await a.zu();
