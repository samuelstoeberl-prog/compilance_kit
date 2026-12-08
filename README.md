# ComplianceKit

Hilft kleinen und mittleren Unternehmen in Deutschland, gesetzliche Pflichten und passende Förderprogramme zu
finden – mit Link zur amtlichen Quelle und sichtbarem Datenstand. Allgemeine Information, keine Rechtsberatung.

## Funktionen

- **Unternehmensprofil** mit optionalen Tätigkeitsmerkmalen (z. B. Lkw, Lebensmittel, Gefahrgut)
- **Pflichten** mit Status (offen / erledigt / nicht relevant), Rechtsgrundlage, Quelle und Änderungshinweisen
- **Förderprogramme** nach Passung sortiert; Programme mit nicht erreichbarer Seite sind gekennzeichnet
- **Muster-Dokumente** (DOCX/PDF) mit Platzhaltern
- **Anmeldung** über Clerk; ohne Anmeldung bleibt das Profil im Browser
- **Quellen & Stand** (`/quellen`): Datenstand, Methodik, Grenzen

## Tech-Stack

React 19, TypeScript, Vite, Tailwind CSS, React Router, Clerk, Vitest. Optionales Backend in `backend/`
(Express, Postgres) – derzeit nicht deployt.

## Lokal starten

```bash
npm install
cp .env.example .env.local   # VITE_CLERK_PUBLISHABLE_KEY eintragen (öffentlicher Schlüssel, pk_test_…)
npx vite                     # nur Frontend; `npm run dev` startet zusätzlich das Backend
```

`VITE_`-Variablen landen im öffentlichen Bundle. Keine Secrets (API-Schlüssel, Passwörter) als `VITE_` setzen –
der Build bricht dann ab.

## Prüfen

```bash
npm run check                # Lint, Tests, Build, Datenqualität (wie die CI)
npm run check:data -- --verbose
npm run check:links -- --limit=50
npm run monitor:rechtsstand -- --dry-run
```

## Daten

Pflichten und Förderprogramme liegen in `src/data/*.json`. Änderungen laufen nur über Pull Requests; der
wöchentliche Workflow `.github/workflows/scrape.yml` schlägt Hinweise vor, ein Mensch prüft und merged.

## Doku

- `docs/ARCHITEKTUR.md` – Aufbau und Entscheidungen
- `docs/BETRIEB.md` – Deployment, Umgebungsvariablen, Datenpflege
- `docs/DATENQUELLEN.md` – amtliche Quellen, Nutzungsbedingungen, Bewertung
- `docs/SECURITY.md` – Prüfstand Sicherheit/Datenschutz und offene Punkte
- `docs/berichte/` – Prüfberichte zum Datenbestand
