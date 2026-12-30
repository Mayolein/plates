# Plates

Trainings-App für iPhone (Expo SDK 58, React Native).
Alle Daten liegen auf dem Gerät, es gibt keinen Server und kein Konto.

## Aufbau
- `src/kern` – reine Logik ohne Oberfläche: Gewichte, Pausen, Plan, Level, Statistik, Ernährung. Komplett getestet.
- `src/daten` – 188 Übungen, Technikhinweise mit Studien, Erklärtexte. `medien.ts` erzeugt `werkzeug/medien.mjs`.
- `src/dienste` – Speicher, Apple Health, Puls über Bluetooth, Pausentimer. Dateien mit `.ios` laufen auf dem iPhone, die anderen sind Platzhalter für den Browser.
- `src/widgets` – Live-Aktivität für Sperrbildschirm und Dynamic Island.
- `src/ui`, `src/app` – Bausteine und Seiten (expo-router).

## Am Rechner
```
npm ci
npm test            # Logik
npm run typecheck
npx expo start --web   # Vorschau im Browser
node tests/klick/plan.mjs   # Klicktests, siehe tests/klick/lib.mjs
```

## iPhone-Build über GitHub (kein Mac nötig)
Actions → „iPhone-App bauen“ → Run workflow.

1. **simulator** braucht keine Zugangsdaten. Baut die App, startet sie und legt ein Bildschirmfoto ab. Zuerst machen.
2. **kennung** prüft die Zugangsdaten und registriert `io.github.mayolein.plates` bei Apple. Läuft nur auf Linux.
3. **testflight** baut signiert und lädt zu TestFlight hoch. Vorher einmalig:
   - Unter Benutzer und Zugriff → Integrationen einen Team-Schlüssel mit der Rolle Admin erstellen.
   - Im Repository unter Settings → Secrets and variables → Actions anlegen: `APPLE_TEAM_ID`, `ASC_KEY_ID`, `ASC_ISSUER_ID`, `ASC_KEY_P8` (ganzer Inhalt der .p8-Datei). Nie in den Code schreiben.
   - **kennung** laufen lassen, danach in App Store Connect eine neue App mit dieser Kennung anlegen.
   - Im Apple-Entwicklerportal die App Group `group.io.github.mayolein.plates` anlegen und beiden Kennungen (`…plates` und `…plates.anzeige`) zuordnen. Die zweite Kennung entsteht beim ersten testflight-Lauf. Mit dem Schlüssel allein geht das nicht.

Kosten: Das Repository ist öffentlich, damit sind die Mac-Minuten von GitHub kostenlos. Builds starten trotzdem nur von Hand, und Tests laufen vorher auf Linux. Zugangsdaten gehören ausschließlich in die Secrets.

Persönliche Trainingsdaten gehören nicht ins Repository. Der Import-Test mit einer echten Datei läuft über `LIFTOFF=/pfad/datei.csv`.

## Essen per Foto (Test)
`modules/essen-ki` schickt das Foto an Apples Sprachmodell auf dem iPhone (iOS 27, Apple Intelligence). Es nennt nur, was es sieht. Kalorien und Eiweiß kommen aus `src/daten/lebensmittel.ts`, gerundete Richtwerte. Im Simulator läuft das Modell nicht.

## Quellen
Bewegungen: [free-exercise-3d](https://github.com/webmatehq/free-exercise-3d) (CC0), Körper: MakeHuman (CC0). Rudern mit Band, Pike-Liegestütze, Nordic Curls, Wadenheben einbeinig und Hip Thrust einbeinig sind eigene Bewegungen.
