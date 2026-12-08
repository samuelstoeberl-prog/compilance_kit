# Datenquellen: Recherche, Bewertung und Empfehlung

Abrufdatum aller Prüfungen: **29.11.2026** (sofern nicht anders angegeben).
Dies ist keine Rechtsberatung. Alle rechtlichen Bewertungen sind als **[EINSCHÄTZUNG]** markiert und ersetzen keine anwaltliche Prüfung.

Kennzeichnung im Dokument:

- **[BELEGT]**: am Abrufdatum selbst abgerufen, Fundstelle (URL) angegeben.
- **[BELEGT-SUCHE]**: Seite selbst war nicht abrufbar; Aussage stützt sich auf den Auszug einer Websuche. Vor Verwendung erneut prüfen.
- **[ANNAHME]**: plausibel, aber nicht direkt belegt.
- **[EINSCHÄTZUNG]**: rechtliche oder technische Bewertung, kein Rechtsrat.
- **[EMPFEHLUNG]**: Vorschlag für das Tool.
- **[OFFEN]**: ungeklärte Frage.

Leitprinzip für alles Folgende: Automatisierung erzeugt nur **Hinweise und Vorschläge**, die als „ungeprüft" markiert und per Pull Request von einem Menschen geprüft werden. Kein automatischer Lauf ändert direkt `rechtsgrundlage`, Fristen, Beträge oder andere verbindliche Aussagen.

---

## Umsetzungsstand im Projekt (29.11.2026)

| Empfehlung | Status | Umsetzung |
|---|---|---|
| Rechtsstand-Monitor Bundesrecht (Prio 1) | **umgesetzt**, wöchentlich statt täglich | `scrapers/monitor-rechtsstand.ts`: `standangabe` je Gesetz, bedingte Abrufe per ETag, Basis in `scrapers/state/rechtsstand.json`, Hinweise am Eintrag; 404 → Hinweis „möglicherweise aufgehoben/ersetzt“ |
| Link-Check aller URLs (Prio 1) | **umgesetzt** | `scrapers/check-links.ts`: robots.txt, Drosselung je Host, GET-Gegenprüfung bei HEAD-Fehlern, Hinweise nur bei 404/410/DNS-Fehler |
| Slugs aus Abschnitt 10.2 korrigieren | **teilweise** | 30 reine Umbenennungen (40 Pflichten) gegen das TOC geprüft und per Abruf verifiziert; dazu 206 Links von `gesetze-im-internet.de` (löst per DNS nicht auf) auf `www.` korrigiert. Abgelöste Vorschriften (PAngV, TrinkwV 2001, TMG, BattG, PostG, MaBV, EnVKV, BÄPPO, VerpackG, BSIG 2009) bewusst **nicht** umgebogen: Sie tragen einen Hinweis, bis die Pflicht inhaltlich überarbeitet ist |
| recht.bund.de-RSS, CELLAR SPARQL, DIP-API (Prio 1/2) | offen | Konzept in 9.2/9.3; nächster Ausbauschritt |
| HTML-Scraper Förderdatenbank | **deaktiviert** im Zeitplan | nur noch manuell startbar (`scrape.yml`, Eingabe `seiten_scraper`); Anfrage an Betreiber (5.1) liegt als Entwurf vor, nichts versendet |

---

## 0. Kurzfassung

1. **Bundesrecht ist gut maschinenlesbar.** gesetze-im-internet.de bietet ein tagesaktuelles XML-Inhaltsverzeichnis, je Gesetz ein `xml.zip` mit dem Element `<standangabe>` (Stand / Hinweis / Neufassung) und unterstützt bedingte Abrufe (ETag / If-Modified-Since, Antwort 304). robots.txt erlaubt alles. Das ist die beste Basis für einen Rechtsstand-Monitor.
2. **Frühwarnung über neue Verkündungen** liefert der RSS-Feed des Bundesgesetzblatts auf recht.bund.de (mit Metadaten wie FNA-Nummern und GESTA-Kennung). Laufende Gesetzgebung liefert die DIP-API des Bundestags (öffentlicher, befristeter API-Key, Nutzungsbedingungen erlauben Weiterverwendung mit Quellenangabe).
3. **NeuRIS** (testphase.rechtsinformationen.bund.de) hat eine offene JSON-API ohne Key, ist aber ausdrücklich Testbetrieb, ohne gefundene Datenlizenz, und robots.txt sperrt die gesamte Domain. Nur beobachten, nicht als Primärquelle.
4. **EU-Recht:** Die Webseiten von eur-lex.europa.eu liefern Nicht-Browser-Clients eine AWS-WAF-Challenge (HTTP 202, leerer Inhalt). Robust nutzbar sind die EUR-Lex-RSS-Feeds (nicht geblockt) und der SPARQL-Endpunkt von CELLAR (publications.europa.eu). Für die DSGVO (32016R0679) liegen laut CELLAR heute genau eine konsolidierte Fassung (02016R0679-20160504) und drei Berichtigungen vor, aber kein verknüpfter Änderungsrechtsakt.
5. **Förderprogramme sind das Problemfeld.** foerderdatenbank.de ist hinter einem Radware-Bot-Manager (nach 1 bis 2 Abrufen CAPTCHA), robots.txt verlangt Crawl-delay 30, die Texte stehen laut Impressum unter CC BY-ND 4.0 („Keine Bearbeitung"). Der vorhandene HTML-Scraper ist dort technisch nicht tragfähig und rechtlich nur eingeschränkt gedeckt. Ein Entwurf für eine Anfrage an die Betreiber steht in Abschnitt 5.1.
6. **Link-Status `antrag_url`:** Von 283 eindeutigen URLs (364 Programme) antworten nur 87 mit 200. 143 liefern 404/410 (184 Programme), 22 sind nicht erreichbar. NRW.BANK, hk24.de und mikromezzaninfonds.de sperren per robots.txt alles. BMWE-nahe Seiten (bmwk.de, go-digital/innovation-beratung-foerderung.de, zim.de, mittelstand-digital.de, gtai.de) blocken per Radware. Details in Abschnitt 8.
7. **Datenpflege-Befund (Stand vor den Korrekturen, siehe Umsetzungsstand oben):** 38 der 159 in `regulations.json` verwendeten gesetze-im-internet.de-Kürzel (50 Pflichten) existieren im aktuellen Inhaltsverzeichnis nicht (z. B. `nachweisgesetz`, `pangv`, `gefstoffv`, `tmg`, `trinkwv_2001`). Zusätzlich verweisen 33 Pflichten nur auf die Startseite. Das VerpackG (`verpackg`) und das alte BSIG (`bsig_2009`) liefern HTTP 404.

---

## 1. Methodik und Grenzen

- Abruf per `curl` mit generischem User-Agent `Mozilla/5.0 (compatible; research-check/1.0)`, ohne Cookies, ohne Login, ohne Formulare. JavaScript-Seiten (DIP-Hilfeseiten, EU Funding & Tenders Portal) wurden im eingebauten Browser gelesen.
- Keine Accounts angelegt, keine Keys beantragt, niemand kontaktiert, keine personenbezogenen Daten gesendet. Der DIP-Test nutzte ausschließlich den öffentlich auf der Hilfeseite bekanntgegebenen API-Key.
- Bot-Abwehr wurde nicht umgangen: Bei EUR-Lex (AWS WAF), foerderdatenbank.de und bundeswirtschaftsministerium.de (Radware) wurde abgebrochen, sobald eine Challenge oder ein CAPTCHA kam.
- Einige Seiten unter robots.txt-gesperrten Pfaden (recht.bund.de `/de/serviceseiten/`, testphase.rechtsinformationen.bund.de) wurden einmalig manuell zur Prüfung der Nutzungsbedingungen gelesen. Ein automatisierter Dienst darf das nicht.
- Hinweis zur eigenen Prüfung: Bei foerderdatenbank.de wurden mehrere Abrufe im Abstand von etwa 5 Sekunden gemacht, obwohl robots.txt `Crawl-delay: 30` verlangt. Danach erschien das CAPTCHA. Das zeigt, wie empfindlich die Seite ist.

---

## 2. Bundesrecht

### 2.1 gesetze-im-internet.de (BMJV / Bundesamt für Justiz, technisch juris GmbH)

#### Inhaltsverzeichnis (TOC) [BELEGT]

- URL: `https://www.gesetze-im-internet.de/gii-toc.xml` (http leitet per 302 auf https um).
- Format: XML, UTF-8, DTD `http://www.gesetze-im-internet.de/dtd/1.0/gii-toc.dtd`.
- Größe am Abrufdatum: 1.292.803 Byte, **6151 Einträge**.
- `Last-Modified: Sun, 29 Nov 2026 02:01:01 GMT`. Die Seite „Hinweise" nennt es „tagesaktuell".
- Struktur laut DTD: `items` > `item*` > (`title`, `link`). **Kein Datum, kein Kürzel, kein Stand im TOC.** Das Kürzel (Slug) steckt nur im Pfad des `link`.

Dateianfang und Beispieleintrag (wörtlich, Ausschnitt):

```xml
<?xml version="1.0" encoding="UTF-8" ?><!DOCTYPE items SYSTEM "http://www.gesetze-im-internet.de/dtd/1.0/gii-toc.dtd">
<items>
...
<item>
<title>Digitale-Dienste-Gesetz *</title>
<link>http://www.gesetze-im-internet.de/ddg/xml.zip</link>
</item>
```

Der erste Eintrag der Datei ist `1-dm-goldm_nzg`. Die Links im TOC verwenden `http://`. Der Server leitet auf `https://` um.

#### XML-Download je Gesetz [BELEGT]

- URL-Muster: `https://www.gesetze-im-internet.de/{slug}/xml.zip`
- Inhalt: eine XML-Datei, benannt nach der Dokumentnummer (z. B. `BJNR0950B0024.xml` für das DDG). Manche ZIPs enthalten zusätzlich Anlagen (ElektroG: zwei JPG, ProdSG: ein PDF).
- DTD: `http://www.gesetze-im-internet.de/dtd/1.01/gii-norm.dtd` (Version 1.01, erzeugt 25.06.2012).
- HTTP-Header: `Last-Modified` und `ETag` vorhanden. Bedingte Abrufe funktionieren: `If-None-Match` und `If-Modified-Since` liefern **304 Not Modified** (getestet mit DDG und TOC).
- Einzelparagraf als HTML: `https://www.gesetze-im-internet.de/{slug}/__{nr}.html` (z. B. `ddg/__5.html`).

#### Wo steht der Stand? [BELEGT]

Struktur laut DTD: `dokumente` (Attribute `builddate`, `doknr`) > `norm*` (Attribute `builddate`, `doknr`) > `metadaten` > (`jurabk+`, `amtabk?`, `ausfertigung-datum?`, `fundstelle*`, `kurzue?`, `langue?`, `gliederungseinheit?`, `enbez?`, `titel?`, `standangabe*`).

`standangabe` (Attribut `checked="ja|nein"`) enthält `standtyp` und `standkommentar`. Die Stand-Angaben stehen nur in der **ersten** `<norm>` (Kopf des Gesetzes). Die folgenden `<norm>`-Elemente sind Gliederungseinheiten und Paragrafen (`enbez`, z. B. `§ 5`).

Wörtlicher Kopf des DDG (gekürzt):

```xml
<dokumente builddate="20260630215539" doknr="BJNR0950B0024">
 <norm builddate="20260630215539" doknr="BJNR0950B0024">
  <metadaten>
   <jurabk>DDG</jurabk><amtabk>DDG</amtabk>
   <ausfertigung-datum manuell="ja">2024-05-06</ausfertigung-datum>
   <fundstelle typ="amtlich"><periodikum>BGBl. I</periodikum><zitstelle>2024, Nr. 149</zitstelle></fundstelle>
   <langue>Digitale-Dienste-Gesetz<FnR ID="F829870_01_BJNR0950B0024"/></langue>
   <standangabe checked="ja"><standtyp>Stand</standtyp>
     <standkommentar>Zuletzt geändert durch Art. 26 Abs. 2 G v. 25.3.2026 I Nr. 81</standkommentar></standangabe>
   <standangabe checked="ja"><standtyp>Hinweis</standtyp>
     <standkommentar>Änderung durch Art. 1 G v. 12.5.2026 I Nr. 138 textlich nachgewiesen, dokumentarisch noch nicht abschließend bearbeitet</standkommentar></standangabe>
  </metadaten>
```

Beobachtete Werte von `standtyp`: `Stand`, `Hinweis`, `Neuf` (Neufassung), `Sonst`.

Bedeutung laut [Hinweise-Seite](https://www.gesetze-im-internet.de/hinweise.html) [BELEGT]:

- „Stand" verweist auf das letzte Änderungsgesetz. Später in Kraft tretende Änderungen werden erst mit Inkrafttreten in den Text übernommen.
- „textlich nachgewiesen, dokumentarisch noch nicht abschließend bearbeitet" betrifft nur dokumentarische Zusatzinformationen, nicht den Normtext.

Beobachtung zu `builddate` [BELEGT]: Viele Gesetze haben `builddate` 2026-05-06, obwohl ihr Stand älter ist (z. B. KSchG: Stand 14.6.2021, builddate 20260506174759). `builddate`, `Last-Modified` und `ETag` zeigen also „Datei neu erzeugt", **nicht** „Rechtsänderung". `builddate` hat das Format `YYYYMMDDhhmmss` in deutscher Ortszeit (DDG: builddate 21:55:39 entspricht Last-Modified 19:55:39 GMT).

#### Kürzel (Slugs) und aktueller Stand der angefragten Gesetze [BELEGT]

Alle Zeilen am 29.11.2026 aus `https://www.gesetze-im-internet.de/{slug}/xml.zip` gelesen.

| Gesetz | Slug | doknr | `standkommentar` (Typ Stand) | weitere Angaben | builddate |
|---|---|---|---|---|---|
| DSGVO | – (EU-Recht, siehe Abschnitt 3) | CELEX 32016R0679 | – | ELI `http://data.europa.eu/eli/reg/2016/679/oj` | – |
| BDSG | `bdsg_2018` | BJNR209710017 | Zuletzt geändert durch Art. 3 G v. 12.5.2026 I Nr. 139 | Hinweis: Änderung durch Art. 3 G v. 3.7.2026 I Nr. 199 textlich nachgewiesen … | 20261119215526 |
| ArbZG | `arbzg` | BJNR117100994 | Zuletzt geändert durch Art. 52 G v. 23.10.2024 I Nr. 323 | | 20241231222246 |
| ArbSchG | `arbschg` | BJNR124610996 | Zuletzt geändert durch Art. 7 G v. 22.12.2025 I Nr. 369 | | 20260506174606 |
| MiLoG | `milog` | BJNR134810014 | Zuletzt geändert durch Art. 8 Abs. 3 G v. 12.5.2026 I Nr. 137 | Die Höhe wird per Verordnung festgesetzt (TOC: `milov4`, `milov5` „… Verordnung zur Anpassung der Höhe des Mindestlohns"). Diese mitbeobachten. | 20260630215549 |
| NachwG | `nachwg` | BJNR094610995 | Zuletzt geändert durch Art. 50 G v. 23.10.2024 I Nr. 323 | | 20241231222227 |
| HGB | `hgb` | BJNR002190897 | Zuletzt geändert durch Art. 4 G v. 4.2.2026 I Nr. 33 | | 20260709215513 |
| AO | `ao_1977` | BJNR006130976 | zuletzt geändert durch Art. 6 G v. 22.10.2026 I Nr. 320 | Neuf: Bek. v. 23.1.2025 I Nr. 24 | 20261123220005 |
| GwG | `gwg_2017` | BJNR182210017 | Zuletzt geändert durch Art. 12 Abs. 4 G v. 29.6.2026 I Nr. 197 | | 20260831215514 |
| HinSchG | `hinschg` | BJNR08C0B0023 | Zuletzt geändert durch Art. 9 Abs. 1 G v. 25.9.2026 I Nr. 275 | | 20260930215536 |
| LkSG | `lksg` | BJNR295910021 | **keine `standangabe` vorhanden** | | 20260506175904 |
| BSIG | `bsig_2025` | BJNR12D0B0025 | Zuletzt geändert durch Art. 1 G v. 20.11.2026 I Nr. 355 | Sonst: Ersetzt BSIG 2009; `bsig_2009` und `bsig` liefern 404 | 20261125215509 |
| TDDDG (früher TTDSG) | `ttdsg` | BJNR198210021 | Zuletzt geändert durch Art. 3 G v. 10.3.2026 I Nr. 64 | `jurabk`=TTDSG, `amtabk`=TDDDG; `tdddg` liefert 404 | 20260817215513 |
| DDG | `ddg` | BJNR0950B0024 | Zuletzt geändert durch Art. 26 Abs. 2 G v. 25.3.2026 I Nr. 81 | Hinweis: Art. 1 G v. 12.5.2026 I Nr. 138 textlich nachgewiesen … | 20260630215539 |
| VSBG | `vsbg` | BJNR025410016 | Zuletzt geändert durch Art. 16 G v. 8.12.2025 I Nr. 318 | | 20260506175043 |
| ElektroG | `elektrog_2015` | BJNR173910015 | Zuletzt geändert durch Art. 1 G v. 25.11.2025 I Nr. 286 | | 20260506175535 |
| VerpackG | `verpackg` **existiert nicht mehr** (404, nicht im TOC) | – | – | Im TOC neu: `verpackdg` (VerpackDG, „Gesetz zur Durchführung der Verordnung (EU) 2025/40 betreffend Verpackungen", Ausfertigung 2026-07-13, „Geändert durch Art. 4 G v. 13.7.2026 I Nr. 207"), doknr BJNR0CF0B0026 | 20261116220004 |
| BetrVG | `betrvg` | BJNR000130972 | Zuletzt geändert durch Art. 1 G v. 19.7.2024 I Nr. 248 | Neuf 2001; kein `amtabk` | 20260713215501 |
| KSchG | `kschg` | BJNR004990951 | Zuletzt geändert durch Art. 2 G v. 14.6.2021 I 1762 | | 20260506174759 |
| MuSchG | `muschg_2018` | BJNR122810017 | Zuletzt geändert durch Art. 13 G v. 22.12.2025 I Nr. 371 | | 20260506174606 |
| AGG | `agg` | BJNR189710006 | Zuletzt geändert durch Art. 15 G v. 22.12.2023 I Nr. 414 | | 20260506175555 |
| EStG | `estg` | BJNR010050934 | zuletzt geändert durch Art. 1 G v. 15.10.2026 I Nr. 307 | Neuf 2009 | 20261123220007 |
| UStG | `ustg_1980` | BJNR119530979 | zuletzt geändert durch Art. 5 G v. 29.6.2026 I Nr. 197 | Neuf 2005 | 20261123220014 |
| GewO | `gewo` | BJNR002450869 | Zuletzt geändert durch Art. 1 G v. 20.7.2026 I Nr. 215 | kein `amtabk` | 20261119215513 |
| BGB | `bgb` | BJNR001950896 | zuletzt geändert durch Art. 6 G v. 23.7.2026 I Nr. 226 | Neuf 2002 | 20261120220010 |
| ProdSG | `prodsg_2021` | BJNR314700021 | Zuletzt geändert durch Art. 1 G v. 3.2.2026 I Nr. 29 | | 20260731215518 |

[ANNAHME] Das VerpackDG löst das VerpackG ab. Belegt ist nur, dass `verpackg` aus dem TOC verschwunden ist und `verpackdg` neu enthalten ist. Das muss fachlich geprüft werden (BGBl. 2026 I Nr. 207).

#### Aktualitätendienst (RSS) [BELEGT]

- URL: `https://www.gesetze-im-internet.de/aktuDienst-rss-feed.xml` (RSS 2.0), Beschreibung „Neu im Bundesgesetzblatt Teil I verkündete Vorschriften".
- 252 Einträge (BGBl. 2024 I Nr. 109 bis 2026 I Nr. 358). `title` = Fundstelle, `link`/`guid` = ELI-Link auf recht.bund.de, `description` = Titel der Vorschrift.
- Robustheit: **Alle `pubDate` sind identisch mit der Erzeugungszeit des Feeds** (29.11.2026 06:30:01 GMT). Neue Einträge also über `guid` erkennen, nicht über das Datum.

#### Nutzung und Lizenz

- [BELEGT] robots.txt: `User-agent: *` / `Disallow:` (leer). Alles erlaubt, kein Crawl-delay.
- [BELEGT] Die Hinweise-Seite nennt das XML-Format ausdrücklich für Nutzer, die die Normen „über automatisierte Verfahren weiterverarbeiten möchten", und erlaubt Deep Links ausdrücklich. Eine ausdrückliche Lizenz für die Weiterverwendung wurde weder dort noch im [Impressum](https://www.gesetze-im-internet.de/impressum.html) gefunden. Das Impressum schließt Gewähr und Haftung aus.
- [BELEGT] § 5 Abs. 1 UrhG: „Gesetze, Verordnungen, amtliche Erlasse und Bekanntmachungen … genießen keinen urheberrechtlichen Schutz." ([Quelle](https://www.gesetze-im-internet.de/urhg/__5.html))
- [BELEGT] Die Hinweise-Seite stellt klar, dass die konsolidierten Fassungen **nicht amtliche Texte** sind. Verbindlich ist nur das Bundesgesetzblatt.
- **[EINSCHÄTZUNG] zulässig** für Metadaten-Abgleich, Stand-Monitoring und Verlinkung. Normtexte sind nach § 5 UrhG frei. Ein Restrisiko besteht bei der vollständigen Übernahme der Datenbank (Datenbankherstellerrecht §§ 87a ff. UrhG). Für einen Stand-Monitor, der nur Metadaten liest und auf die Quelle verlinkt, ist das [EINSCHÄTZUNG] vernachlässigbar.

#### Technische Robustheit [EINSCHÄTZUNG]

Hoch. Stabile URL-Muster seit Jahren (DTD 2012/2013), XML mit DTD, ETag/304, keine Bot-Abwehr beobachtet.

Schwächen:

- Slugs können sich ändern, wenn ein Gesetz abgelöst wird (`bsig_2009` → `bsig_2025`, `verpackg` → `verpackdg`).
- `standkommentar` ist Freitext (Groß-/Kleinschreibung „Zuletzt/zuletzt" variiert).
- Die HTML-Seiten mischen Zeichenkodierungen (in den Hinweise-Seiten erscheinen Umlaute teils als Ersatzzeichen). Nur das XML verwenden.

### 2.2 Rechtsinformationsportal des Bundes (NeuRIS)

- [BELEGT] `https://rechtsinformationen.bund.de/` war am Abrufdatum **nicht auflösbar (DNS)**. Erreichbar ist `https://testphase.rechtsinformationen.bund.de/`. Doku: [docs.rechtsinformationen.bund.de](https://docs.rechtsinformationen.bund.de/), OpenAPI: `https://docs.rechtsinformationen.bund.de/v3/api-docs`, Server `https://testphase.rechtsinformationen.bund.de/`.
- [BELEGT] Laut Doku eine Testphase („This is a trial service. This API may be subject to changes …"). **Kein API-Key nötig.** Rate-Limit 600 Anfragen pro Minute und IP, sonst 503. Datensatz unvollständig. Nur aktuell gültige Fassungen. Vergangene und künftige Fassungen werden laut Doku „early 2028" erwartet.
- [BELEGT] Endpunkte (Auszug):
  - `/v1/legislation` (Parameter z. B. `searchTerm`, `abbreviation`, `eli`, `mostRelevantOn`, `temporalCoverageFrom/To`)
  - `/v1/legislation/eli/{jurisdiction}/{agent}/{year}/{naturalIdentifier}/{pointInTime}/{version}/{language}` sowie `.../{pointInTimeManifestation}/{subtype}.xml|.html` und `.zip`
  - `/v1/legislation/changelog` (`from`/`to` ISO 8601), `/v1/bulk-zip-links`, `/v1/rechtsprechung…`, `/v1/administrative-directive…`, `/v1/literature…`
- [BELEGT] Beispielantwort `GET /v1/legislation?abbreviation=DDG&mostRelevantOn=2026-11-29`:
  - Felder: `@type: "Legislation"`, `@id`, `name: "Digitale-Dienste-Gesetz"`, `legislationIdentifier: "eli/bund/bgbl-1/2024/149/2026-05-12/1/deu"`, `exampleOfWork.legislationIdentifier: "eli/bund/bgbl-1/2024/149"`, `exampleOfWork.legislationDate: "2024-05-06"`, `exampleOfWork.datePublished: "2024-05-13"`, `abbreviation: "DDG"`, `legislationLegalForce: "InForce"`, `temporalCoverage: null`, `encoding[]` mit `contentUrl` (HTML, XML in LegalDocML.de, ZIP).
  - Die Expression 2026-05-12 passt zum GII-Hinweis auf das Gesetz vom 12.5.2026.
- [BELEGT] Changelog: Drei von vier Testfenstern lieferten `"allChanged": true` (Komplettneuaufbau) mit leeren Listen. Ein Fenster (25. bis 26.11.2026) lieferte leere Listen mit `allChanged: false`. Damit taugt der Changelog **derzeit nicht** für inkrementelle Änderungserkennung.
- [BELEGT] Bulk-ZIP `legislation` liegt auf `object.storage.eu01.onstackit.cloud` (Snapshot vom 28.11.2026).
- [BELEGT] **robots.txt der Testphase: `User-agent: *` / `Disallow: /`.** Widerspricht der ausdrücklichen Einladung der API-Doku zur Nutzung.
- [BELEGT] Lizenz: Weder im [Impressum](https://testphase.rechtsinformationen.bund.de/impressum) noch im OpenAPI-`info` (nur Kontakt DigitalService GmbH) wurde eine Datenlizenz gefunden. `/nutzungsbedingungen` liefert 404. Das GitHub-Repo `digitalservicebund/ris-search` steht unter GPL-3.0. Das betrifft nur den Code.
- **Bewertung: unklar.** Normtexte sind amtliche Werke (§ 5 UrhG). Fehlende Datenlizenz, Testbetrieb und robots.txt sprechen aber gegen einen produktiven Dauerbetrieb [EINSCHÄTZUNG].
- Robustheit: mittel bis niedrig (Testphase, API kann sich ändern, Changelog unzuverlässig).

### 2.3 recht.bund.de (Verkündungsplattform, Bundesgesetzblatt)

- [BELEGT] robots.txt: `Disallow: /SiteGlobals/`, `/de/serviceseiten/`, `/en/serviceseiten/`; `Crawl-delay: 30`; Sitemap `https://www.recht.bund.de/XMLSitemaps/Sitemap_Index.xml`.
- [BELEGT] RSS-Feeds (Pfad `/rss/feeds/`, nicht gesperrt):
  - BGBl. I: `https://www.recht.bund.de/rss/feeds/rss_bgbl-1.xml?nn=211452`
  - BGBl. II: `https://www.recht.bund.de/rss/feeds/rss_bgbl-2.xml?nn=211452`
  - I+II: `https://www.recht.bund.de/rss/feeds/rss_bgbl-1-2.xml?nn=211452`
- [BELEGT] Feed BGBl. I: 500 Einträge (23.10.2025 bis 26.11.2026), `ttl` 60, Namespace `xmlns:meta="http://recht.bund.de/rss/meta"`. Elemente je `item`:
  `title`, `link` (ELI, z. B. `https://www.recht.bund.de/eli/bund/bgbl-1/2026/355`), `pubDate` (Datum `2026-11-25`, kein RFC-822), `description` (leer), `meta:shortTitle`, `meta:amtliche-abkuerzung` (in allen 500 Einträgen leer), `meta:typ` (Gesetz/Verordnung), `meta:initiant`, `meta:ausfertigung`, `meta:fundstelle` („BGBl. 2026 I Nr. 355 vom 25.11.2026"), `meta:nummer`, `meta:jahr`, `meta:bgbl`, `meta:hinweis`, `meta:fna` (z. B. „206-9; 900-17; 752-6"), `meta:sachgebiet`, `meta:gesta` (z. B. „B046").
- [BELEGT] Auffälligkeit: `meta:ausfertigung` entspricht dem Verkündungsdatum, nicht dem Ausfertigungsdatum. Beispiel BGBl. 2026 I Nr. 354: Feed `2026-11-25`, DIP `ausfertigungsdatum 2026-11-20`, `verkuendungsdatum 2026-11-25`. Für Ausfertigungsdaten nicht verwenden.
- [BELEGT] Verknüpfbarkeit:
  - `meta:gesta` = GESTA-Ordnungsnummer in der DIP-API. Beispiel: D055 = DIP-Vorgang 338786 = BGBl. 2026 I Nr. 354.
  - `meta:fna` enthält FNA-Nummern betroffener Gesetze. Beispiel: Nr. 355 enthält 206-9 und hat laut GII das BSIG geändert. Nr. 307 enthält 611-1 und hat das EStG geändert. Nr. 320 enthält 610-1-3 und hat die AO geändert.
  - Die GII-XML enthält **keine** FNA-Nummer. Die Zuordnung FNA zu Slug muss also gepflegt werden [ANNAHME: einmalig manuell oder über NeuRIS-Metadaten].
- [BELEGT] Seite „Datenabruf": ELI-Permalinks `https://www.recht.bund.de/eli/bund/BGBl-1/{Jahr}/{Nr}`. Dokument `…/regelungstext.pdf?__blob=publicationFile`, ZIP `…/?view=zipdownload`. Neue Ausgaben lassen sich laut Seite über den Response-Code erkennen. Newsletter per E-Mail (Formular, nicht genutzt). Format der Verkündung: PDF.
- [BELEGT] Lizenz: In Impressum und Nutzungshinweisen wurde keine Aussage zur Weiterverwendung gefunden. Der RSS-Kanal enthält `<copyright>Copyright by Bundesministerium der Justiz</copyright>`.
- **Bewertung: zulässig** für Feed-Auswertung, Metadaten und Verlinkung [EINSCHÄTZUNG]. Die verkündeten Gesetzestexte sind amtliche Werke nach § 5 Abs. 1 UrhG. Am Copyright-Vermerk für die Feed-Metadaten bleibt ein Restzweifel, deshalb nur Fakten übernehmen und verlinken.
- Robustheit: hoch (Government Site Builder, stabile ELI-URLs). `Crawl-delay: 30` beachten.

---

## 3. EU-Recht (EUR-Lex, CELLAR)

- [BELEGT] **eur-lex.europa.eu blockt Nicht-Browser-Clients.** Für `robots.txt`, Hilfeseiten und Dokumentseiten (z. B. `legal-content/DE/ALL/?uri=CELEX:32016R0679`) kam `HTTP 202`, `x-amzn-waf-action: challenge`, leerer Body. **robots.txt von EUR-Lex konnte deshalb nicht gelesen werden.** Ein Abruf über ein Fetch-Werkzeug blieb ebenfalls leer.
- [BELEGT] **RSS ist nicht geblockt:**
  - `https://eur-lex.europa.eu/EN/display-feed.rss?rssId=162`: Titel „1 - All Parliament and Council legislation", 100 Einträge.
  - `https://eur-lex.europa.eu/EN/display-feed.rss?rssId=222`: Titel „5 - Acts of the Official Journal L", 100 Einträge.
  - `/DE/…` antwortet ebenfalls mit 200.
  - Elemente: `title` („CELEX:32026R2534: Regulation (EU) …"), `link` (`…/legal-content/AUTO/?uri=CELEX:…`), `guid` (`…?uri=CELLAR:{uuid}`), `pubDate`, `category` („Lex Alerts"), `dc:creator`, `description` (z. B. Hinweis auf Berichtigung).
  - Weitere `rssId`-Werte stehen auf der Hilfeseite „predefined RSS", die wegen der WAF nicht lesbar war [OFFEN].
- [BELEGT-SUCHE] Persönliche RSS-Feeds (gespeicherte Suchen) erfordern ein registriertes, angemeldetes EUR-Lex-Konto.
- [BELEGT-SUCHE] EUR-Lex-Webservice: SOAP, „freely available after registration", Tageslimit für Aufrufe, kann keine Dokumentdateien direkt herunterladen. Handbuch: `https://eur-lex.europa.eu/content/tools/webservices/SearchWebServiceUserManual_v2.01.pdf` (nicht abgerufen, WAF).
- [BELEGT] **CELLAR SPARQL**: `https://publications.europa.eu/webapi/rdf/sparql` (GET, `Accept: application/sparql-results+json`), ohne Key. robots.txt von publications.europa.eu verweist auf die von op.europa.eu (`Allow: /`, gesperrt u. a. `*requestAction=rdf`, `/webdav/*`). Der SPARQL-Pfad ist nicht gesperrt.
- [BELEGT] **CELLAR REST / Content Negotiation**: `http://publications.europa.eu/resource/celex/32016R0679` mit `Accept: application/xml;notice=object` → 303 auf `…/resource/cellar/3e485e15-11bd-11e6-ba9a-01aa75ed71a1.0004/xml/object`. Volltext z. B. über `Accept: application/xhtml+xml` (getestet mit 32011D0833).

### Wie erkennt man Änderungen der DSGVO? [BELEGT, Abfragen vom 29.11.2026]

Abfrage 1, konsolidierte Fassungen. Konsolidierungen haben CELEX `0YYYYTNNNN-YYYYMMDD`; ein neues Datumssuffix bedeutet eine neue Konsolidierung.

```sparql
PREFIX cdm: <http://publications.europa.eu/ontology/cdm#>
SELECT DISTINCT ?celex ?date WHERE {
  ?w cdm:resource_legal_id_celex ?celex .
  FILTER(STRSTARTS(STR(?celex), "02016R0679"))
  OPTIONAL { ?w cdm:work_date_document ?date }
} ORDER BY ?celex
```

Ergebnis: nur `02016R0679-20160504`.

Abfrage 2, Änderungs-, Berichtigungs- und Aufhebungsakte:

```sparql
PREFIX cdm: <http://publications.europa.eu/ontology/cdm#>
SELECT DISTINCT ?p ?celex WHERE {
  ?gdpr cdm:resource_legal_id_celex "32016R0679"^^<http://www.w3.org/2001/XMLSchema#string> .
  ?x ?p ?gdpr . ?x cdm:resource_legal_id_celex ?celex .
  FILTER(?p IN (cdm:resource_legal_amends_resource_legal, cdm:resource_legal_corrects_resource_legal,
                cdm:act_consolidated_consolidates_resource_legal, cdm:resource_legal_repeals_resource_legal))
}
```

Ergebnis: Berichtigungen `32016R0679R(01)`, `R(02)`, `R(03)`, Konsolidierung `02016R0679-20160504` (zusätzlich `01995L0046-20180525`). **Kein `amends`-Treffer.**

Werkmetadaten der DSGVO in CELLAR:

- `resource_legal_in-force = 1`
- `resource_legal_date_entry-into-force = 2016-05-24` und `2018-05-25`
- `resource_legal_date_end-of-validity = 9999-12-31`
- `resource_legal_eli = http://data.europa.eu/eli/reg/2016/679/oj`
- `lastModificationDate = 2024-12-31T20:10:26.804+01:00`

[OFFEN] Laufende Änderungs*vorschläge* (z. B. ein Omnibus-Vorschlag der Kommission) erscheinen nicht als `amends`. Dafür wären die Verfahrensdaten (EUR-Lex-Procedure / Legislative Observatory) nötig. Das wurde nicht geprüft.

### Lizenz

- [BELEGT] Beschluss 2011/833/EU (über CELLAR im Wortlaut gelesen), Art. 4: Dokumente stehen „für kommerzielle oder nichtkommerzielle Zwecke", „gebührenfrei" und „ohne Einzelbeantragung" zur Weiterverwendung bereit. Art. 6 erlaubt Bedingungen wie Quellenangabe, keine Sinnverzerrung und Haftungsausschluss. Der Beschluss gilt für **Kommissions**dokumente.
- [BELEGT] Rechtlicher Hinweis der Kommission ([commission.europa.eu/legal-notice_en](https://commission.europa.eu/legal-notice_en)): Umsetzung durch 2011/833/EU, Inhalte unter CC BY 4.0, „unless otherwise indicated".
- [BELEGT] Publications Office ([Copyright-Seite](https://op.europa.eu/en/web/about-us/legal-notices/publications-office-of-the-european-union-copyright)): Für EUR-Lex gelten dessen eigene Copyright-Hinweise. Für Nutzungsbedingungen von **CELLAR** wird auf eine Kontaktadresse verwiesen, eine Lizenz wird dort nicht genannt.
- [BELEGT-SUCHE] Der rechtliche Hinweis von EUR-Lex (rumänische und ungarische Sprachfassung im Suchauszug) besagt: EUR-Lex-Metadaten sind unter **CC0 1.0** gemeinfrei gewidmet. Daten sind „free of charge, subject to copyright conditions" weiterverwendbar.
- **Bewertung: zulässig** für Metadaten, Verlinkung und Änderungserkennung [EINSCHÄTZUNG]. Für die Übernahme von Volltexten Quellenangabe und den Hinweis „nur die im Amtsblatt veröffentlichten Fassungen sind verbindlich" vorsehen. Den genauen EUR-Lex-Lizenztext hat ein Mensch im Browser zu bestätigen [OFFEN].
- Robustheit:
  - RSS und SPARQL: mittel bis hoch (offiziell, stabil, ohne Key). SPARQL-Antwortzeiten wurden nicht gemessen.
  - HTML-Scraping von eur-lex.europa.eu: **nicht möglich, ohne Bot-Abwehr zu umgehen. Nicht tun.**
  - Die 52 `quelle_url` auf eur-lex.europa.eu in `regulations.json` sind als Links für Menschen unproblematisch. Ein automatischer Link-Check bekommt aber 202 statt 200 und muss das gesondert behandeln.

---

## 4. Bundestag: DIP-API (laufende Gesetzgebung)

- [BELEGT] Basis-URL `https://search.dip.bundestag.de/api/v1`.
  - OpenAPI: `https://search.dip.bundestag.de/api/v1/openapi.yaml` (Version „1.5", `termsOfService: https://dip.bundestag.de/%C3%BCber-dip/nutzungsbedingungen`). Swagger-UI unter `/api/v1/swagger-ui/`.
  - Ressourcen: `/vorgang`, `/vorgangsposition`, `/drucksache`, `/drucksache-text`, `/plenarprotokoll`, `/plenarprotokoll-text`, `/aktivitaet`, `/person`, jeweils auch `/{id}`.
- [BELEGT] **API-Key-Pflicht.** Laut [Nutzungsbedingungen (PDF, 27.02.2023)](https://dip.bundestag.de/documents/nutzungsbedingungen_dip.pdf) Nr. 3 gibt es einen „öffentlich frei zugänglichen API-Schlüssel mit befristeter Geltungsdauer", der ohne Registrierung auf der [API-Hilfeseite](https://dip.bundestag.de/%C3%BCber-dip/hilfe/api) steht. Am Abrufdatum war er laut Hilfeseite „zunächst bis Ende Mai 2027 gültig". Er kann bei Überlastung kurzfristig ausgetauscht werden. Ein persönlicher Key (10 Jahre) ist per E-Mail erhältlich (nicht beantragt).
  - [EMPFEHLUNG] Key nicht im Code hart hinterlegen, sondern als Secret (`DIP_API_KEY`) mit Ablaufdatum führen. Keine Schlüssel aus dem Frontend-JavaScript der DIP-Seite verwenden, nur den öffentlich bekanntgegebenen.
- [BELEGT] Technik laut [Kurzdokumentation](https://dip.bundestag.de/documents/informationsblatt_zur_dip_api.pdf):
  - Höchstens 25 gleichzeitige Anfragen, 100 Entitäten pro Seite, Paginierung per `cursor`.
  - `f.aktualisiert.start` für Änderungen. Etwa 15 Minuten Verzug, deshalb Abfrageintervalle überlappen lassen.
  - Header `Authorization: ApiKey …` oder Parameter `apikey`. Formate JSON oder XML.
- [BELEGT] Testabruf `vorgang?f.vorgangstyp=Gesetzgebung&f.aktualisiert.start=2026-11-25T00:00:00` → 26 Treffer.
  - Felder je Vorgang: `id`, `typ`, `beratungsstand` (z. B. „Überwiesen", „Verabschiedet", „Verkündet"), `vorgangstyp`, `wahlperiode`, `initiative`, `datum`, `aktualisiert`, `titel`, `abstract`, `sachgebiet`, `deskriptor[]` (`name`, `typ` z. B. „Rechtsmaterialien", `fundstelle`), `gesta`, `zustimmungsbeduerftigkeit`, `kom`, `ratsdok`, `verkuendung[]`, `inkrafttreten[]` (`datum`, `erlaeuterung`).
  - `verkuendung[]` enthält `jahrgang`, `heftnummer`, `ausfertigungsdatum`, `verkuendungsdatum`, `pdf_url` (Link auf recht.bund.de), `fundstelle`.
- [BELEGT] Filter `f.deskriptor=Arbeitszeitgesetz&f.vorgangstyp=Gesetzgebung` → 26 Vorgänge (die ersten Treffer aus WP 20 und 19). Mit `f.wahlperiode=21` → 0 Treffer am Abrufdatum. Die Deskriptoren vom Typ „Rechtsmaterialien" benennen betroffene Gesetze und eignen sich zum Abgleich mit der Beobachtungsliste.
- [BELEGT] Weiterverwendung laut Nutzungsbedingungen Nr. 4 b bis d:
  - Über die API bereitgestellte Daten „dürfen umfassend in jeglicher Form genutzt und weiterverarbeitet werden".
  - Weitergabe nur mit Quellenangabe „Deutscher Bundestag/Bundesrat – DIP". Änderungen sind kenntlich zu machen.
  - Bei kommerzieller Nutzung ist ein Hinweis mit Link auf dip.bundestag.de nötig, dass die Daten dort kostenfrei verfügbar sind.
  - Nr. 5 verbietet sinnentstellende oder herabwürdigende Nutzung.
- [BELEGT] `https://dip.bundestag.de/robots.txt` liefert die HTML-Single-Page-App, also keine echte robots.txt. Laut Nr. 3 ist für maschinelle Zugriffe ausdrücklich die API zu nutzen.
- **Bewertung: zulässig** (ausdrücklich geregelt; Quellenangabe und Hinweis einbauen) [EINSCHÄTZUNG]. Robustheit hoch. Risiko: Austausch des öffentlichen Keys, deshalb Key-Ablauf überwachen.

---

## 5. Förderprogramme

### 5.1 Förderdatenbank des Bundes (foerderdatenbank.de, BMWE)

- [BELEGT] robots.txt: `User-agent: *` / `Disallow: /FDB/SiteGlobals/` / `Crawl-delay: 30`.
- [BELEGT] **Bot-Abwehr:** Ab dem zweiten bis dritten Abruf leitet der Server (`server: rdwr`) per 302 auf `validate.perfdrive.com` (Radware Bot Manager) um. Im Browser erschien danach eine Seite „Radware Captcha Page" mit CAPTCHA. Abgebrochen, nicht umgangen.
- [BELEGT] [Impressum](https://www.foerderdatenbank.de/FDB/DE/Meta/Impressum/impressum.html):
  - Verantwortlich ist das BMWE (Referat ZB3). Redaktion: moysies & partners GmbH (`foerderdatenbank@moysies.de`). Realisierung und Betrieb: ]init[ AG.
  - Abschnitt „CC-Lizenzierung": „Soweit nicht anders gekennzeichnet, stehen die Texte auf dieser Seite unter einer Creative Commons Namensnennung - Keine Bearbeitung 4.0 Deutschland Lizenz."
  - Rechtliche Hinweise: keine Gewähr; maßgeblich sind die Angaben der fördergebenden Stellen.
- [BELEGT-SUCHE] RSS: Laut Suchauszug der RSS-Seite gibt es Feeds „aktuelle Förderprogramme" und „aktuelle Pressemitteilungen" (RSS 2.0). Die Feed-URL `https://www.foerderdatenbank.de/FDB/DE/Service/RSS/Functions/foerderprogram_rssnewsfeed.xml` stammt nur aus einem Feed-Verzeichnis eines Dritten. **Nicht verifiziert** (CAPTCHA) [OFFEN].
- [OFFEN] Open-Data-Export oder API: nicht gefunden. Die RSS-Seite und die Benutzerhinweise waren wegen des CAPTCHAs nicht lesbar.
- **Bewertung: unklar bis nicht zulässig für den bestehenden Scraper** [EINSCHÄTZUNG]:
  - CC BY-ND erlaubt Vervielfältigung mit Namensnennung, aber keine Weitergabe bearbeiteter Texte. Gekürzte oder umformulierte Programmbeschreibungen wären problematisch, sofern sie als Bearbeitung gelten.
  - Reine Fakten (Name, Förderer, Förderart, Gebiet, Link) sind urheberrechtlich nicht geschützt. Die systematische Übernahme wesentlicher Teile der Datenbank kann aber das Datenbankherstellerrecht (§ 87b UrhG) berühren.
  - Die Bot-Abwehr signalisiert, dass automatisierte Abrufe unerwünscht sind.
  - Die Angabe „4.0 Deutschland" ist ungewöhnlich (für CC 4.0 gibt es keine Länderversionen) [OFFEN: welche Lizenzfassung gemeint ist].
- Robustheit: **niedrig** für automatisierte Abrufe (Radware).

**Entwurf einer Anfrage an die Betreiber** (nur Entwurf, nicht versendet; Empfänger laut Impressum: Redaktion `foerderdatenbank@moysies.de`, in Kopie das verantwortliche Referat im BMWE):

> Betreff: Anfrage zur Weiterverwendung von Daten der Förderdatenbank des Bundes
>
> Sehr geehrte Damen und Herren,
>
> wir entwickeln [Projektname], ein Informationsangebot für kleine und mittlere Unternehmen, das relevante Förderprogramme anhand eines Unternehmensprofils anzeigt und auf die jeweilige Originalquelle verlinkt. Die Förderdatenbank des Bundes ist dafür die maßgebliche Referenz. Bevor wir sie in irgendeiner Form automatisiert nutzen, möchten wir die Bedingungen mit Ihnen klären:
>
> 1. Dürfen wir den RSS-Feed „aktuelle Förderprogramme" automatisiert abrufen (z. B. einmal täglich), um auf neue oder geänderte Programme hingewiesen zu werden?
> 2. Dürfen wir aus den Programmseiten Faktenangaben (Programmname, Fördergeber, Förderart, Fördergebiet, Zielgruppe, Link zur Detailseite) übernehmen und in unserer Anwendung mit Quellenangabe und Link anzeigen? Gilt die im Impressum genannte Lizenz CC BY-ND 4.0 auch für die Datenbank als solche, und welche Lizenzfassung ist gemeint?
> 3. Gibt es einen offiziellen Export (z. B. CSV/XML/JSON) oder eine Schnittstelle, die wir stattdessen nutzen sollten?
> 4. Falls automatisierte Abrufe erlaubt sind: Mit welcher Häufigkeit und mit welcher Kennung (User-Agent) sollen wir zugreifen, damit unsere Abrufe von Ihrer Bot-Abwehr nicht als Missbrauch gewertet werden?
> 5. Welche Form der Quellenangabe wünschen Sie?
>
> Wir übernehmen keine Texte wörtlich ohne Ihre Zustimmung, verlinken immer auf die Originalseite und weisen darauf hin, dass allein die Angaben der fördergebenden Stellen maßgeblich sind.
>
> Mit freundlichen Grüßen
> [Name, Funktion, Kontakt]

### 5.2 KfW

- [BELEGT] robots.txt: kein Crawl-delay. Gesperrt u. a. `/Tools/`, `/inlandsfoerderung/Tools/`, `/inlandsfoerderung/Formulare/`, `/inlandsfoerderung/Allgemeine-Seiten/`, `/Technische-Seiten/`, `/zinsen/`. Sitemaps u. a. `https://www.kfw.de/inlandsfoerderung/Technische-Seiten/Sitemap-XML.xml`.
- [BELEGT] Öffentliche RSS-Feeds (Seite [RSS-Feed](https://www.kfw.de/%C3%9Cber-die-KfW/Newsroom/Pressematerial/Newsdienste/RSS-Feed/)):
  - `https://www.kfw.de/Über-die-KfW/Service/KfW-Newsdienste/RSS-Feed/Pressemitteilungen-der-KfW-Bankengruppe.xml` (10 Einträge, `pubDate` vorhanden, `description` leer, relative Links)
  - `…/Aktuelle-Meldungen-aus-der-KfW-Bankengruppe.xml`
  - `…/Aktuelle-Meldungen-aus-dem-Bereich-Research.xml`
  - Die Seite nennt zusätzlich veraltete Adressen (`/kfw/de/KfW-Konzern/Medien/RssPressDe.xml`).
- [BELEGT] Die „KfW-Information" (Änderungen bei Förderprodukten) hat einen RSS-Feed. Dessen Seite leitet aber auf den **Login des Partnerportals** um (`/partner/KfW-Partnerportal/Anmelden/`). Nicht öffentlich, nicht nutzbar.
- [OFFEN] Nutzungsbedingungen der KfW-Website wurden nicht geprüft.
- **Bewertung:** Feed-Abruf für Hinweise [EINSCHÄTZUNG] **zulässig** (zum Abonnieren angeboten). Inhaltsübernahme **unklar**. Robustheit mittel: Presse-RSS meldet Konditionsänderungen nicht systematisch.

### 5.3 BAFA

- [BELEGT] `https://www.bafa.de/robots.txt` → 404 (keine Einschränkungen).
- [BELEGT] RSS: `https://www.bafa.de/DE/Service/RSSNewsfeed/_functions/rssnewsfeed.xml`. Nur **3 Einträge**, **ohne `pubDate`**. Die Kanal-Metadaten sind Platzhalter der Standardlösung („Standardlösung RSS-Newsfeed", `editor@BAFA.domain.example`). Newsletter: `https://www.bafa.de/DE/Service/Newsletter/newsletter_node.html`.
- **Bewertung: zulässig** als Hinweisquelle [EINSCHÄTZUNG]. Robustheit niedrig (wenige Einträge, kein Datum).

### 5.4 BMWE (bundeswirtschaftsministerium.de)

- [BELEGT] `www.bmwk.de` leitet per 301 auf `www.bundeswirtschaftsministerium.de` um. Dort liefert `/robots.txt` 404 (HTML-Fehlerseite).
- [BELEGT] Die RSS-Übersicht `https://www.bundeswirtschaftsministerium.de/Navigation/DE/Service/RSS-Newsfeed/rss-newsfeed.html` lieferte „Radware Page – Verifying your browser". Bot-Abwehr wie bei der Förderdatenbank. Die Content-Security-Policy der Seite nennt `validate.perfdrive.com`.
- [BELEGT-SUCHE] Laut Suchauszug gibt es Feeds zu Pressemitteilungen, „BMWE kompakt", Ausschreibungen und Themen. Konkrete Feed-URLs sind **nicht verifiziert** [OFFEN].
- Bewertung: unklar. Robustheit niedrig (Bot-Abwehr). Die 4 `antrag_url` auf `www.bmwk.de` landen beim automatischen Abruf nach der Weiterleitung bei der Radware-Prüfung (Abschnitt 8).

### 5.5 EU Funding & Tenders Portal

- [BELEGT] Doku-Seite [APIs](https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/support/apis) (JavaScript-Seite):
  - Öffentliche REST-API, Endpunkt `https://api.tech.ec.europa.eu/search-api/prod/rest/search?apiKey=SEDIA&text=***` (POST, Suchkriterien als JSON im Form-Feld `query`). Facetten unter `…/rest/facet?apiKey=SEDIA&text=***`.
  - `apiKey=SEDIA` ist ein in der Doku öffentlich genannter Wert. Keine Registrierung.
  - Statuscodes: `31094501` (forthcoming), `31094502` (open), `31094503` (closed). Typen u. a. `0` Tender, `1`/`2`/`8` Grants, `6` Grant Updates.
- [BELEGT] Testabruf (offene und kommende Grants, `pageSize=2`) → HTTP 200, `totalResults: 1243`.
  - Antwortfelder: `results[].metadata` mit u. a. `identifier`, `title`, `callTitle`, `status`, `startDate`, `deadlineDate`, `deadlineModel`, `frameworkProgramme`, `programmePeriod`, `budget`, `description`, `type`, `url`.
  - Beispiel: `DIGITAL-ECCC-2024-DEPLOY-NCC-06-MS-COORDINATION`, `deadlineDate 2026-06-28T22:59:00.000+0000`.
- [BELEGT] robots.txt von ec.europa.eu sperrt den Portalpfad nicht (geprüft auf „funding", „tender"). `api.tech.ec.europa.eu/robots.txt` liefert 404.
- [BELEGT] Rechtlicher Hinweis der Kommission: CC BY 4.0, Beschluss 2011/833/EU (siehe Abschnitt 3). Ein portaleigener Hinweis wurde nicht geprüft [OFFEN].
- **Bewertung: zulässig** [EINSCHÄTZUNG]. Robustheit mittel: Referenzcodes statt Klartext, Doku empfiehlt das Kopieren von Queries aus den Browser-Entwicklerwerkzeugen. EU-Calls sind für typische KMU nur begrenzt relevant.

### 5.6 Landesförderinstitute (Stichprobe: nur Startseiten geprüft)

| Institut | Startseite | robots.txt | RSS auf Startseite | Newsletter |
|---|---|---|---|---|
| NRW.BANK | 200 | 200 | nicht gefunden | nicht verlinkt |
| L-Bank | 200 | 200 | nicht gefunden | nicht verlinkt |
| LfA Förderbank Bayern | 200 | 302 | nicht gefunden | nicht verlinkt |
| IBB | 200 | 200 | nicht gefunden | `/de/newsletter/newsletter.html` |
| SAB | **500** | 301 | – | – |
| NBank | 200 | 200 | nicht gefunden | `/Service/Newsletter/` |
| IFB Hamburg | 200 | 200 | nicht gefunden | `/newsletter` |
| WIBank | 200 | 404 | nicht gefunden | nicht verlinkt |
| ISB RLP | 200 | 301 | nicht gefunden | `/service/newsletter.html` |
| Thüringer Aufbaubank | 200 | 200 | nicht gefunden | `/kontakt/newsletter` |

[BELEGT] für die Tabelle. [ANNAHME] Tiefer liegende RSS-Angebote sind nicht ausgeschlossen. Newsletter erfordern eine E-Mail-Anmeldung und wurden nicht genutzt. **Keine maschinenlesbare Quelle gefunden.** Landesprogramme bleiben manuelle Pflege mit automatischem Link-Check.

---

## 6. Fristen und Pflichten-Änderungen (Behörden)

| Quelle | Maschinenlesbar | robots.txt (relevant) | Bewertung |
|---|---|---|---|
| BSI | [BELEGT] RSS-Übersicht `https://www.bsi.bund.de/DE/Service-Navi/Abonnements/RSS/rss_node.html`. Feed „Presse-, Kurzmitteilungen und Veranstaltungshinweise": `https://www.bsi.bund.de/SiteGlobals/Functions/RSSFeed/RSSNewsfeed/RSSNewsfeed_Presse_Veranstaltungen.xml` (40 Einträge, neuester 26.11.2026). Weitere Feeds u. a. CERT-Bund-Kurzinfos, Produktzertifizierung. **Kein eigener NIS2-Feed.** | `Disallow: /SiteGlobals/`, `Crawl-delay: 10`. **Feeds liegen unter dem gesperrten Pfad.** | Hinweisquelle; unklar (s. u.) |
| BfDI | [BELEGT] `https://www.bfdi.bund.de/SiteGlobals/Functions/RSSFeed/Allgemein/rssnewsfeed.xml?nn=252136` (30 Einträge, neuester 27.11.2026). Newsletter vorhanden. | `Disallow: /SiteGlobals/`, `/DE/Service/`; `Crawl-delay: 30` | Hinweisquelle; unklar |
| Datenschutzkonferenz | [BELEGT] `https://www.datenschutzkonferenz-online.de/rss.xml` (8 Einträge, neuester 26.11.2026) | keine robots.txt (404) | zulässig; Hinweisquelle |
| BMAS | [BELEGT] `https://www.bmas.de/SiteGlobals/Functions/RSSFeed/DE/RSSNewsfeed/RSSNewsfeed.xml` (30 Einträge, neuester 27.11.2026) | `Disallow: */SiteGlobals`, `Disallow: /*?*`, `Crawl-delay: 180` | Hinweisquelle; unklar |
| BMF | [BELEGT] RSS-Übersicht `https://www.bundesfinanzministerium.de/Web/DE/Service/Abonnements/Rss/rss.html`. Feed „Steuern": `https://www.bundesfinanzministerium.de/SiteGlobals/Functions/RSSFeed/DE/Steuern/RSSSteuern.xml` (20 Einträge, z. B. „Anwendung neuer BFH-Entscheidungen", 26.11.2026). Weitere: Aktuelles, Pressemitteilungen, Zoll u. a. | `Disallow: */SiteGlobals`, `Crawl-delay: 180` | Hinweisquelle; unklar |
| Bundesanzeiger | [BELEGT] Nur E-Mail: Newsletter „Veröffentlichungen Amtlicher Teil" und kostenloser „Info-Dienst" (`https://www.bundesanzeiger.de/pub/de/howto-newsletter`). Kein RSS und keine API gefunden. | gesperrt nur `/nlp`, `/construction_page.html` und einzelne Bots | Nicht automatisierbar ohne E-Mail-Abo |
| Unternehmensregister | [BELEGT] Erwähnte „Schnittstelle (Webservice)" dient der **Übermittlung** (Einreichung), nicht dem Abruf. Kein Abruf-Angebot gefunden. | `Disallow: /de/suche`, `/de/veroeffentlichung`, `/de/registerinformationen` u. a. | Nicht automatisieren |

[EINSCHÄTZUNG] zum robots.txt-Konflikt bei Government-Site-Builder-Seiten (BSI, BfDI, BMAS, BMF, BAFA, recht.bund.de): Die Behörden bieten die Feeds ausdrücklich zum Abonnieren an, legen sie aber unter `/SiteGlobals/` ab, das robots.txt für alle User-Agents sperrt. Feed-Reader beachten robots.txt üblicherweise nicht, weil ein Abo eine nutzergesteuerte Einzelabfrage ist. Für einen automatisierten Dienst ist die Lage aber **unklar**.

Konservativ: höchstens einmal täglich abrufen, Crawl-delay einhalten, mit eindeutigem User-Agent und Kontaktadresse. Im Zweifel bei der Behörde nachfragen oder nur mit einem Menschen im Prozess (Feed im Reader des Redakteurs).

Zu den Steuerfristen [EINSCHÄTZUNG]: Fristen selbst stehen im Gesetz (AO, EStG, UStG). Diese sind über Abschnitt 2 überwachbar. BMF-Schreiben (Feed „Steuern") sind Verwaltungsauffassung und taugen nur als Änderungshinweis.

---

## 7. robots.txt-Übersicht (relevante Regeln)

| Domain | Regeln (Auszug, wörtlich) | Folgen |
|---|---|---|
| www.gesetze-im-internet.de | `User-agent: *` `Disallow:` | Alles erlaubt, kein Crawl-delay |
| www.foerderdatenbank.de | `Disallow: /FDB/SiteGlobals/`, `Crawl-delay: 30` | Zusätzlich Radware-Bot-Manager mit CAPTCHA |
| eur-lex.europa.eu | **nicht abrufbar** (AWS-WAF-Challenge, HTTP 202) | RSS (`display-feed.rss`) erreichbar; Webseiten nicht scrapen |
| publications.europa.eu / op.europa.eu | `Allow: /`, gesperrt u. a. `*requestAction=rdf`, `/webdav/*`, `/*p_p_id=` | SPARQL-Endpunkt erlaubt |
| testphase.rechtsinformationen.bund.de | `Disallow: /` | Widerspricht der API-Doku; klären |
| www.recht.bund.de | `Disallow: /SiteGlobals/`, `/de/serviceseiten/`, `Crawl-delay: 30` | RSS unter `/rss/feeds/` und ELI-Pfade erlaubt |
| dip.bundestag.de | keine echte robots.txt (Single-Page-App) | Nutzungsbedingungen verlangen API-Nutzung |
| www.kfw.de | kein Crawl-delay; u. a. `Disallow: /inlandsfoerderung/Formulare/`, `/zinsen/` | Programmseiten erlaubt |
| www.bafa.de, www.bundeswirtschaftsministerium.de | 404 | BMWE mit Radware |
| www.nrwbank.de, www.hk24.de, www.mikromezzaninfonds.de | `User-agent: *` `Disallow: /` | Keine automatisierten Abrufe, auch kein Link-Check |
| www.bmas.de, www.bundesfinanzministerium.de | `Disallow: */SiteGlobals`, `Crawl-delay: 180` (BMAS zusätzlich `Disallow: /*?*`) | RSS-Feeds liegen unter gesperrtem Pfad |
| www.bsi.bund.de, www.bfdi.bund.de | `Disallow: /SiteGlobals/`, Crawl-delay 10 bzw. 30 | RSS-Feeds liegen unter gesperrtem Pfad |

---

## 8. Link-Status-Check `antrag_url` (fundings.json)

[BELEGT] Prüfung am 29.11.2026 aller 283 unterschiedlichen `antrag_url` (364 Programme, 153 Domains) im Stand der Arbeitskopie zu Beginn der Prüfung.

Vorgehen:

- Pro Domain sequenziell, mindestens 3 Sekunden Abstand bzw. Crawl-delay laut robots.txt (gedeckelt auf 60 Sekunden), robots.txt (`User-agent: *`) vorab ausgewertet.
- Erst HEAD, dann alle Nicht-2xx-Ergebnisse erneut per GET mit `curl -L` (bis 8 Weiterleitungen, 25 Sekunden Timeout).
- foerderdatenbank.de (Radware, CAPTCHA) und eur-lex.europa.eu (WAF) bewusst ausgelassen.

**Ergebnis je eindeutiger URL (283)**

| Ergebnis | URLs | betroffene Programme |
|---|---|---|
| 200 OK | 80 | 97 |
| 200 OK, aber nur per GET (HEAD scheitert) | 7 | 7 |
| 404 / 410 nicht gefunden | 142 + 1 | 183 + 1 |
| nicht erreichbar: 7× DNS unbekannt, 8× Timeout, 6× TLS-Fehler (abgelaufen, selbstsigniert, falscher Name), 1× Verbindungsabbruch | 22 | 26 |
| 500 Serverfehler (sab.de 4×, land.nrw 1×) | 5 | 9 |
| 403 verboten (saarland.de 2×, frankfurt.de 1×) | 3 | 4 |
| robots.txt `Disallow: /` (nrwbank.de 4×, hk24.de, mikromezzaninfonds.de) | 6 | 9 |
| Bot-Abwehr Radware (bmwk.de 4×, innovation-beratung-foerderung.de 4×, zim.de 2×, mittelstand-digital.de, gtai.de) | 12 | 14 |
| ausgelassen (foerderdatenbank.de 4×, eur-lex.europa.eu 1×) | 5 | 14 |

**Hindernisse (robots, 403, Bot-Abwehr) und Befunde**

1. **Etwa die Hälfte der Programme (184 von 364) verweist auf eine Seite, die es nicht (mehr) gibt.**
   - Schwerpunkte: KfW 22 von 24 URLs mit 404 (nur die Übersichtsseiten `/inlandsfoerderung/Unternehmen/` und `…/Energie-und-Umwelt/` funktionieren), BAFA 13 von 17, BMBF 10 von 10, BLE 4 von 4, NBank 4 von 4, ILB 4 von 4, wm.baden-wuerttemberg.de 4 von 4.
   - [EINSCHÄTZUNG] Ein Teil der URLs wirkt konstruiert statt kopiert: Für dasselbe KfW-Thema stehen Varianten wie `Gruenden-Nachfolgen` und `Gruenden-und-Nachfolgen` bzw. `Foerderprodukte` und `Finanzierungsangebote` nebeneinander, alle mit 404.
2. **NRW.BANK, hk24.de und mikromezzaninfonds.de sperren per robots.txt alles** (`User-agent: *` / `Disallow: /`). Ein automatischer Link-Check darf dort nicht prüfen. Links nur manuell pflegen.
3. **Radware-Bot-Abwehr bei der BMWE-Familie:** bmwk.de/bundeswirtschaftsministerium.de, innovation-beratung-foerderung.de (go-digital, go-Inno), zim.de, mittelstand-digital.de, gtai.de und foerderdatenbank.de. Automatisierte Prüfungen landen bei `validate.perfdrive.com`. Nicht umgehen; manuell prüfen oder Betreiber fragen.
4. **403 bei saarland.de und frankfurt.de** für den Nicht-Browser-Client. [ANNAHME] Bot-Filter nach User-Agent, nicht notwendigerweise ein toter Link.
5. **Government-Site-Builder-Seiten (BAFA, BMBF/sifo.de, bundesregierung.de) beantworten HEAD mit 303 auf `/error_path/400.html`.** Ein Link-Checker muss dort GET verwenden, sonst meldet er falsch „kaputt".
6. **sab.de liefert für alle vier Pfade 500** (auch die Startseite lieferte am Abrufdatum 500). [ANNAHME] Vorübergehende Störung oder Umbau; erneut prüfen.
7. `www.bmwk.de` leitet auf `www.bundeswirtschaftsministerium.de` um. Links auf die neue Domain umstellen.

[EMPFEHLUNG]

- Den Link-Check als wöchentlichen Job mit genau diesen Regeln betreiben: robots.txt beachten, GET statt HEAD für GSB-Seiten, Bot-Abwehr-Domains ausnehmen, Ergebnis nur als Report bzw. PR.
- Die 184 betroffenen Programme mit `link_status: "defekt"` markieren und im Frontend statt des toten Links die Übersichtsseite des Förderers zeigen.
- Neue Links nur aus der tatsächlich besuchten Seite übernehmen.

<details>
<summary>Liste aller nicht erfolgreich geprüften antrag_url (196)</summary>

**404 nicht gefunden (142)**

- https://isb.de/foerderangebote/
- https://isb.de/foerderangebote/wirtschaft/
- https://mwvlw.rlp.de/foerderung/eulle/
- https://um.baden-wuerttemberg.de/de/energie/foerderung/klimaschutz-plus/
- https://wirtschaft.hessen.de/wirtschaft/forschung-und-entwicklung/loewe
- https://wm.baden-wuerttemberg.de/de/wirtschaft/handel/
- https://wm.baden-wuerttemberg.de/de/wirtschaft/handwerk/
- https://wm.baden-wuerttemberg.de/de/wirtschaft/wirtschaftsfoerderung/foerderprogramme/innovationsgutscheine/
- https://wm.baden-wuerttemberg.de/de/wirtschaft/wirtschaftsfoerderung/foerderprogramme/tourismusfoerderung/
- https://www.arbeitsagentur.de/unternehmen/finanziell/eingliederungszuschuss
- https://www.arbeitsagentur.de/unternehmen/finanziell/foerderung-der-berufsausbildung
- https://www.arbeitsagentur.de/unternehmen/finanziell/foerderung-von-qualifizierung
- https://www.aufbaubank.de/Foerderprogramme/Solar-Invest
- https://www.aufbaubank.de/foerderangebote/
- https://www.aufbaubank.de/foerderangebote/wirtschaft/
- https://www.bab-bremen.de/foerderangebote/
- https://www.bafa.de/DE/Aussenwirtschaft/Aussenwirtschaftsfoerderung/aussenwirtschaftsfoerderung_node.html
- https://www.bafa.de/DE/Aussenwirtschaft/Exportfoerderung/exportfoerderung_node.html
- https://www.bafa.de/DE/Energie/Effiziente_Gebaeude/Bundesfoerderung_Effiziente_Gebaeude/bundesfoerderung_effiziente_gebaeude_node.html
- https://www.bafa.de/DE/Energie/Effiziente_Gebaeude/bundesfoerderung_effiziente_gebaeude_node.html
- https://www.bafa.de/DE/Energie/Effiziente_Waermenetze/effiziente_waermenetze_node.html
- https://www.bafa.de/DE/Energie/Energieberatung/Energieberatung_Mittelstand/energieberatung_mittelstand_node.html
- https://www.bafa.de/DE/Energie/Energieeffizienz/Abwaerme/abwaerme_node.html
- https://www.bafa.de/DE/Energie/Energieeffizienz/Energieeffizienz_in_der_Wirtschaft/Querschnittstechnologien/querschnittstechnologien_node.html
- https://www.bafa.de/DE/Energie/Heizen_mit_Erneuerbaren_Energien/Biomasse/biomasse_node.html
- https://www.bafa.de/DE/Energie/Verkehr/abgasnachristung.html
- https://www.bafa.de/DE/Energie/Verkehr/busfoerderung.html
- https://www.bafa.de/DE/Energie/Waerme/Waermepumpen/waermepumpen_node.html
- https://www.bafa.de/DE/Wirtschaft/Beratung_Finanzierung/Transformationsberatung/transformationsberatung_node.html
- https://www.bayernlabo.de/foerderprodukte/modernisierung/
- https://www.berlin.de/sen/bjf/foerderung/
- https://www.berlin.de/sen/wirtschaft/energie/foerderung/solarplus/
- https://www.bertelsmann-stiftung.de/foerderung/
- https://www.ble.de/DE/Foerderung/AFP/agrarinvestitionsfoerderung_node.html
- https://www.ble.de/DE/Foerderung/EIP-Agri/eip-agri_node.html
- https://www.ble.de/DE/Foerderung/Fischerei-Aquakultur/EMFF/emff_node.html
- https://www.ble.de/DE/Foerderung/Tierwohl/tierwohl_node.html
- https://www.bmbf.de/bmbf/de/forschung/grundlagenforschung/kmu-innovativ/kmu-innovativ_node.html
- https://www.bmbf.de/de/berufsbildung-374.html
- https://www.bmbf.de/de/ernaehrung-und-lebensmittel-5840.html
- https://www.bmbf.de/de/ikt-2020-5839.html
- https://www.bmbf.de/de/kmu-innovativ-306.html
- https://www.bmbf.de/de/kreislaufwirtschaft-5838.html
- https://www.bmbf.de/de/pflege-5836.html
- https://www.bmbf.de/de/quantentechnologien-5831.html
- https://www.bmbf.de/de/soziale-innovationen-5840.html
- https://www.bmbf.de/de/validierung-des-technologischen-und-gesellschaftlichen-innovationspotenzials-wissenschaftlicher-2129.html
- https://www.bmdv.bund.de/SharedDocs/DE/Artikel/DG/foerderung-drohnen.html
- https://www.bmdv.bund.de/SharedDocs/DE/Artikel/StV/radverkehr-foerderung.html
- https://www.bmel.de/DE/themen/laendliche-regionen/foerderung/leader.html
- https://www.bmel.de/DE/themen/laendliche-regionen/tourismus/tourismus_node.html
- https://www.bmel.de/DE/themen/landwirtschaft/eu-agrarpolitik-und-foerderung/direktzahlungen/direktzahlungen_node.html
- https://www.bmel.de/DE/themen/landwirtschaft/foerderung/gemeinschaftsaufgabe-agrarstruktur.html
- https://www.bmel.de/ackerbau
- https://www.bmfsfj.de/bmfsfj/themen/familie/kinderbetreuung/betriebliche-kinderbetreuung
- https://www.bmuv.de/foerderung/e-lastenraeder
- https://www.bmuv.de/foerderung/klimaanpassung
- https://www.bmuv.de/foerderung/plastikvermeidung
- https://www.bmuv.de/foerderung/ressourceneffizienz
- https://www.boeckler.de/foerderung/
- https://www.bundesnetzagentur.de/DE/Sachgebiete/ElektrizitaetundGas/Unternehmen_Institutionen/ErneuerbareEnergien/eeg_node.html
- https://www.bundesregierung.de/breg-de/bundesregierung/bundeskanzleramt/kulturstaatsministerin/kulturfoerderung
- https://www.dbu.de/themen/gruendung/
- https://www.deutscherimkerbund.de/foerderung/
- https://www.digitale-technologien.de/DT/Navigation/DE/ProgrammeProjekte/AktuelleProgramme/KI_Leuchtturm/ki_leuchtturm.html
- https://www.digitale-technologien.de/DT/Navigation/DE/ProgrammeProjekte/AktuelleProgramme/MID/mid.html
- https://www.eba.bund.de/DE/Themen/Foerderung/KombinierterVerkehr/kombinierterverkehr_node.html
- https://www.eba.bund.de/DE/Themen/Infrastruktur/Gleisanschluesse/gleisanschluesse_node.html
- https://www.efre.nrw.de/foerderung/
- https://www.eif.org/what_we_do/guarantees/
- https://www.ffa.de/foerderung.html
- https://www.fnr.de/foerderung/
- https://www.forstbw.de/foerderung/
- https://www.hamburg.de/agrar-umwelt
- https://www.hamburg.de/kulturbehoerde/foerderung/
- https://www.hamburg.de/solarcity
- https://www.hessen-agentur.de/foerdermittel/
- https://www.hlnug.de/themen/landwirtschaft-boden/agrarumweltfoerderung.html
- https://www.hwk-berlin.de/foerderung/
- https://www.ib-sachsen-anhalt.de/foerderprogramme/
- https://www.ib-sachsen-anhalt.de/foerderung/weiterbildung
- https://www.ibb.de/angebote/
- https://www.ibb.de/angebote/innovation/
- https://www.ibb.de/angebote/wirtschaft/
- https://www.ibb.de/de/foerderprogramme/digitalpraemien-berlin.html
- https://www.ifbhh.de/foerderprogramme/profil
- https://www.ifbhh.de/programme/wirtschaft/
- https://www.ilb.de/de/foerderprogramme/
- https://www.ilb.de/de/foerderprogramme/wirtschaft/
- https://www.ilb.de/de/wirtschaft/kredite/gruendung/
- https://www.ilb.de/de/wirtschaft/zuschüsse/gruendung-innovativ-grin/
- https://www.inqa.de/DE/handeln/foerderung/inqa-coaching.html
- https://www.isb.rlp.de/foerderprodukte/beteiligungen/
- https://www.kfw-capital.de/zukunftsfonds/
- https://www.kfw.de/inlandsfoerderung/Privatkunden/Bestandsimmobilie/Foerderprodukte/Altersgerecht-Umbauen-Kredit-(159)/
- https://www.kfw.de/inlandsfoerderung/Privatkunden/Bestandsimmobilie/Foerderprodukte/Bundesfoerderung-fuer-effiziente-Gebaeude-Wohngebaeude-(261)/
- https://www.kfw.de/inlandsfoerderung/Privatkunden/Bestandsimmobilie/Foerderprodukte/Wohnraum-Modernisieren-(124)/
- https://www.kfw.de/inlandsfoerderung/Privatkunden/Neubau/
- https://www.kfw.de/inlandsfoerderung/Privatkunden/Neubau/Foerderprodukte/Energieeffizient-Bauen-Brennstoffzelle-(433)/
- https://www.kfw.de/inlandsfoerderung/Privatkunden/Neubau/Foerderprodukte/Klimafreundlicher-Neubau-(297-298)/
- https://www.kfw.de/inlandsfoerderung/Privatpersonen/Bestandsgebaeude/Finanzierungsangebote/Altersgerecht-Umbauen-Kredit-(159)/
- https://www.kfw.de/inlandsfoerderung/Unternehmen/Energie-und-Umwelt/Finanzierungsangebote/Erneuerbare-Energien-Standard-(270)/
- https://www.kfw.de/inlandsfoerderung/Unternehmen/Energie-und-Umwelt/Finanzierungsangebote/KfW-Energieeffizienzprogramm-Produktionsanlagen-(293-294)/
- https://www.kfw.de/inlandsfoerderung/Unternehmen/Energie-und-Umwelt/Foerderprodukte/Bundesfoerderung-fuer-effiziente-Gebaeude-Nichtwohngebaeude-(263)/
- https://www.kfw.de/inlandsfoerderung/Unternehmen/Energie-und-Umwelt/Foerderprodukte/ERP-Umwelt-und-Energieeffizienzprogramm-(237)/
- https://www.kfw.de/inlandsfoerderung/Unternehmen/Energie-und-Umwelt/Foerderprodukte/ERP-Umwelt-und-Energieeffizienzprogramm-(292)/
- https://www.kfw.de/inlandsfoerderung/Unternehmen/Freie-Berufe/
- https://www.kfw.de/inlandsfoerderung/Unternehmen/Gruenden-Nachfolgen/
- https://www.kfw.de/inlandsfoerderung/Unternehmen/Gruenden-Nachfolgen/Foerderprodukte/ERP-Gruenderkredit-%E2%80%93-StartGeld-(067)/
- https://www.kfw.de/inlandsfoerderung/Unternehmen/Gruenden-Nachfolgen/Foerderprodukte/ERP-Kapital-fuer-Gruendung-(058)/
- https://www.kfw.de/inlandsfoerderung/Unternehmen/Gruenden-und-Nachfolgen/
- https://www.kfw.de/inlandsfoerderung/Unternehmen/Gruenden-und-Nachfolgen/Finanzierungsangebote/ERP-Gruenderkredit-Startgeld-(067)/
- https://www.kfw.de/inlandsfoerderung/Unternehmen/Gruenden-und-Nachfolgen/Finanzierungsangebote/ERP-Gruenderkredit-Universell-(073-074-075-076)/
- https://www.kfw.de/inlandsfoerderung/Unternehmen/Innovation-und-Digitalisierung/
- https://www.kfw.de/inlandsfoerderung/Unternehmen/Innovation-und-Digitalisierung/Foerderprodukte/ERP-Digitalisierungs-und-Innovationskredit-(380-390)/
- https://www.kfw.de/inlandsfoerderung/Unternehmen/Wachsen-und-Investieren/Finanzierungsangebote/KfW-Unternehmerkredit-(037-047)/
- https://www.landwirtschaft-bw.info/pb/MLR.BW,Lde/Startseite/Foerderung/ELR
- https://www.lfa.de/foerderangebote/
- https://www.lfa.de/foerderprogramme/technologie/
- https://www.lsb.nrw/sportentwicklung/sportstaetten/sportstättenfoerderung.html
- https://www.muenchen.de/energie-foerderung
- https://www.nbank.de/Unternehmen/Innovation-und-Digitalisierung/Digitalbonus-Niedersachsen/index.jsp
- https://www.nbank.de/Unternehmen/Tourismus/
- https://www.nbank.de/foerderprogramme/
- https://www.nbank.de/foerderprogramme/innovation/
- https://www.now-gmbh.de/foerderung/nutzfahrzeuge/
- https://www.now-gmbh.de/projektfoerderung/schifffahrt/landstrom/
- https://www.now-gmbh.de/projektfoerderung/wasserstoff/hyland/
- https://www.rentenbank.de/foerderprogramme/
- https://www.schleswig-holstein.de/bildungsurlaub
- https://www.sikb.de/foerderung/
- https://www.smwk.sachsen.de/kulturraeume.html
- https://www.stmwi.bayern.de/foerderung/handwerk/
- https://www.stmwi.bayern.de/foerderung/handwerk/meisterpraemie/
- https://www.vdb-info.de/mitglieder/beteiligungsgesellschaften/
- https://www.vdb-info.de/mitglieder/buergschaftsbanken/
- https://www.verbraucherzentrale.de/foerderung
- https://www.wirtschaft.nrw/tourismus
- https://www.wtsh.de/foerderung/digitalbonus-nord/
- https://www.wtsh.de/foerderung/weiterbildung
- https://www.zdh.de/themen/betriebsfuehrung/foerderung/
- https://www.zdh.de/themen/digitalisierung/

**410 nicht gefunden (1)**

- https://www.stadt-koeln.de/klimaschutz-foerderung

**nicht erreichbar (DNS/Timeout/TLS) (22)**

- https://www.binnenschifffahrt-foerderung.de/
- https://www.bmel.de/DE/themen/laendliche-regionen/eu-foerderung/eler/eler_node.html
- https://www.bmvi.de/DE/Themen/Digitales/Digitale-Logistik/digitale-logistik.html
- https://www.bmvi.de/DE/Themen/Gueterverkehr/Binnenschifffahrt/
- https://www.exportinitiative-energie.de/
- https://www.fachkraefte-sichern.de/
- https://www.gamefunding.de/
- https://www.gruenderland.bayern.de/foerderung/start-zuschuss/
- https://www.gruenderstipendium.de/
- https://www.ha-hessen.de/foerderung/design/
- https://www.interreg-nordsee.eu/
- https://www.ki-in-kmu.de/
- https://www.kompass-weiterbildung.de/
- https://www.lfi-mv.de/foerderung/
- https://www.lfi-mv.de/foerderung/digitalisierung/
- https://www.mbg-bw.de/
- https://www.mikrokreditfonds.de/
- https://www.potentialberatung-nrw.de/
- https://www.signo-deutschland.de/
- https://www.sportverbaende-bw.de/foerderung/
- https://www.startup-bw.de/
- https://www.wirtschaft.nrw.de/wirtschaft/foerderung/rwp

**500 Serverfehler (5)**

- https://www.land.nrw/foerderung/dorferneuerung
- https://www.sab.de/foerderung/gruendung/
- https://www.sab.de/foerderung/unternehmen/gruendung/
- https://www.sab.de/foerderung/unternehmen/land-forstwirtschaft/
- https://www.sab.de/foerderung/wirtschaft/

**403 verboten (3)**

- https://www.frankfurt.de/klimabonus
- https://www.saarland.de/muv/foerderung/streuobst
- https://www.saarland.de/wirtschaft/

**robots.txt sperrt (6)**

- https://www.hk24.de/foerderung/
- https://www.mikromezzaninfonds.de/
- https://www.nrwbank.de/de/foerderangebote/
- https://www.nrwbank.de/de/foerderangebote/gruendungsfoerderung/
- https://www.nrwbank.de/de/foerderangebote/unternehmensfoerderung/
- https://www.nrwbank.de/de/foerderprodukte/nrwbankdirekt.html

**Bot-Abwehr (Radware) (12)**

- https://www.bmwk.de/Redaktion/DE/Artikel/Digitale-Welt/digital-jetzt.html
- https://www.bmwk.de/Redaktion/DE/Artikel/Wirtschaft/wsf.html
- https://www.bmwk.de/Redaktion/DE/Dossier/gemeinschaftsaufgabe-regionale-wirtschaftsfoerderung.html
- https://www.bmwk.de/Redaktion/DE/Dossier/strukturwandel-kohleregionen.html
- https://www.gtai.de/
- https://www.innovation-beratung-foerderung.de/
- https://www.innovation-beratung-foerderung.de/INNO/Navigation/DE/Karten/Beratersuche-go-digital/karte.html
- https://www.innovation-beratung-foerderung.de/INNO/Navigation/DE/go-Inno/go-Inno.html
- https://www.innovation-beratung-foerderung.de/INNO/Navigation/DE/go-digital/go-digital.html
- https://www.mittelstand-digital.de/
- https://www.zim.de/ZIM/Navigation/DE/Foerderung/Kooperationsnetzwerke/kooperationsnetzwerke.html
- https://www.zim.de/ZIM/Navigation/DE/Foerderung/foerderung.html

**uebersprungen (Bot-Abwehr bekannt) (5)**

- https://eur-lex.europa.eu/legal-content/DE/TXT/?uri=CELEX:32023R2831
- https://www.foerderdatenbank.de/
- https://www.foerderdatenbank.de/FDB/Content/DE/Foerderprogramm/Bund/BMWi/boersengang-foerderung.html
- https://www.foerderdatenbank.de/FDB/Content/DE/Foerderprogramm/Bund/BMWi/energieeffizienz-mittelstand.html
- https://www.foerderdatenbank.de/FDB/Content/DE/Foerderprogramm/Bund/BMWi/foerderung-unternehmerischen-know-hows.html

</details>

---

## 9. Empfehlung

### 9.1 Leitprinzip (verbindlich für alle Automatisierungen)

1. Automatisierung erzeugt ausschließlich **Hinweise** (`status: "ungeprueft"`, mit Quelle, Abrufzeitpunkt, Rohwert alt/neu). Ausgabe als Pull Request oder Report, nie als direkter Merge.
2. Kein automatischer Lauf ändert `rechtsgrundlage`, Fristen, Beträge, `gilt_fuer` oder Beschreibungen. Diese Felder ändert nur ein Mensch nach Prüfung des amtlichen Texts.
3. Jede Quelle wird mit eigenem, ehrlichem User-Agent mit Kontakt abgerufen. Crawl-delay und Bot-Abwehr werden respektiert: bei 403, 429, WAF oder CAPTCHA wird die Domain für den Lauf gestoppt und gemeldet, nie umgangen.
4. Bedingte Abrufe (ETag, If-Modified-Since) verwenden. Rohdaten der letzten Abrufe aufbewahren, damit Hinweise nachvollziehbar sind.

### 9.2 Priorisierung

**Priorität 1: automatisiert nutzen**

| Quelle | Zweck | Rhythmus |
|---|---|---|
| gesetze-im-internet.de: `gii-toc.xml` + `{slug}/xml.zip` (nur beobachtete Gesetze) | Rechtsstand-Monitor: `standangabe` vergleichen; Slug-Existenz prüfen | täglich, z. B. 05:00 UTC (TOC wird ca. 02:00 UTC erzeugt; die beobachteten ZIPs wurden meist abends zwischen 19:55 und 21:00 UTC erzeugt) |
| recht.bund.de RSS BGBl. I | Frühwarnung neue Verkündungen (vor Konsolidierung); Abgleich über Titel, `meta:fna`, `meta:gesta` | täglich (Crawl-delay 30 einhalten; ein Abruf pro Lauf) |
| CELLAR SPARQL (EU) | Neue Konsolidierungen, Änderungs- und Berichtigungsakte je CELEX der beobachteten EU-Rechtsakte (DSGVO, ggf. weitere) | wöchentlich |
| Interner Link-Check aller `quelle_url`/`antrag_url` | Tote Links, Umleitungen, verschwundene Slugs | wöchentlich, gedrosselt pro Domain; Bot-Abwehr-Domains ausnehmen |

**Priorität 2: automatisiert als „Änderungshinweis zur manuellen Prüfung"**

| Quelle | Zweck | Rhythmus |
|---|---|---|
| DIP-API (`vorgang`, `f.vorgangstyp=Gesetzgebung`, `f.aktualisiert.start`, Abgleich `deskriptor` mit Beobachtungsliste) | „Gesetzgebungsverfahren läuft" bei betroffenen Pflichten | täglich, Intervalle 15 Min. überlappend |
| EUR-Lex RSS `rssId=162` | Neue EP/Rat-Rechtsakte (Grobfilter) | täglich |
| EU Funding & Tenders Search-API | EU-Calls, nur falls das Tool EU-Programme anzeigt | wöchentlich |
| Datenschutzkonferenz-RSS | neue Beschlüsse und Orientierungshilfen | täglich |

**Priorität 3: nur mit Vorbehalt (robots.txt-Konflikt) oder geringem Nutzen; zunächst als Reader-Abo eines Redakteurs**

BSI-, BfDI-, BMAS- und BMF-RSS (unter `/SiteGlobals/`), KfW-Presse-RSS, BAFA-RSS. Erst nach Klärung (Abschnitt 11) automatisiert, dann höchstens täglich.

**Nicht automatisieren**

- Scraping von **foerderdatenbank.de** und **bundeswirtschaftsministerium.de** (Radware) sowie der **eur-lex.europa.eu-Webseiten** (WAF). Bei der Förderdatenbank zuerst die Anfrage aus 5.1 stellen.
- NeuRIS als Primärquelle (Testphase, robots `Disallow: /`, keine Lizenz gefunden). Beobachten und nach Produktivstart neu bewerten.
- Bundesanzeiger und Unternehmensregister (kein Abrufangebot; Suche per robots gesperrt).
- KfW-Partnerportal (Login).
- Newsletter-Abos per E-Mail automatisch verarbeiten (würde ein Postfach mit Personenbezug erfordern). Wenn gewünscht, liest ein Mensch.
- Jede automatische Übernahme von Beträgen, Zinsen, Fristen oder Fördervoraussetzungen in `fundings.json`.

### 9.3 Skizze Rechtsstand-Monitor (Bundesrecht)

1. **Beobachtungsliste** aus `regulations.json` ableiten: Slug aus `quelle_url` und gegebenenfalls Paragraf (`__5.html` → `§ 5`). Vorher die 38 ungültigen Slugs und 33 reinen Startseiten-Links korrigieren (Abschnitt 10.2).
2. `gii-toc.xml` bedingt laden. Fehlt ein beobachteter Slug → Hinweis „Gesetz abgelöst/umbenannt?", mit Titelsuche im TOC als Vorschlag.
3. Je Slug `xml.zip` bedingt laden (gespeichertes ETag). Bei 304 nichts tun. Bei 200 die erste `<norm>` parsen und die Liste aller `standangabe` (`standtyp` + normalisierter `standkommentar`) hashen.
   - Hash geändert → Hinweis mit altem und neuem Wortlaut.
   - Nur `builddate` geändert → kein Hinweis, nur Log.
4. Optional, für Pflichten mit Paragrafbezug: Text der `<norm>` mit passendem `<enbez>` hashen. Bei Änderung den Diff in den Hinweis aufnehmen.
5. BGBl-Link erzeugen: Regex auf `standkommentar`, z. B. `v\. (\d{1,2})\.(\d{1,2})\.(\d{4}) I Nr\. (\d+[a-z]?)` → `https://www.recht.bund.de/eli/bund/bgbl-1/{Jahr}/{Nr}`. Das gilt ab 2023 (Nummernzählung). Ältere Angaben haben Seitenzahlen (z. B. „I 1762").
6. Frühwarnung: neue Items im recht.bund.de-Feed gegen Gesetzestitel und FNA-Mapping der Beobachtungsliste prüfen. DIP-`gesta` verknüpft mit dem Gesetzgebungsvorgang.
7. Ergebnis: `reports/rechtsstand-YYYY-MM-DD.json` plus Markdown-Zusammenfassung im PR. Im Frontend bei betroffenen Pflichten Banner „Rechtsgrundlage geändert, Darstellung wird geprüft" (das sieht der Plan bereits vor).

---

## 10. Befunde zum eigenen Datenbestand

### 10.1 `regulations.json` (445 Pflichten) [BELEGT]

Hinweis: `regulations.json` und `fundings.json` wurden während dieser Recherche parallel bearbeitet (Arbeitskopie, nicht committet). Die Zahlen beziehen sich auf den Stand vom 29.11.2026 gegen 10 Uhr und wurden am Ende noch einmal nachgezählt (unverändert).

- `quelle_url`-Domains: 239 `gesetze-im-internet.de` (ohne www), 62 `www.gesetze-im-internet.de`, 52 `eur-lex.europa.eu`, 12 `www.baua.de`, 8 `www.dguv.de`, 6 `echa.europa.eu`, Rest einzelne Behörden, Kammern und Verbände.
- 33 Pflichten verweisen nur auf `https://gesetze-im-internet.de` (Startseite, kein Gesetzbezug). Für einen Rechtsstand-Monitor sind sie so nicht auswertbar.
- [EMPFEHLUNG] Pro Pflicht ein maschinenlesbares Feld für die Norm ergänzen (z. B. `norm: { quelle: "gii", slug: "ddg", enbez: "§ 5" }` bzw. `{ quelle: "eu", celex: "32016R0679", artikel: "13" }`), statt die Zuordnung aus `quelle_url` zu raten.

### 10.2 Ungültige gesetze-im-internet.de-Slugs [BELEGT gegen TOC vom 29.11.2026]

38 Slugs (50 Pflichten) sind nicht im TOC. Wo ein naheliegender aktueller Slug existiert, ist er genannt. Die Zuordnung ist ein Vorschlag [ANNAHME] und fachlich zu prüfen.

| alt | Pflichten | Vorschlag laut TOC |
|---|---|---|
| `aentg` | 4 | `aentg_2009` |
| `gefstoffv` | 4 | `gefstoffv_2010` |
| `nachweisgesetz` | 3 | `nachwg` |
| `pangv` | 2 | `pangv_2022` |
| `mabv` | 2 | zu klären (nur `gewo_34cdv_ndv_3`, eine Änderungsverordnung, gefunden) |
| `arbstaettv_2004` | 2 | `arbst_ttv_2004` |
| `eeg_2023` | 2 | `eeg_2014` (EEG-Stammgesetz) |
| `gewabfv` | 1 | `gewabfv_2017` |
| `trinkwv_2001` | 1 | `trinkwv_2023` |
| `ggvse` | 1 | `ggvseb` |
| `altoelv` | 1 | `alt_lv` |
| `apobetrordg` | 1 | `apobetro_1987` |
| `schwarzarbg` | 1 | `schwarzarbg_2004` |
| `aueeg` | 1 | `a_g` (AÜG) |
| `betrsichv` | 1 | `betrsichv_2015` |
| `biostoffv` | 1 | `biostoffv_2013` |
| `laermvibrations-arbschv` | 1 | `l_rmvibrationsarbschv` |
| `tmg` | 1 | aufgehoben; Nachfolger `ddg` bzw. `ttdsg` |
| `battg` | 1 | `battdg` |
| `whg` | 1 | `whg_2009` |
| `nachwv` | 1 | `nachwv_2007` |
| `sprengstg` | 1 | `sprengg_1976` |
| `envkv` | 1 | zu klären |
| `boersehg` | 1 | `b_rsg_2007` |
| `geschmmg` | 1 | `geschmmg_2004` |
| `baeppo` | 1 | zu klären |
| `bkrfqg` | 1 | `bkrfqg_2020` |
| `guerkg` | 1 | `g_kg_1998` |
| `binnschg` | 1 | `binschg` |
| `lmhv` | 1 | `lmhv_2007` |
| `weg` | 1 | `woeigg` |
| `duengg` | 1 | `d_ngg` |
| `emvg` | 1 | `emvg_2016` |
| `wpo` | 1 | `wipro` |
| `vermogeanlg_2011` | 1 | `vermanlg` |
| `depv` | 1 | `depv_2009` |
| `chemverbotsv` | 1 | `chemverbotsv_2017` |
| `postg` | 1 | `postg_2024` |

---

## 11. Offene Fragen

1. foerderdatenbank.de: Darf automatisiert abgerufen werden (RSS, Detailseiten)? Welche Lizenzfassung gilt (CC BY-ND 4.0 „Deutschland")? Erstreckt sie sich auf die Datenbank? Gibt es einen Export? Siehe Entwurf in 5.1. Außerdem: Feed-URL verifizieren (im Browser, ohne CAPTCHA zu lösen; ggf. später erneut).
2. Government-Site-Builder-Feeds unter `/SiteGlobals/` (BSI, BfDI, BMAS, BMF): Ist der automatisierte Abruf trotz robots.txt gewünscht? Gegebenenfalls kurze Anfrage an die Webredaktionen.
3. NeuRIS: Wann geht `rechtsinformationen.bund.de` produktiv? Unter welcher Datenlizenz? Wird robots.txt angepasst? Wird der Changelog stabil?
4. EUR-Lex: Wortlaut des rechtlichen Hinweises und die Liste der vordefinierten RSS-IDs im Browser von einem Menschen bestätigen lassen. Klären, ob die WAF auch RSS künftig schützt.
5. CELLAR: Nutzungsbedingungen (Publications Office verweist auf Kontaktadresse). Für Metadaten [EINSCHÄTZUNG] durch CC0 der EUR-Lex-Metadaten wahrscheinlich gedeckt.
6. VerpackDG statt VerpackG: fachlich bestätigen und betroffene Pflichten in `regulations.json` anpassen.
7. FNA-Zuordnung je beobachtetem Gesetz (für den recht.bund.de-Feed): Quelle festlegen (manuell oder NeuRIS-Metadaten).
8. KfW: Nutzungsbedingungen der Website prüfen. Gibt es einen öffentlichen Weg zu Konditionsänderungen (KfW-Information ist hinter Login)?
9. Rechtlich (anwaltlich): Reichweite des Datenbankherstellerrechts (§§ 87a ff. UrhG) bei systematischer Übernahme von Faktenangaben aus Förder-Datenbanken; Pflichten aus CC BY-ND bei gekürzten Darstellungen.

---

## 12. Quellenverzeichnis (alle abgerufen am 29.11.2026)

- https://www.gesetze-im-internet.de/robots.txt
- https://www.gesetze-im-internet.de/gii-toc.xml
- https://www.gesetze-im-internet.de/dtd/1.0/gii-toc.dtd
- https://www.gesetze-im-internet.de/dtd/1.01/gii-norm.dtd
- https://www.gesetze-im-internet.de/{slug}/xml.zip (25 Gesetze, siehe Tabelle 2.1)
- https://www.gesetze-im-internet.de/hinweise.html
- https://www.gesetze-im-internet.de/impressum.html
- https://www.gesetze-im-internet.de/aktuDienst.html und https://www.gesetze-im-internet.de/aktuDienst-rss-feed.xml
- https://www.gesetze-im-internet.de/urhg/__5.html
- https://docs.rechtsinformationen.bund.de/ (Unterseiten get-started, standards, use-cases/find-legislation, legislation-version, bulk-download, stay-up-to-date, guides/rate-limiting) und https://docs.rechtsinformationen.bund.de/v3/api-docs
- https://testphase.rechtsinformationen.bund.de/robots.txt, /impressum, /v1/legislation, /v1/legislation/changelog, /v1/bulk-zip-links
- https://api.github.com/repos/digitalservicebund/ris-search
- https://www.recht.bund.de/robots.txt, /de/service/webservice/webservice_node.html, /de/service/newsletter/newsletter_node.html, /de/serviceseiten/rss/rss_node.html, /de/serviceseiten/nutzungshinweise/nutzungshinweise_node.html, /de/serviceseiten/impressum/impressum_node.html, /rss/feeds/rss_bgbl-1.xml?nn=211452
- https://eur-lex.europa.eu/robots.txt (nicht abrufbar, WAF), https://eur-lex.europa.eu/EN/display-feed.rss?rssId=162, https://eur-lex.europa.eu/EN/display-feed.rss?rssId=222
- https://publications.europa.eu/webapi/rdf/sparql, http://publications.europa.eu/resource/celex/32016R0679, http://publications.europa.eu/resource/celex/32011D0833
- https://op.europa.eu/robots.txt, https://op.europa.eu/en/web/about-us/legal-notices/publications-office-of-the-european-union-copyright
- https://commission.europa.eu/legal-notice_en
- Websuche (Auszüge, Seiten selbst nicht abrufbar): EUR-Lex webservice.html, predefined-rss.html, my-rss-feeds.html, legal-notice.html
- https://dip.bundestag.de/%C3%BCber-dip/hilfe/api, https://dip.bundestag.de/%C3%BCber-dip/nutzungsbedingungen, https://dip.bundestag.de/documents/nutzungsbedingungen_dip.pdf, https://dip.bundestag.de/documents/informationsblatt_zur_dip_api.pdf, https://search.dip.bundestag.de/api/v1/openapi.yaml, https://search.dip.bundestag.de/api/v1/vorgang
- https://www.foerderdatenbank.de/robots.txt, https://www.foerderdatenbank.de/FDB/DE/Meta/Impressum/impressum.html (RSS-Seite: CAPTCHA)
- https://www.kfw.de/robots.txt, KfW RSS-Seite und Presse-Feed, KfW-Partnerportal Rundschreiben-Seite
- https://www.bafa.de/DE/Service/RSSNewsfeed/_functions/rssnewsfeed.xml
- https://www.bundeswirtschaftsministerium.de/Navigation/DE/Service/RSS-Newsfeed/rss-newsfeed.html (Radware)
- https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/support/apis, https://api.tech.ec.europa.eu/search-api/prod/rest/search
- BSI, BfDI, DSK, BMAS, BMF, Bundesanzeiger, Unternehmensregister: Startseiten, robots.txt und die in Abschnitt 6 genannten Feeds
- Startseiten und robots.txt der Landesförderinstitute in Abschnitt 5.6
