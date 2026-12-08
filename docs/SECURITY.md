# Sicherheit und Datenschutz – Prüfstand

**Stand: 08.12.2026.** Abgeglichen mit `main` (74610cd) plus den Commits des Branches
`claude/datenpflege-auf-main` und mit dem live ausgelieferten Bundle vom 08.12.2026.
Wenn sich Code oder Konfiguration ändert, muss dieses Dokument mitgeändert werden; sonst taugt es nicht mehr als
Nachweis.

**Einordnung:** Code- und Konfigurationsprüfung, kein Penetrationstest, keine Zertifizierung, keine Rechtsberatung.
„Behoben“ heißt nur: Der konkrete Befund ist im Code adressiert und wie angegeben geprüft. Es heißt nicht, dass die
Anwendung sicher oder rechtskonform ist.

**Nicht geprüft:**
- Einstellungen in Vercel, Clerk und GitHub (kein Zugriff).
- Das Backend (`backend/`) im Detail: Es ist nicht deployt und wurde in dieser Runde nicht gegen den aktuellen Code
  (Clerk-JWT, Eigentümer-Prüfung) geprüft. Eine frühere Prüfung bezog sich auf einen älteren Stand und gilt nicht.
- Die GitHub-Workflows in echter Ausführung.
- Die CSP mit einer echten Anmeldung auf Vercel (sie steht deshalb auf Report-Only).

## Befunde

| # | Befund | Bewertung | Stand | Nachweis |
|---|---|---|---|---|
| D1 | `index.html` lud Schriften von Google Fonts; bei jedem Aufruf ging die IP-Adresse an Google, ohne Erwähnung in der Datenschutzerklärung (vgl. LG München I, 3 O 17493/20). | hoch (Datenschutz) | behoben: `@fontsource/*` | `grep -r googleapis index.html dist/` → keine Treffer |
| D2 | Datenschutzerklärung sagte „keine Analyse-Software“, seit 22.06.2026 ist Vercel Web Analytics aktiv. | hoch (Datenschutz) | behoben (Offenlegung als 3 d); **Rechtsfrage offen** → O2 | `src/pages/Datenschutz.tsx` |
| D3 | Login-Seite warb mit „Hosting in Deutschland“; Hosting, Anmeldung und Datenbank laufen über US-Anbieter. | mittel (irreführende Angabe) | behoben | `grep -rn "Hosting in Deutschland" src/` → keine Treffer |
| D4 | Datenschutzerklärung beschreibt Speicherung in Neon und Serverless-Funktionen, die derzeit nicht laufen. | niedrig (beschreibt mehr Verarbeitung als stattfindet) | offen → O4 | `curl -s …/api/health` liefert HTML |
| D5 | Konto-Export und Konto-Löschung (`/konto`) rufen die Backend-API auf, die nicht deployt ist; beide schlagen fehl, das Clerk-Konto bleibt bestehen. Die Datenschutzerklärung verweist für Art. 17/20 auf diese Funktion. | hoch (Betroffenenrechte) | offen → O3 | `src/pages/Konto.tsx`, `src/api/client.ts` |
| D6 | Datenschutzerklärung zeigte als „Stand“ immer den aktuellen Monat. | niedrig | behoben: festes Datum | `src/pages/Datenschutz.tsx` |
| F1 | Keine Security-Header außer Vercels HSTS. | mittel | behoben: `nosniff`, `X-Frame-Options: DENY`, Referrer-Policy, Permissions-Policy, COOP | `vercel.json`; `curl -sI <vorschau-url>` |
| F2 | Keine Content-Security-Policy. | mittel | teilweise: CSP für Clerk/Analytics definiert, aber Report-Only → O1 | `vercel.json` |
| F3 | Kein Schutz gegen versehentlich öffentliche Secrets in `VITE_`-Variablen. | mittel | behoben: Build bricht bei `…KEY/SECRET/TOKEN/…` ab (außer `…PUBLISHABLE_KEY`) | `VITE_TEST_SECRET=x npx vite build` → Abbruch |
| F4 | Live-Bundle vom 08.12.2026 auf Schlüssel geprüft: nur `VITE_CLERK_PUBLISHABLE_KEY` (öffentlich by design), keine `sk-ant-`, `sk_live_`, `sk_test_`. | – | ok | `grep -E 'sk-ant-\|sk_live_\|sk_test_' index-*.js` |
| F5 | Produktion nutzt eine Clerk-**Entwicklungsinstanz** (`pk_test_…`, `*.clerk.accounts.dev`). Clerk sieht Entwicklungsinstanzen nicht für den Produktivbetrieb vor. | mittel | offen → O5 | Schlüsselpräfix im Live-Bundle |
| F6 | App hielt jede Antwort auf `/api/health` für ein Backend (auch Vercels HTML-Fallback) und setzte vergebliche API-Aufrufe ab. | niedrig | behoben: nur JSON-Antwort zählt | `src/context/ProfilContext.tsx` |
| F7 | `useMemo` nach frühem Return in `PreviewPage` (Rules of Hooks). | niedrig (Stabilität) | behoben | `npm run lint` |
| A1 | 4 Lücken „hoch“ in Laufzeitabhängigkeiten (react-router, dompurify, nanoid). | mittel | behoben | `npm audit --omit=dev` → 0 |
| A2 | Backend-Abhängigkeiten: verbleibende Lücken nur mit Major-Updates behebbar. | latent (nicht deployt) | offen → O6 | `cd backend && npm audit` |
| R1 | Keine Prüfung gegen eingecheckte `.env`-, Schlüssel- oder INV-Dateien. | mittel | behoben: `.gitignore`-Muster und CI-Schritt (fängt auch `git add -f`) | `.github/workflows/ci.yml` |
| R2 | Verwaister Gitlink `.claude/worktrees/peaceful-taussig-0a9fa1` im Repo. | niedrig | behoben | `git ls-files .claude` |
| R3 | `.claude/settings.json` ist öffentlich und erlaubt u. a. `PowerShell(*)` ohne Rückfrage. | niedrig–mittel | offen → O7 | `git ls-files .claude` |
| R4 | Historische Commits enthalten Autor-E-Mail-Adressen; neue Commits sollen die GitHub-noreply-Adresse nutzen. | niedrig (Privatsphäre) | teilweise: dieser Branch nutzt noreply → O8 | `git log --format='%ae' \| sort -u` |
| R5 | Ältere Commits (April 2026) lasen `VITE_ANTHROPIC_API_KEY` im Browser. Ob je ein echter Schlüssel gesetzt war, ist aus dem Repo nicht feststellbar. | unbekannt | offen → O9 | – |
| C1 | Scraper tarnte sich als Browser und ignorierte robots.txt. | mittel (rechtlich/ethisch) | behoben: `ComplianceKitBot/1.0`, robots.txt, Crawl-Delay, Drosselung je Host | `scrapers/core/robots.ts`, `scrapers/core/identity.ts` |

## Offene Punkte für den Inhaber

| # | Was | Warum | Was dafür nötig ist |
|---|---|---|---|
| O1 | CSP von Report-Only auf erzwingend umstellen | Schutz gegen eingeschleuste Skripte wirkt erst dann | Vorschau-Deployment öffnen, Onboarding → Anmeldung → Dashboard → Konto durchklicken, Konsole auf CSP-Meldungen prüfen; dann Header umbenennen |
| O2 | Klären, ob Vercel Web Analytics eine Einwilligung braucht (§ 25 TDDDG) | Das Skript läuft im Browser; ob das „unbedingt erforderlich“ ist, ist rechtlich umstritten | Rechtliche Einschätzung – oder Analytics entfernen (`<Analytics />` in `src/main.tsx`) |
| O3 | Konto-Löschung und -Export ohne Backend ermöglichen oder Backend deployen | Betroffenenrechte (Art. 17, 20 DSGVO) müssen erfüllbar sein | Entweder Backend deployen oder Löschung über Clerk (`user.delete()`, in Clerk freischalten) und Export der lokalen Daten im Browser umsetzen; Datenschutzerklärung anpassen |
| O4 | Datenschutzerklärung an den tatsächlichen Betrieb angleichen | Neon/Serverless laufen derzeit nicht | Entscheidung, ob das Backend live geht |
| O5 | Clerk-Produktionsinstanz einrichten | Entwicklungsinstanzen sind nicht für echte Nutzer gedacht | Clerk-Dashboard: Production-Instanz, eigene Domain, `pk_live_…` in Vercel; CSP-Domain ergänzen |
| O6 | Backend-Abhängigkeiten aktualisieren und Backend prüfen | vor jedem Deployment des Backends | Major-Updates testen; Sicherheitsprüfung von `backend/` |
| O7 | `.claude/settings.json` aus dem Repo nehmen oder Rechte einschränken | gibt Einblick in die lokale Arbeitsumgebung | Entscheidung des Inhabers |
| O8 | GitHub-noreply-Adresse für alle künftigen Commits | private E-Mail sonst öffentlich | `git config user.email <id>+<name>@users.noreply.github.com`; GitHub → Settings → Emails → „Block command line pushes that expose my email“ |
| O9 | Anthropic-Schlüssel rotieren, falls je einer als `VITE_` gesetzt war | wäre im Bundle öffentlich gewesen | Anthropic-Konsole prüfen |
| O10 | Repo privat schalten erwägen | Daten, Doku und Historie sind öffentlich | GitHub → Settings → Danger Zone; Vercel-Anbindung bleibt bestehen |
| O11 | `docs/vvt.md` aus dem öffentlichen Repo nehmen oder Repo privat schalten | Die Datei ist laut eigenem Kopf „nicht für die Veröffentlichung bestimmt“ | Entscheidung des Inhabers (bleibt in der Git-Historie sichtbar) |
