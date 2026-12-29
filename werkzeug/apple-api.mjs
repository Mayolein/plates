// Zugang zu App Store Connect: prüft die Form der Zugangsdaten und baut die Anmeldung. Gibt nie Zugangsdaten aus.
import { createPrivateKey, sign } from 'node:crypto';
import { readFileSync } from 'node:fs';
export const stopp = (x) => { console.log(`::error::${x}`); process.exit(1); };
export const { TEAM, KEY_ID, ISSUER, KEY_P8, APPLE_API = 'https://api.appstoreconnect.apple.com' } = process.env, expo = JSON.parse(readFileSync('app.json', 'utf8')).expo, kennung = expo.ios.bundleIdentifier;
let key; try { const m = /-----BEGIN PRIVATE KEY-----([\s\S]+?)-----END PRIVATE KEY-----/.exec(KEY_P8.replace(/\\n/g, '\n')); key = createPrivateKey({ key: Buffer.from((m ? m[1] : KEY_P8).replace(/\s/g, ''), 'base64'), format: 'der', type: 'pkcs8' }); } catch { stopp('ASC_KEY_P8 ist kein gültiger Schlüssel. Bitte den ganzen Inhalt der .p8-Datei eintragen.'); }
// Nur die Form prüfen, nie den Wert ausgeben
const form = [];
if (key.asymmetricKeyDetails?.namedCurve !== 'prime256v1') form.push('ASC_KEY_P8 ist ein Schlüssel anderer Art, nicht der aus App Store Connect.');
if (!/^[A-Z0-9]{10}$/.test(KEY_ID.trim())) form.push('ASC_KEY_ID müsste aus 10 Großbuchstaben und Ziffern bestehen.');
if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(ISSUER.trim())) form.push('ASC_ISSUER_ID müsste eine lange Kennung mit vier Bindestrichen sein.');
if (TEAM && !/^[A-Z0-9]{10}$/.test(TEAM.trim())) form.push('APPLE_TEAM_ID müsste aus 10 Großbuchstaben und Ziffern bestehen.');
if (TEAM && TEAM.trim() === KEY_ID.trim()) form.push('APPLE_TEAM_ID und ASC_KEY_ID sind gleich, eine davon ist falsch.');
if (form.length) { form.forEach((x) => console.log(`::error::${x}`)); process.exit(1); }
const b = (x) => Buffer.from(JSON.stringify(x)).toString('base64url'), t = Math.floor(Date.now() / 1000);
export const marke = (kid, wer) => { const k = `${b({ alg: 'ES256', kid, typ: 'JWT' })}.${b({ ...wer, iat: t - 10, exp: t + 600, aud: 'appstoreconnect-v1' })}`; return `${k}.${sign('sha256', Buffer.from(k), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`; };
export const jwt = marke(KEY_ID.trim(), { iss: ISSUER.trim() }), geht = async (m) => (await fetch(APPLE_API + '/v1/apps?limit=1', { headers: { authorization: `Bearer ${m}` } })).status !== 401;
export async function api(pfad, body, method = body ? 'POST' : 'GET') {
  let r, x = {};
  // Apple antwortet manchmal nicht: Lesen und Löschen bis zu viermal versuchen, Anlegen nur einmal, damit nichts doppelt entsteht
  for (let n = 1; ; n++) {
    try { r = await fetch(APPLE_API + pfad, { method, signal: AbortSignal.timeout(60_000), headers: { authorization: `Bearer ${jwt}`, 'content-type': 'application/json' }, body: body && JSON.stringify(body) }); x = await r.json().catch(() => ({})); }
    catch { r = undefined; }
    if ((r && r.status < 500 && r.status !== 429) || n === 4 || method === 'POST') break;
    await new Promise((f) => setTimeout(f, n * 5000));
  }
  if (!r) throw new Error('Apple hat nicht rechtzeitig geantwortet.');
  if (!r.ok) throw new Error(`Apple meldet ${r.status}: ${(x.errors ?? []).map((e) => `${e.title} (${e.code})`).join('; ')}`);
  return x;
}
