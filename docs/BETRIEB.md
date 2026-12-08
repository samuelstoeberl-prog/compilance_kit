# Betrieb

Stand: 08.12.2026

## Deployment (Vercel)

- Framework-Preset: Vite. Build: `npm run build`, Output: `dist`. Produktion wird aus `main` gebaut.
- `vercel.json` enthält SPA-Rewrites (Direktaufruf von `/dashboard` usw.), Security-Header und eine
  Content-Security-Policy, die Clerk (`*.clerk.accounts.dev`, Cloudflare Turnstile, `img.clerk.com`) erlaubt.
  Die CSP steht zunächst auf `Content-Security-Policy-Report-Only`: Verstöße erscheinen in der Browser-Konsole,
  blockiert wird nichts. Wenn die Konsole auf der Vorschau bei Onboarding, Anmeldung, Dashboard und Konto
  sauber bleibt, den Header in `Content-Security-Policy` umbenennen.
- Beim Wechsel auf eine Clerk-Produktionsinstanz (`pk_live_…`) läuft Clerk unter einer eigenen Domain
  (z. B. `clerk.<ihre-domain>`); diese in `script-src` und `connect-src` ergänzen.
- `npm run build && npx vite preview` setzt lokal dieselben Header wie Vercel.

### Umgebungsvariablen (Vercel → Settings → Environment Variables)

| Variable | Pflicht | Zweck |
|---|---|---|
| `VITE_CLERK_PUBLISHABLE_KEY` | ja | öffentlicher Clerk-Schlüssel (`pk_test_…` / `pk_live_…`); ohne ihn zeigt die App einen Konfigurationsfehler |
| `VITE_API_URL` | nein | Basis-URL des Backends, falls es unter einer anderen Domain läuft (dann CSP `connect-src` ergänzen) |

Alle `VITE_*`-Werte landen im öffentlichen JavaScript-Bundle. **Keine Secrets** als `VITE_*` setzen – der Build
bricht ab, wenn eine `VITE_`-Variable wie ein Secret heißt (`…KEY`, `…SECRET`, `…TOKEN`; ausgenommen
`…PUBLISHABLE_KEY`).

## Aktualisierung der Daten

### Automatisch (GitHub Actions, `.github/workflows/scrape.yml`)

Montags 05:00 UTC und manuell über „Run workflow“:

1. **Rechtsstand-Monitor**: lädt für jedes verlinkte Bundesgesetz die amtliche XML-Fassung von
   gesetze-im-internet.de und vergleicht die Standangabe („Zuletzt geändert durch …“) mit
   `scrapers/state/rechtsstand.json`. Bei Änderung bekommen betroffene Pflichten einen Änderungshinweis.
2. **Link-Prüfung**: prüft alle verlinkten Quellen und Programmseiten. Nachweislich tote Links (404/410,
   Domain weg) erzeugen einen Hinweis am Eintrag; wieder erreichbare Links entfernen ihn.
3. **Datenqualität**: `scrapers/check-data.ts`.
4. Ergebnis als Pull Request `bot/daten-pruefung` mit Report und Prüf-Checkliste.

Der HTML-Scraper (`scrape:all`) läuft nur, wenn er beim manuellen Start ausdrücklich aktiviert wird.

### Review-Prozess (Mensch)

1. PR öffnen, Report lesen, Vercel-Preview ansehen.
2. Für jeden Eintrag mit Hinweis: amtliche Quelle prüfen.
   - Inhalt anpassen (Beschreibung, Rechtsgrundlage, `quelle_url`) oder bewusst belassen.
   - `stand` auf das Prüfdatum setzen, `aenderungshinweis` entfernen.
   - Bei toten Programmlinks: neue URL eintragen oder Programm entfernen, wenn eingestellt.
3. Neue Einträge (`pruefstatus: "ungeprueft"`) prüfen und erst danach auf `"geprueft"` setzen.
4. Mergen → Vercel deployt automatisch.

Hinweise, die nicht sofort bearbeitet werden, dürfen im PR bleiben: Sie werden Nutzern dann als
„Änderung erkannt – noch nicht geprüft“ angezeigt. Das ist ausdrücklich gewollt.

### Einmalige Einrichtung in GitHub

- Settings → Actions → General → „Allow GitHub Actions to create and approve pull requests“ aktivieren.
- PRs, die mit dem Standard-`GITHUB_TOKEN` erstellt werden, starten keine weiteren Workflows (CI läuft dann
  nicht automatisch). Entweder CI im PR manuell starten oder ein GitHub-App-Token/fein-granulares Token als
  Secret hinterlegen und im Schritt `create-pull-request` als `token` übergeben.
- Optional Repository-Variable `SCRAPER_CONTACT_URL` (öffentliche Projektseite für den User-Agent).
  Keine private E-Mail-Adresse verwenden.
- Branch-Schutz für `main`: PR-Pflicht und CI-Check `CI / check` als erforderlich markieren.

## Lokale Prüfungen

```bash
npm run check            # Lint, Tests, Build, Datenqualität (wie CI)
npm run check:links -- --limit=50
npm run monitor:rechtsstand -- --dry-run
```

## Backend (nicht deployt)

`backend/` ist ein Express/Postgres-Dienst mit Matching-API, Clerk-JWT-Prüfung, Eigentümer-Prüfung und
Rate-Limits. Er ist derzeit nicht Teil des Vercel-Deployments: `/api/*` liefert in Produktion die SPA-Seite.
Folgen: Profile angemeldeter Nutzer bleiben im Browser, und Konto-Export/-Löschung unter `/konto` schlagen fehl.
Vor einem produktiven Betrieb: Hosting, Backups, AV-Verträge und eine Sicherheitsprüfung des Backends
(docs/SECURITY.md).
