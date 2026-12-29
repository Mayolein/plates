// Prüft die Zugangsdaten bei Apple, registriert die Kennung und schaut, ob die App in App Store Connect angelegt ist.
// Braucht KEY_ID, ISSUER, KEY_P8. Mit "app" als Argument ist ein fehlender App-Eintrag ein Fehler. Gibt nie Zugangsdaten aus.
import { createPrivateKey, sign } from 'node:crypto';
import { readFileSync } from 'node:fs';
const stopp = (x) => { console.log(`::error::${x}`); process.exit(1); };
const { TEAM, KEY_ID, ISSUER, KEY_P8, APPLE_API = 'https://api.appstoreconnect.apple.com' } = process.env, expo = JSON.parse(readFileSync('app.json', 'utf8')).expo, kennung = expo.ios.bundleIdentifier;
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
const marke = (kid, wer) => { const k = `${b({ alg: 'ES256', kid, typ: 'JWT' })}.${b({ ...wer, iat: t - 10, exp: t + 600, aud: 'appstoreconnect-v1' })}`; return `${k}.${sign('sha256', Buffer.from(k), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`; };
const jwt = marke(KEY_ID.trim(), { iss: ISSUER.trim() }), geht = async (m) => (await fetch(APPLE_API + '/v1/apps?limit=1', { headers: { authorization: `Bearer ${m}` } })).status !== 401;
// Häufige Verwechslungen erkennen, damit klar ist, was zu ändern ist
if (!(await geht(jwt))) {
  if (TEAM && await geht(marke(TEAM.trim(), { iss: ISSUER.trim() }))) stopp('APPLE_TEAM_ID und ASC_KEY_ID sind vertauscht.');
  if (await geht(marke(KEY_ID.trim(), { sub: 'user' }))) stopp('Das ist ein persönlicher Schlüssel. Es braucht einen Team-Schlüssel mit der Rolle Admin.');
  stopp('Apple lehnt den Schlüssel ab. Die Form stimmt, aber ASC_KEY_ID, ASC_ISSUER_ID und die .p8-Datei gehören nicht zusammen, oder der Schlüssel ist noch nicht aktiv oder widerrufen.');
}
async function api(pfad, body) {
  const r = await fetch(APPLE_API + pfad, { method: body ? 'POST' : 'GET', headers: { authorization: `Bearer ${jwt}`, 'content-type': 'application/json' }, body: body && JSON.stringify(body) }), x = await r.json().catch(() => ({}));
  if (!r.ok) stopp(`Apple meldet ${r.status}: ${(x.errors ?? []).map((e) => `${e.title} (${e.code})`).join('; ')}`);
  return x.data;
}
const da = (await api(`/v1/bundleIds?filter[identifier]=${kennung}&limit=200`)).some((x) => x.attributes.identifier === kennung);
if (!da) await api('/v1/bundleIds', { data: { type: 'bundleIds', attributes: { identifier: kennung, name: expo.name, platform: 'IOS' } } });
console.log(`Kennung ${kennung}: ${da ? 'war schon registriert' : 'neu registriert'}`);
const app = (await api(`/v1/apps?filter[bundleId]=${kennung}&limit=200`)).some((x) => x.attributes.bundleId === kennung);
if (app) console.log('App in App Store Connect: angelegt'); else if (process.argv[2] === 'app') stopp('Die App fehlt noch in App Store Connect. Siehe README.'); else console.log('::notice::Die App muss noch in App Store Connect angelegt werden.');
