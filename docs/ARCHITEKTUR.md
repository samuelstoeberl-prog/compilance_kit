# Architektur

Stand: 08.12.2026 (Stand von `main` plus Datenpflege-Branch)

## Überblick

```
Browser (React SPA, Vercel)                         GitHub Actions
 ├─ Onboarding → Profil (localStorage)               ├─ ci.yml: Lint, Tests, Build, Datenprüfung, Audit
 ├─ Vorschau (Zahlen) → Anmeldung über Clerk         └─ scrape.yml (wöchentlich):
 ├─ Dashboard (nur angemeldet)                           Rechtsstand-Monitor, Link-Prüfung, Datenbericht
 │   ├─ Pflichten   ← src/data/regulations.json          → Pull Request „zu prüfen“ → Mensch merged → Vercel deployt
 │   ├─ Förderungen ← src/data/fundings.json
 │   └─ Muster-Dokumente (DOCX/PDF, im Browser erzeugt)
 ├─ Konto (Export/Löschung über Backend-API)
 └─ Quellen / Statistik / Datenschutz / Impressum
                                                    Backend (backend/, Express + Postgres, Clerk-JWT):
Dritte im Browser: Clerk (Anmeldung),                 im Repository, aber derzeit nicht deployt –
Vercel Web Analytics (cookielos)                      /api/* liefert in Produktion die SPA-Seite
```

## Entscheidungen

**ADR-1: Statische Daten im Repository, Aktualisierung nur per Pull Request.**
Pflichten und Förderprogramme liegen als JSON in `src/data/`. Automatisierte Prozesse ändern diese Dateien nie
direkt auf `main`, sondern schlagen Änderungen in einem PR vor. Gründe: Nachvollziehbarkeit (Git-Historie als
Änderungsprotokoll) und kein automatisch erfasster Inhalt erscheint als verbindliche Rechtslage, ohne dass ein
Mensch ihn gesehen hat. Nachteil: Aktualität hängt am Review-Rhythmus.

**ADR-2: Prüfstatus und Änderungshinweise pro Eintrag statt stiller Überschreibung.**
Jeder Eintrag kann `pruefstatus` (`redaktionell` | `ungeprueft` | `geprueft`), `stand` und
`aenderungshinweis` tragen (`src/types.ts`, Typ `Herkunft`). Die Oberfläche zeigt ungeprüfte Einträge und offene
Änderungshinweise gelb an. Automatisierung darf Hinweise setzen, aber Beschreibungen/Rechtsgrundlagen nicht
inhaltlich umschreiben.

**ADR-3: Erkennen statt Extrahieren.**
Pflichten werden nicht automatisch aus Gesetzestexten abgeleitet (zu fehleranfällig, Haftungsrisiko). Der
Rechtsstand-Monitor erkennt, *dass* sich eine zugrunde liegende Vorschrift geändert hat, und markiert betroffene
Einträge zur redaktionellen Prüfung. Der regelbasierte HTML-Scraper bleibt ein manuelles Werkzeug
(siehe docs/DATENQUELLEN.md).

**ADR-4: Anmeldung über Clerk, Profil zuerst im Browser.**
Ohne Anmeldung bleibt das Profil im localStorage. Mit Anmeldung soll es über die Backend-API in Postgres (Neon)
gespeichert werden; solange kein Backend deployt ist, bleibt es auch dann im Browser. Die App erkennt ein Backend nur
an einer JSON-Antwort von `/api/health`.

**ADR-5: Anbieterangaben im Code.**
Impressum und Datenschutzerklärung enthalten die Anbieterangaben direkt (`src/pages/Impressum.tsx`,
`src/pages/Datenschutz.tsx`). Bewusste Entscheidung: Die Angaben sind wegen der Impressumspflicht ohnehin öffentlich.

**ADR-6: So wenig Drittanbieter im Browser wie möglich.**
Schriften kommen über `@fontsource/*` aus dem eigenen Bundle (keine Verbindung zu Google). Im Browser laufen nur
Clerk (Anmeldung) und Vercel Web Analytics (Skript vom eigenen Origin). Die Content-Security-Policy in `vercel.json`
erlaubt genau diese Quellen; sie läuft zunächst im Report-Only-Modus.

## Wichtige Dateien

| Bereich | Datei |
|---|---|
| Routing und Zugriffsschutz | `src/App.tsx` |
| Anmeldung | `src/main.tsx` (ClerkProvider), `src/pages/LoginPage.tsx`, `src/lib/authToken.ts` |
| Profil & lokale Speicherung | `src/context/ProfilContext.tsx` |
| Daten laden | `src/data/loader.ts`, Datenstand in `src/data/meta.json` |
| Matching/Scoring | `src/utils/filter.ts` (Tests: `src/utils/filter.test.ts`) |
| Profil-Auswahlwerte und Tätigkeitsmerkmale | `src/config/profil-optionen.ts` (einzige Quelle; `check:data` prüft die Daten dagegen) |
| Hinweis-Badges | `src/components/Herkunft.tsx` |
| Muster-Dokumente | `src/components/DocumentGenerator.tsx`, `src/utils/exportDoc.ts` |
| Hosting-Konfiguration | `vercel.json` (SPA-Rewrites, Security-Header, CSP) |
| Datenqualität | `scrapers/check-data.ts` |
| Link-Prüfung | `scrapers/check-links.ts` |
| Rechtsstand-Monitor | `scrapers/monitor-rechtsstand.ts` |
| Zuordnungsvorschläge | `scrapers/apply-vorschlaege.ts`, `scrapers/vorschlaege/` |
| Crawler-Grundlagen | `scrapers/core/` (robots.txt, ehrlicher User-Agent, Validierung, additives Merge) |
| Workflows | `.github/workflows/ci.yml`, `.github/workflows/scrape.yml`, `.github/dependabot.yml` |

## Betriebsgrenzen

- Die Zuordnung Profil → Pflicht/Förderung ist regelbasiert und vereinfacht (`src/utils/filter.ts`); sie kann
  relevante Pflichten übersehen oder unpassende anzeigen.
- Tätigkeitsmerkmale (`gilt_fuer.merkmale`): Eine Pflicht mit Branchen und/oder Merkmalen gilt, wenn die Branche passt
  **oder** das Profil eines der Merkmale hat. Merkmale sind optional; wer keine angibt, sieht reine Merkmal-Pflichten
  nicht (Hinweis im Dashboard). Das Backend-Matching kennt Merkmale noch nicht.
- Landesrecht und kommunales Recht sind nur punktuell erfasst; der Rechtsstand-Monitor deckt nur Bundesrecht ab.
- Förderkonditionen werden nicht automatisch aktualisiert; die Link-Prüfung erkennt nur nicht mehr erreichbare Seiten.
- Muster-Dokumente sind Vorlagen mit Platzhaltern, keine individuelle Rechtsberatung.
- Konto-Export und Konto-Löschung (`/konto`) rufen die Backend-API auf und funktionieren erst, wenn ein Backend
  deployt ist.

## Datenstand

- 558 Pflichten, 346 Förderprogramme (Redaktionsstand 22.05. bzw. 29.05.2026, siehe `src/data/meta.json`).
- Korrekturen aus der Datenprüfung vom 29.11./03.12.2026 sind eingearbeitet (Links, Umlaute, Zuordnungen);
  die 113 im Mai ergänzten Pflichten sind davon noch nicht erfasst.
- Offene Warnungen und Arbeitsliste: `npm run check:data -- --verbose`, `docs/berichte/`.
