// Signierung für TestFlight ohne Xcode-Konto: eigenes Zertifikat und eigene Profile für diesen einen Build.
//   node werkzeug/signieren.mjs anlegen <ordner>   legt anfrage.csr -> zertifikat.cer, *.mobileprovision und export.plist ab
//   node werkzeug/signieren.mjs projekt            stellt das Xcode-Projekt auf diese Profile um
// Der private Schlüssel entsteht auf dem Build-Rechner und verlässt ihn nie. Zertifikate früherer Läufe werden beim
// nächsten Anlegen widerrufen, erkannt nur über unsere eigenen Profile. Andere Zertifikate bleiben unberührt.
import { readFileSync, writeFileSync } from 'node:fs';
import { api, expo, kennung, stopp, TEAM } from './apple-api.mjs';
const anzeige = expo.plugins.find((x) => x[0] === 'expo-widgets')[1].bundleIdentifier, kennungen = [kennung, anzeige];
const profil = (k) => `Plates GitHub ${k}`, [, , befehl, ordner] = process.argv;

async function anlegen() {
  const alte = (await api('/v1/profiles?limit=200')).data.filter((p) => kennungen.some((k) => p.attributes.name === profil(k)));
  const zerts = new Set();
  for (const p of alte) for (const z of (await api(`/v1/profiles/${p.id}/certificates`)).data) zerts.add(z.id);
  for (const z of zerts) await api(`/v1/certificates/${z}`, undefined, 'DELETE');
  for (const p of alte) await api(`/v1/profiles/${p.id}`, undefined, 'DELETE');
  if (alte.length) console.log(`Aufgeräumt: ${zerts.size} altes Zertifikat, ${alte.length} alte Profile`);

  const ids = (await api('/v1/bundleIds?limit=200')).data, id = (k) => ids.find((x) => x.attributes.identifier === k)?.id;
  for (const k of kennungen) if (!id(k)) throw new Error(`Die Kennung ${k} fehlt bei Apple.`);
  const z = (await api('/v1/certificates', { data: { type: 'certificates', attributes: { certificateType: 'DISTRIBUTION', csrContent: readFileSync(`${ordner}/anfrage.csr`, 'utf8') } } })).data;
  try {
    writeFileSync(`${ordner}/zertifikat.cer`, Buffer.from(z.attributes.certificateContent, 'base64'));
    for (const [i, k] of kennungen.entries()) {
      const p = (await api('/v1/profiles', { data: { type: 'profiles', attributes: { name: profil(k), profileType: 'IOS_APP_STORE' }, relationships: { bundleId: { data: { type: 'bundleIds', id: id(k) } }, certificates: { data: [{ type: 'certificates', id: z.id }] } } } })).data;
      const inhalt = Buffer.from(p.attributes.profileContent, 'base64');
      if (!inhalt.includes(`group.${kennung}`)) throw new Error(`Im Profil für ${k} fehlt die App Group group.${kennung}. Im Apple-Entwicklerportal zuordnen.`);
      writeFileSync(`${ordner}/${i}-${p.attributes.uuid}.mobileprovision`, inhalt);
    }
  } catch (e) { await api(`/v1/certificates/${z.id}`, undefined, 'DELETE').catch(() => {}); throw e; }
  writeFileSync(`${ordner}/export.plist`, `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict><key>method</key><string>app-store-connect</string><key>destination</key><string>upload</string><key>teamID</key><string>${TEAM.trim()}</string><key>signingStyle</key><string>manual</string><key>signingCertificate</key><string>Apple Distribution</string><key>manageAppVersionAndBuildNumber</key><false/><key>provisioningProfiles</key><dict>${kennungen.map((k) => `<key>${k}</key><string>${profil(k)}</string>`).join('')}</dict></dict></plist>
`);
  console.log('Zertifikat und Profile für diesen Build angelegt');
}

async function projekt() {
  const { default: xcode } = await import('xcode'), pfad = 'ios/Plates.xcodeproj/project.pbxproj', p = xcode.project(pfad).parseSync();
  const gefunden = new Set();
  for (const c of Object.values(p.pbxXCBuildConfigurationSection())) {
    const s = c.buildSettings, k = String(s?.PRODUCT_BUNDLE_IDENTIFIER ?? '').replace(/"/g, '');
    if (!kennungen.includes(k)) continue;
    gefunden.add(k);
    Object.assign(s, { CODE_SIGN_STYLE: 'Manual', DEVELOPMENT_TEAM: TEAM.trim(), CODE_SIGN_IDENTITY: '"Apple Distribution"', '"CODE_SIGN_IDENTITY[sdk=iphoneos*]"': '"Apple Distribution"', PROVISIONING_PROFILE_SPECIFIER: `"${profil(k)}"` });
  }
  if (gefunden.size !== kennungen.length) throw new Error('Im Xcode-Projekt fehlt eine der beiden Kennungen.');
  writeFileSync(pfad, p.writeSync());
  console.log('Xcode-Projekt auf die eigenen Profile umgestellt');
}
try { await { anlegen, projekt }[befehl](); } catch (e) { stopp(e.message); }
