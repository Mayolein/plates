// Prüft die Zugangsdaten bei Apple, registriert die Kennung und schaut, ob die App in App Store Connect angelegt ist.
// Braucht KEY_ID, ISSUER, KEY_P8. Mit "app" als Argument ist ein fehlender App-Eintrag ein Fehler. Gibt nie Zugangsdaten aus.
import { api, geht, jwt, kennung, expo, marke, stopp, TEAM, KEY_ID, ISSUER } from './apple-api.mjs';
// Häufige Verwechslungen erkennen, damit klar ist, was zu ändern ist
if (!(await geht(jwt))) {
  if (TEAM && await geht(marke(TEAM.trim(), { iss: ISSUER.trim() }))) stopp('APPLE_TEAM_ID und ASC_KEY_ID sind vertauscht.');
  if (await geht(marke(KEY_ID.trim(), { sub: 'user' }))) stopp('Das ist ein persönlicher Schlüssel. Es braucht einen Team-Schlüssel mit der Rolle Admin.');
  stopp('Apple lehnt den Schlüssel ab. Die Form stimmt, aber ASC_KEY_ID, ASC_ISSUER_ID und die .p8-Datei gehören nicht zusammen, oder der Schlüssel ist noch nicht aktiv oder widerrufen.');
}
try {
  const da = (await api(`/v1/bundleIds?filter[identifier]=${kennung}&limit=200`)).data.some((x) => x.attributes.identifier === kennung);
  if (!da) await api('/v1/bundleIds', { data: { type: 'bundleIds', attributes: { identifier: kennung, name: expo.name, platform: 'IOS' } } });
  console.log(`Kennung ${kennung}: ${da ? 'war schon registriert' : 'neu registriert'}`);
  const app = (await api(`/v1/apps?filter[bundleId]=${kennung}&limit=200`)).data.find((x) => x.attributes.bundleId === kennung);
  if (app) {
    console.log('App in App Store Connect: angelegt');
    const builds = (await api(`/v1/builds?filter[app]=${app.id}&sort=-uploadedDate&limit=3`)).data;
    for (const x of builds) console.log(`::notice::Build ${x.attributes.version}: ${x.attributes.processingState}, Exportangabe ${x.attributes.usesNonExemptEncryption === null ? 'fehlt' : 'vorhanden'}`);
  } else if (process.argv[2] === 'app') stopp('Die App fehlt noch in App Store Connect. Siehe README.'); else console.log('::notice::Die App muss noch in App Store Connect angelegt werden.');
} catch (e) { stopp(e.message); }
