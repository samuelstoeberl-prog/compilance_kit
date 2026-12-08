# Änderungsprotokoll 08.12.2026 – Datenpflege und Korrekturen auf aktuellem `main`

## Ausgangslage

Die Arbeiten vom 29.11.–03.12.2026 entstanden auf einer lokalen Kopie vom 21.05.2026 (Commit 4554535). `main`
war inzwischen 54 Commits weiter (Clerk-Anmeldung, Vercel Analytics, DOCX/PDF-Export, Statistik, Tests,
113 neue Pflichten, 18 entfernte Förderprogramme). Ein Deployment des alten Stands hätte diese Funktionen
entfernt. Deshalb wurden die Änderungen auf einem neuen Branch von `main` (74610cd) einzeln übertragen und an
den aktuellen Code angepasst.

## Übertragen (je ein Commit)

| Commit | Inhalt | Anpassung an `main` |
|---|---|---|
| Tätigkeitsmerkmale | `src/config/profil-optionen.ts`, Merkmale in Profil und Filter (Branche ODER Merkmal), Onboarding-Schritt „Ihre Tätigkeit“, 5 neue Tests | Kontaktfelder von `main` im Profil behalten; Datenschutzhinweis im Onboarding an Clerk angepasst; Fußzeile mit Impressum-Link (fehlte auf `/onboarding`) |
| Datenkorrekturen | Links, Umlaute, Änderungshinweise, 62 Zuordnungen | Feldweiser Drei-Wege-Abgleich; keine Konflikte. 42 Link-Hinweise verworfen, weil `main` diese Links selbst korrigiert hatte; die 113 neuen Pflichten unverändert |
| Prüfwerkzeuge | `check:data`, `check:links`, `monitor:rechtsstand`, `apply-vorschlaege`, Scraper mit robots.txt und ehrlichem User-Agent | Vorschläge zu entfernten Einträgen entfallen jetzt, statt das Skript abzubrechen |
| Herkunft im Dashboard | Quell-Links, Stand, Änderungshinweise, Seite `/quellen` | Dokumente-Tab und Server-Statusanzeige bleiben wie auf `main` entfernt; Footer von `main` um „Quellen & Stand“ ergänzt; Aussagen zum Prüfrhythmus ohne Zusage „wöchentlich“ |
| Schriften, Header, Datenschutz | `@fontsource` statt Google Fonts; Security-Header; Build-Schutz gegen Secret-Variablen | CSP für Clerk/Analytics geschrieben und als Report-Only ausgeliefert; Build-Schutz lässt `…PUBLISHABLE_KEY` zu |
| Vorsichtige Formulierungen | Muster-Hinweis im Dokument-Generator, Antragsassistent | auf den DOCX/PDF-Export von `main` übertragen |
| CI und Datenprüfung | `ci.yml` (jetzt mit `npm test`), `scrape.yml`, `dependabot.yml` | – |
| `.gitignore` | Secrets, INV-Dateien, Scraper-Berichte | – |
| Doku | README, ARCHITEKTUR, BETRIEB, SECURITY, DATENQUELLEN, Berichte | neu auf den echten Stand geschrieben |

## Bewusst nicht übertragen

- Eigene Impressum-/Datenschutzseiten und Anbieterangaben per Umgebungsvariablen: `main` hat eigene Seiten; die
  Angaben bleiben im Code (Entscheidung des Inhabers).
- TXT-Download im Dokument-Generator: `main` hat echten DOCX/PDF-Export.
- Zugriffstoken je Unternehmen im Backend: `main` nutzt Clerk-JWT und Eigentümer-Prüfung; das ältere Konzept passt
  nicht mehr. Das Backend wurde in dieser Runde nicht neu geprüft.
- Lazy-Loading der Daten als Bundle-Optimierung: Vorschau und Statistik importieren die Daten weiterhin direkt.
- Marketing-Entwürfe (`docs/marketing/`): interne Strategiepapiere, nicht für ein öffentliches Repository.
- Änderungsprotokoll vom 29.11.: beschreibt den alten Stand; liegt weiterhin lokal.

## Beim Abgleich mit `main` gefunden und behoben

- Datenschutzerklärung behauptete „keine Analyse-Software“, obwohl Vercel Web Analytics läuft → offengelegt.
- Google Fonts übertrug IP-Adressen an Google ohne Erwähnung → lokale Schriften.
- Login-Seite warb mit „Hosting in Deutschland“ → entfernt.
- README forderte einen Anthropic-Schlüssel als `VITE_`-Variable (wäre öffentlich) → ersetzt.
- `/api/health` wurde auch bei HTML-Antwort als Backend gewertet → nur JSON zählt.
- Bedingter Hook-Aufruf in `PreviewPage` → behoben; Lint läuft fehlerfrei.
- 4 Sicherheitslücken „hoch“ in Laufzeitabhängigkeiten → 0.
- Gitlink eines lokalen Worktrees und veraltete Kopie `src/src/pages/Dashboard.tsx` → entfernt.

## Gefunden, aber offen (Details in docs/SECURITY.md)

- Konto-Export und -Löschung funktionieren ohne deploytes Backend nicht (O3).
- Produktion nutzt eine Clerk-Entwicklungsinstanz; Clerk warnt selbst davor (O5).
- Einwilligungsfrage zu Vercel Web Analytics (O2).
- 90 der 113 im Mai ergänzten Pflichten gelten mangels Zuordnung für jedes Profil (z. B. GmbH-Gesellschafterliste
  oder KAGB auch für ein Einzelunternehmen). Ein Café (Einzelunternehmen, 1–9 MA, Bayern) sieht 376 Pflichten,
  66 davon aus diesen Neuzugängen.
- Unzusammengeführter Branch `claude/compliance-kit-overhaul-v8vufh` (30.08.2026) überschneidet sich mit CI,
  Scrape-Workflow, Doku und Datenstand-Anzeige dieses Branches und enthält zusätzlich Sentry
  (datenschutzrelevant). Er sollte geschlossen oder bewusst zusammengeführt werden.

## Prüfung

- `npm run lint`, `npm test` (23 Tests), `npm run build`, `npm run check:data` (0 Fehler, 649 Warnungen).
- Lokale Vorschau mit den Headern aus `vercel.json` und dem öffentlichen Clerk-Schlüssel: Onboarding mit
  Tätigkeitsmerkmal, Vorschau-Seite mit Clerk-Anmeldung, Dashboard (für den Test ohne Login-Sperre, nicht
  committet), Förderungen, Datenschutz, Quellen. Keine CSP-Meldungen; Konsolenfehler nur für
  `/_vercel/insights/script.js` und `/api/health`, die lokal nicht existieren.
- Nicht geprüft: echte Anmeldung, Verhalten auf Vercel, GitHub-Workflows in echter Ausführung.
