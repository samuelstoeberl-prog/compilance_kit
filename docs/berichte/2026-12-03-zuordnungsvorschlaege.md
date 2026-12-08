# Zuordnungsvorschläge für branchenspezifische Pflichten

Vorschläge vom 2026-12-03 · Quelle: `scrapers/vorschlaege/2026-12-03-zuordnung.json`

**Status laut aktuellen Daten: 62 von 140 automatisch anwendbaren Vorschlägen sind angewendet** (Häkchen in den Tabellen). Inhaltliche Überarbeitungen werden nie automatisch angewendet.

Fachliche Einschätzungen, keine Rechtsberatung. „Sicherheit“ beschreibt, wie belastbar die Einschätzung ist –
nicht, ob die Pflicht existiert. Jeder Vorschlag ist vor dem Anwenden zu prüfen.

## Entscheidung vorab: Merkmale

Das heutige Datenmodell kennt nur Rechtsform, Branche, Mitarbeiterzahl und Bundesland. Viele dieser Pflichten
hängen aber an einer **Tätigkeit** (Lkw über 3,5 t, Gefahrgut, Lebensmittel, BaFin-Erlaubnis), die quer zu den Branchen liegt.
Vorgeschlagen ist daher ein neues Feld `gilt_fuer.merkmale`:

> gilt_fuer.merkmale (neu): Eine Pflicht mit Branchen und/oder Merkmalen gilt, wenn die Profil-Branche passt ODER das Profil eines der Merkmale hat. Ohne beides gilt sie wie bisher für alle. Rechtsform, Mitarbeiterzahl und Bundesland bleiben UND-Bedingungen.

**Umsetzung im Code (seit 03.12.2026 vorhanden):** `src/types.ts` (`merkmale` in `GiltFuer` und `UnternehmensProfil`),
`src/utils/filter.ts` (ODER-Logik wie oben), `src/config/profil-optionen.ts` (Liste `MERKMALE`), optionaler
Onboarding-Schritt „Ihre Tätigkeit“ und ein Hinweis im Dashboard mit Direktlink (`/onboarding?schritt=3`).

**Folgen:**
- Wer keine Tätigkeit angibt, sieht reine Merkmal-Pflichten nicht. Das ist sicherer als vorher (falsche Pflichten für alle),
  kann aber echte Pflichten verbergen – deshalb der Hinweis im Dashboard.
- Das optionale Backend (`backend/`) kennt Merkmale nicht; bei Backend-Betrieb gilt die Merkmal-Logik dort noch nicht.
- Alternative ohne Modellerweiterung: nur Vorschläge ohne Merkmal anwenden (gezielt per `--ids=…`, z. B. Transparenzregister,
  Güterkraftverkehr, ESPR, Wertkorrekturen). Reine Merkmal-Pflichten blieben dann wie heute für alle sichtbar.

### Vorgeschlagene Merkmale

| Schlüssel | Frage im Onboarding |
|---|---|
| `finanzdienstleistungen` | Bank-, Versicherungs-, Zahlungs-, Wertpapier-, Krypto-, Fonds- oder Kreditdienstleistungen (BaFin-Aufsicht) |
| `kapitalmarkt` | Börsennotiert, Ausgabe von Wertpapieren oder Vermögensanlagen, oder Einsatz von OTC-Derivaten |
| `arzneimittel_medizinprodukte` | Herstellung, Import oder Vertrieb von Arzneimitteln, Medizinprodukten oder Hilfsmitteln |
| `apotheke` | Apotheke |
| `arztpraxis_labor` | Ärztliche Praxis oder medizinisches Labor |
| `pflege_krankenhaus` | Pflegedienst, Pflegeheim oder Krankenhaus |
| `nutzfahrzeuge` | Eigene Lkw über 3,5 t oder Busse im gewerblichen Einsatz |
| `gefahrgut` | Versand, Verpackung oder Beförderung von Gefahrgut |
| `personenbefoerderung` | Taxi, Mietwagen oder Busverkehr |
| `luft_schiene_wasser` | Luftfahrt oder gewerblicher Drohneneinsatz, Eisenbahn, Binnenschifffahrt |
| `lebensmittel` | Herstellung, Verarbeitung oder Verkauf von Lebensmitteln |
| `bio` | Bio-/Öko-Kennzeichnung von Produkten |
| `fleisch` | Schlachtung oder Fleischverarbeitung |
| `tabak` | Herstellung oder Import von Tabak- und Nikotinerzeugnissen |
| `technische_produkte` | Herstellung oder Import von Maschinen, Elektro-, Funk- oder Druckgeräten oder Aufzügen |
| `spielzeug` | Herstellung oder Import von Spielzeug |
| `rechtsberatung` | Rechtsanwalts- oder Notarkanzlei |
| `steuer_wp` | Steuerberatung oder Wirtschaftsprüfung |
| `architektur` | Architektur- oder Ingenieurbüro (Kammerberuf) |
| `sachverstaendige_labore` | Öffentlich bestellte Sachverständige, Prüf- oder Kalibrierlabore |

## Was diese Vorschläge nicht lösen

- Auch nach Anwendung aller Vorschläge sieht ein typisches Profil noch rund 240–310 Pflichten als „offen“ (Simulation unten). Die übrigen
  235 Pflichten ohne Einschränkung außerhalb der branchenspezifischen Kategorien (v. a. Umwelt, Arbeitsrecht, Steuer)
  brauchen dieselbe Prüfung, meist über Schwellenwerte (Beschäftigte, Umsatz, Anlagen) statt Branchen.
- Bei 311 von 445 Pflichten (darunter alle 64 hier behandelten) ist die Beschreibung identisch mit dem
  Titel. Nutzer erfahren also nicht, worin die Pflicht besteht. Das ist eine eigene redaktionelle Aufgabe.

## Simulation (fiktive Testprofile): aktuelle Daten → nach Anwendung aller Vorschläge mit Sicherheit „niedrig“ und darüber

Sind die Vorschläge schon angewendet, zeigen beide Spalten denselben Stand (Differenz 0).

| Profil | Pflichten vorher | nachher | ausgeblendet | neu sichtbar | neu sichtbar (Titel) |
|---|---|---|---|---|---|
| IT-Dienstleister GmbH, 10–49 | 309 | 286 | 23 | 0 | – |
| Café, Einzelunternehmen, 1–9 | 310 | 288 | 22 | 0 | – |
| Elektro-Handwerk GmbH, 10–49 | 335 | 312 | 23 | 0 | – |
| Spedition GmbH & Co. KG, 50–249 (+ Lkw, Gefahrgut) | 326 | 305 | 21 | 0 | – |
| Steuerkanzlei GbR, 1–9 (+ Steuer/WP) | 294 | 272 | 22 | 0 | – |
| Pflegedienst gGmbH, 50–249 (+ Pflege) | 323 | 302 | 21 | 0 | – |
| Solo-Selbstständig Kreativ | 259 | 236 | 23 | 0 | – |
| Großhandel KG, 50–249 | 318 | 296 | 23 | 1 | Bilanzierungspflicht - Einzelkaufleute (§ 241a HGB) |

„Neu sichtbar“ entsteht durch korrigierte Rechtsform-Werte (z. B. `OHG/KG` → `OHG`, `KG`).
Profile mit Merkmalen zeigen, dass die passenden Pflichten erhalten bleiben.

## Zuordnungen (64)

| ✓ | ID | Titel | bisher | Vorschlag | Sicherheit | Begründung / Hinweis |
|---|---|---|---|---|---|---|
| [x] | `reg-kwg` | BaFin Bankenlizenz (Eigenkapitalanforderungen CRR) | alle | Merkmal: finanzdienstleistungen | hoch | Erlaubnispflicht nach § 32 KWG trifft nur Kredit- und Finanzdienstleistungsinstitute. |
| [x] | `reg-wphg` | MiFID II Wertpapierrecht (Wohlverhaltensregeln, Best Execution) | alle | Merkmal: finanzdienstleistungen | hoch | Wohlverhaltensregeln (MiFID II/WpHG) richten sich an Wertpapierdienstleistungsunternehmen. |
| [x] | `reg-vag` | Versicherungsaufsicht Solvency II (SCR, Berichtspflichten) | alle | Merkmal: finanzdienstleistungen | hoch | Solvency II/VAG gilt für Versicherungsunternehmen. |
| [x] | `reg-zag` | PSD2 Zahlungsdienste (SCA, Open Banking) | alle | Merkmal: finanzdienstleistungen | hoch | ZAG/PSD2 richtet sich an Zahlungs- und E-Geld-Institute.<br>⚠ Händler nutzen Zahlungsdienste, sind aber nicht Adressat. |
| [ ] | `reg-eu-vo-18` | MiCA Kryptowerte (BaFin-Lizenz, Whitepaper, Reserven) | alle | Merkmal: finanzdienstleistungen, kapitalmarkt | mittel | MiCA betrifft Anbieter von Kryptowerte-Dienstleistungen und Emittenten von Kryptowerten. |
| [x] | `reg-eu-vo-19` | DORA digitale Resilienz Finanzsektor | alle | Merkmal: finanzdienstleistungen | hoch | DORA gilt für Finanzunternehmen.<br>⚠ IT-Dienstleister mit Finanzkunden sind vertraglich betroffen; als „kritische IKT-Drittdienstleister“ nur nach Benennung durch die Aufsicht. |
| [x] | `reg-gwg-2` | Transparenzregister (wirtschaftlich Berechtigte) *(Kategorie → Compliance)* | alle | Rechtsform: GmbH, UG (haftungsbeschränkt), AG, gGmbH (gemeinnützig), OHG, KG, GmbH & Co. KG, e.V. (Verein), eG (Genossenschaft) | hoch | Keine Finanzmarkt-Pflicht: Mitteilungspflicht an das Transparenzregister gilt für juristische Personen des Privatrechts und eingetragene Personengesellschaften (§ 20 GwG). Darf deshalb NICHT ausgeblendet, sondern nur auf Rechtsformen eingegrenzt werden.<br>⚠ Einzelunternehmen und e.K. sind nicht verpflichtet. Eine GbR nur, wenn sie im Gesellschaftsregister eingetragen ist (eGbR) – das unterscheidet das Onboarding nicht, daher hier ausgelassen. Bei Vereinen werden Daten teils automatisch aus dem Vereinsregister übernommen. |
| [x] | `reg-eu-vo-20` | Insiderrecht / Marktmissbrauch (MAR) | alle | Merkmal: kapitalmarkt | hoch | Pflichten nach MAR (Insiderlisten, Meldungen) treffen Emittenten von Finanzinstrumenten an Handelsplätzen. |
| [x] | `reg-mar` | Ad-hoc-Meldepflicht (Insiderinformationen unverzüglich) | alle | Merkmal: kapitalmarkt | hoch | Ad-hoc-Pflicht nach Art. 17 MAR trifft nur Emittenten mit handelbaren Finanzinstrumenten. |
| [x] | `reg-wphg-2` | Stimmrechtsmeldepflichten (3/5/10/…/75%) | alle | Merkmal: kapitalmarkt | hoch | Stimmrechtsmitteilungen betreffen Emittenten und Anteilseigner börsennotierter Gesellschaften. |
| [x] | `reg-eu-vo-21` | Prospektpflicht bei Wertpapierangeboten ab 8 Mio. € | alle | Merkmal: kapitalmarkt | hoch | Prospektpflicht entsteht nur bei öffentlichem Angebot von Wertpapieren. |
| [x] | `reg-kagb` | Alternative Investmentfonds AIFMD (BaFin-Lizenz, Risikomanagement) | alle | Merkmal: finanzdienstleistungen | hoch | KAGB/AIFMD betrifft Kapitalverwaltungsgesellschaften. |
| [ ] | `reg-eu-vo-22` | Crowdfunding Regulierung (BaFin-Zulassung, max. 5 Mio. €/Projekt) | alle | Merkmal: finanzdienstleistungen, kapitalmarkt | mittel | Zulassungspflicht trifft Schwarmfinanzierungsplattformen; Projektträger haben Informationspflichten. |
| [ ] | `reg-bgb-4` | Bonitätsprüfungspflicht Verbraucherkredite | alle | Merkmal: finanzdienstleistungen | mittel | Kreditwürdigkeitsprüfung trifft Darlehensgeber bei Verbraucherdarlehen.<br>⚠ Händler, die selbst Ratenzahlung oder Kredit gewähren, können ebenfalls Darlehensgeber sein. |
| [x] | `reg-zag-2` | Zahlungsdienste SCA (2 Faktoren bei Online-Zahlung) | alle | Merkmal: finanzdienstleistungen | hoch | Starke Kundenauthentifizierung ist Pflicht des Zahlungsdienstleisters (§ 55 ZAG).<br>⚠ Online-Händler müssen SCA über ihren Zahlungsdienstleister unterstützen, sind aber nicht Adressat der Norm. |
| [x] | `reg-boershg` | Börsenzulassung (Prospekt, laufende Meldepflichten) | alle | Merkmal: kapitalmarkt | hoch | Betrifft Emittenten, die eine Börsenzulassung anstreben oder haben. |
| [x] | `reg-eu-vo-23` | SFDR Nachhaltigkeitsoffenlegung Finanzprodukte | alle | Merkmal: finanzdienstleistungen | hoch | SFDR richtet sich an Finanzmarktteilnehmer und Finanzberater. |
| [ ] | `reg-vermanlg` | Prospekthaftung Vermögensanlagen (ab 20 Anleger oder 100.000 €) | alle | Merkmal: kapitalmarkt | mittel | Prospektpflicht nach VermAnlG trifft Anbieter von Vermögensanlagen (z. B. Nachrangdarlehen, Direktinvestments). |
| [ ] | `reg-wohnimmokrrl` | Hypothekenkreditrecht ESIS-Formular (Beratungsprotokoll) | alle | Merkmal: finanzdienstleistungen | mittel | Pflichten treffen Darlehensgeber und Immobiliardarlehensvermittler (§ 34i GewO).<br>⚠ Immobilienmakler nur, wenn sie zusätzlich Darlehen vermitteln – Merkmal statt Branche „Immobilienwesen“. |
| [ ] | `reg-emir` | Finanztransaktions-Meldepflicht (EMIR: OTC-Derivate an TR melden) | alle | Merkmal: kapitalmarkt | mittel | Meldepflicht für OTC-Derivate trifft finanzielle und auch nichtfinanzielle Gegenparteien.<br>⚠ Auch KMU mit Zins- oder Währungsabsicherung können betroffen sein; die Meldung übernimmt oft die Bank. |
| [x] | `reg-wphg-3` | Wertpapierhandel Aufzeichnungspflichten | alle | Merkmal: finanzdienstleistungen | hoch | Aufzeichnungspflichten nach §§ 83 ff. WpHG gelten für Wertpapierdienstleistungsunternehmen. |
| [x] | `reg-amg` | Arzneimittelgesetz (Zulassung, GMP, Pharmakovigilanz) | alle | Merkmal: arzneimittel_medizinprodukte | hoch | Zulassung, GMP und Pharmakovigilanz treffen pharmazeutische Unternehmer und Hersteller. |
| [x] | `reg-eu-vo-24` | Medizinprodukte MDR (CE, Benannte Stelle ab Klasse IIa) | alle | Merkmal: arzneimittel_medizinprodukte | hoch | MDR richtet sich an Hersteller, Importeure und Händler von Medizinprodukten. |
| [ ] | `reg-ifsg` | Infektionsschutzgesetz Meldepflicht | alle | Branche: Gesundheitswesen & Soziales · Merkmal: arztpraxis_labor, pflege_krankenhaus | mittel | Meldepflichtig nach §§ 6–9 IfSG sind v. a. Ärzte, Labore und Leitungen von Pflege- und Gemeinschaftseinrichtungen. |
| [x] | `reg-apog` | Apothekenrecht (Approbation, Rx-Arzneimittelpflicht) | alle | Merkmal: apotheke | hoch | Apothekenrecht betrifft nur Apotheken. |
| [x] | `reg-baeo` | Arzt-Approbation + GKV-Kassenzulassung | alle | Merkmal: arztpraxis_labor | hoch | Approbation und Kassenzulassung betreffen Ärztinnen und Ärzte.<br>⚠ Eintrag hat zusätzlich einen offenen Änderungshinweis (BÄPPO nicht mehr veröffentlicht). |
| [ ] | `reg-sgb-v` | Krankenhaus Qualitätsbericht (jährlich, G-BA) | alle | Merkmal: pflege_krankenhaus | mittel | Qualitätsbericht nach § 137 SGB V betrifft nur Krankenhäuser.<br>⚠ Merkmal ist gröber als nötig (umfasst auch Pflege); ggf. eigenes Merkmal „Krankenhaus“. |
| [x] | `reg-sgb-xi` | Pflegeversicherung Versorgungsvertrag | alle | Merkmal: pflege_krankenhaus | hoch | Versorgungsverträge nach SGB XI betreffen zugelassene Pflegeeinrichtungen. |
| [x] | `reg-heimgesetze` | Heimrecht Pflegeeinrichtungen (Betriebserlaubnis, Personalschlüssel) | alle | Merkmal: pflege_krankenhaus | hoch | Heimrecht der Länder betrifft stationäre Pflege- und Betreuungseinrichtungen. |
| [x] | `reg-rilibaek` | Labormedizin Qualitätssicherung (Ringversuche, RiliBäk) | alle | Merkmal: arztpraxis_labor | hoch | RiliBÄK gilt für laboratoriumsmedizinische Untersuchungen in Praxen und Laboren. |
| [ ] | `reg-sgb-v-3` | Medizinische Hilfsmittel GKV (Hilfsmittelverzeichnis, Qualitätssicherung) | alle | Merkmal: arzneimittel_medizinprodukte | mittel | Betrifft Leistungserbringer für Hilfsmittel (z. B. Sanitätshaus, Hörakustik, Orthopädietechnik).<br>⚠ Hörakustik und Orthopädietechnik sind oft Handwerksbetriebe – nur über das Merkmal erreichbar. |
| [x] | `reg-vo` | Fahrpersonalverordnung (Lenk-/Ruhezeiten, digitaler Fahrtenschreiber) | alle | Branche: Transport & Logistik · Merkmal: nutzfahrzeuge | hoch | Lenk- und Ruhezeiten gelten für Fahrzeuge über 3,5 t (Güter) bzw. über 9 Sitzplätze – auch außerhalb der Logistik (Bau, Handel). |
| [ ] | `reg-bkrfqg` | Berufskraftfahrer Qualifikation (Grundqualifikation + Weiterbildung alle 5 J.) | alle | Branche: Transport & Logistik · Merkmal: nutzfahrzeuge, personenbefoerderung | mittel | Qualifikationspflicht für Fahrer im gewerblichen Güter- und Personenverkehr.<br>⚠ Ausnahmen u. a. für Handwerker, die Material transportieren (§ 1 Abs. 2 BKrFQG). |
| [ ] | `reg-ggvseb` | Gefahrgutrecht ADR (Gefahrzettel, Gefahrgutbeauftragter) | alle | Merkmal: gefahrgut | mittel | Gefahrgutrecht betrifft Absender, Verpacker, Verlader und Beförderer – branchenübergreifend.<br>⚠ Bewusst ohne Branche „Transport & Logistik“: nicht jede Spedition befördert Gefahrgut. |
| [x] | `reg-guekg` | Güterkraftverkehrserlaubnis EU-Lizenz | alle | Branche: Transport & Logistik | hoch | Erlaubnispflicht für gewerblichen Güterkraftverkehr; Werkverkehr ist ausgenommen. |
| [x] | `reg-pbefg` | Personenbeförderungsgesetz (Bus, Taxi, Mietwagen: Konzession) | alle | Merkmal: personenbefoerderung | hoch | Genehmigungspflicht für entgeltliche Personenbeförderung (Taxi, Mietwagen, Bus). |
| [x] | `reg-bfstrmg` | LKW-Maut (ab 3,5 t zGM, alle Bundesstraßen) | alle | Branche: Transport & Logistik · Merkmal: nutzfahrzeuge | hoch | Lkw-Maut ab 3,5 t gilt für alle Halter solcher Fahrzeuge, nicht nur Speditionen.<br>⚠ Ausnahme für Handwerksbetriebe mit Fahrzeugen unter 7,5 t. |
| [ ] | `reg-luftvg` | Luftfahrtrecht (Betriebsgenehmigung LBA, Drohnen) | alle | Merkmal: luft_schiene_wasser | mittel | Betrifft Luftfahrtunternehmen und gewerbliche Drohnenbetreiber (z. B. Vermessung, Fotografie, Landwirtschaft). |
| [x] | `reg-binschg` | Binnenschifffahrtsrecht (Zulassung Schiff, Schifferführerschein) | alle | Merkmal: luft_schiene_wasser | hoch | Betrifft Binnenschifffahrtsunternehmen. |
| [x] | `reg-aeg` | Bahnrecht Eisenbahn (Sicherheitsbescheinigung EBA) | alle | Merkmal: luft_schiene_wasser | hoch | Betrifft Eisenbahnverkehrs- und Infrastrukturunternehmen. |
| [x] | `reg-vo-2` | HACCP-Konzept (Eigenkontrolle, Dokumentation, Schulung) | alle | Branche: Gastronomie & Cafés, Hotellerie & Beherbergung · Merkmal: lebensmittel, fleisch | hoch | HACCP-Pflicht trifft alle Lebensmittelunternehmer nach der Primärproduktion, insbesondere Gastronomie und Beherbergung mit Verpflegung. |
| [x] | `reg-eu-vo-25` | Lebensmittelkennzeichnung (Zutaten, Allergene, Nährwerte, MHD) | alle | Branche: Gastronomie & Cafés, Hotellerie & Beherbergung · Merkmal: lebensmittel | hoch | Kennzeichnung inkl. Allergeninformation gilt auch für lose Ware und Speisen in der Gastronomie. |
| [ ] | `reg-lfgb` | LFGB (Inverkehrbringen Lebensmittel und Bedarfsgegenstände) | alle | Branche: Gastronomie & Cafés, Hotellerie & Beherbergung · Merkmal: lebensmittel | mittel | LFGB betrifft das Inverkehrbringen von Lebensmitteln.<br>⚠ Das LFGB gilt auch für Bedarfsgegenstände und Kosmetik – dafür gibt es kein Merkmal; ggf. ergänzen. |
| [x] | `reg-eu-vo-26` | Bio-Zertifizierung (anerkannte Kontrollstelle, jährliche Kontrolle) | alle | Merkmal: bio | hoch | Kontroll- und Zertifizierungspflicht nur bei Bio-/Öko-Kennzeichnung. |
| [x] | `reg-vo-3` | Fleischhygiene (amtliche Tierärztin, Genusstauglichkeitskennzeichnung) | alle | Merkmal: fleisch | hoch | Amtliche Fleischuntersuchung betrifft Schlacht- und Zerlegebetriebe.<br>⚠ Metzgereien sind oft Handwerksbetriebe – nur über das Merkmal erreichbar. |
| [ ] | `reg-eu-vo-27` | Novel Food Zulassung | alle | Merkmal: lebensmittel | mittel | Zulassungspflicht betrifft Inverkehrbringer neuartiger Lebensmittel.<br>⚠ Trifft nur einen kleinen Teil der Lebensmittelunternehmen. |
| [x] | `reg-tabakerzg` | Tabakerzeugniskontrolle (Warnhinweise, Track-and-Trace) | alle | Merkmal: tabak | hoch | Warnhinweise und Rückverfolgbarkeit betreffen Hersteller und Importeure von Tabakerzeugnissen. |
| [ ] | `reg-eu-vo-30` | Maschinenverordnung (CE, technische Dokumentation) | alle | Branche: Industrie & Fertigung · Merkmal: technische_produkte | mittel | CE-Pflichten treffen Hersteller, Importeure und Händler von Maschinen.<br>⚠ Branche „Industrie & Fertigung“ ist breiter als die Zielgruppe (Hinweis „könnte relevant sein“). |
| [ ] | `reg-1` | Niederspannungsrichtlinie LVD (50V–1000V, CE) | alle | Branche: Industrie & Fertigung · Merkmal: technische_produkte | mittel | Niederspannungsrichtlinie betrifft Hersteller und Importeure elektrischer Betriebsmittel. |
| [ ] | `reg-emvg` | EMV-Richtlinie (elektromagnetische Emissionen, CE) | alle | Branche: Industrie & Fertigung · Merkmal: technische_produkte | mittel | EMV-Anforderungen betreffen Hersteller und Importeure elektrischer und elektronischer Geräte. |
| [ ] | `reg-fuag` | Funkanlagen-Richtlinie RED (WLAN, Bluetooth, Mobilfunk) | alle | Branche: Industrie & Fertigung · Merkmal: technische_produkte | mittel | Funkanlagenrichtlinie betrifft Geräte mit Funkschnittstellen (WLAN, Bluetooth, Mobilfunk).<br>⚠ Auch Hardware-/IoT-Startups (Branche „KI & Hochtechnologie“) – über das Merkmal erreichbar. |
| [ ] | `reg-14` | Druckgeräterichtlinie PED | alle | Merkmal: technische_produkte | mittel | Druckgeräterichtlinie betrifft nur Hersteller und Importeure von Druckgeräten. |
| [ ] | `reg-eu-rl-3` | Aufzugsrichtlinie (neue Aufzüge: CE, Konformitätsprüfung) | alle | Merkmal: technische_produkte | mittel | Aufzugsrichtlinie betrifft Montagebetriebe und Hersteller von Aufzügen und Sicherheitsbauteilen. |
| [x] | `reg-spielzv` | Spielzeugrichtlinie (CE, Sicherheitsanforderungen, Alterseinstufung) | alle | Merkmal: spielzeug | hoch | Spielzeugrecht betrifft Hersteller, Importeure und Händler von Spielzeug. |
| [ ] | `reg-eu-vo-31` | Ökodesign-Verordnung ESPR (Mindestanforderungen, gestaffelt ab 2026) | alle | Branche: Industrie & Fertigung, Einzelhandel, Großhandel, E-Commerce · ab 250 MA | niedrig | Konkrete ESPR-Pflichten entstehen erst durch delegierte Rechtsakte je Produktgruppe; das Vernichtungsverbot unverkaufter Textilien/Schuhe gilt zunächst für große Unternehmen.<br>⚠ Fachlich prüfen: Schwelle (große Unternehmen) und Zeitpunkte; Beschreibung sollte das Inkrafttreten nach Produktgruppen erklären. |
| [x] | `reg-brao` | Rechtsanwaltszulassung (Kammermitgliedschaft, Berufspflichten) | alle | Merkmal: rechtsberatung | hoch | Zulassung und Berufspflichten betreffen Rechtsanwälte. |
| [x] | `reg-bnoto` | Notarzulassung (staatliche Bestellung, Amtspflichten) | alle | Merkmal: rechtsberatung | hoch | Betrifft Notare (staatliche Bestellung). |
| [x] | `reg-wpo` | Wirtschaftsprüfer Bestellung (WPK, Unabhängigkeitspflichten) | alle | Merkmal: steuer_wp | hoch | Betrifft Wirtschaftsprüfer und WP-Gesellschaften. |
| [x] | `reg-stberg-2` | Steuerberaterzulassung (Kammer, Berufshaftpflicht) | alle | Merkmal: steuer_wp | hoch | Betrifft Steuerberater und Steuerberatungsgesellschaften. |
| [x] | `reg-archg` | Architekt (Kammermitgliedschaft, Studium + Praxis) | alle | Merkmal: architektur | hoch | Kammerpflicht und Berufsbezeichnungsschutz betreffen Architekten. |
| [x] | `reg-apoapprobo` | Apotheker Approbation | alle | Merkmal: apotheke | hoch | Approbationsordnung betrifft Apothekerinnen und Apotheker. |
| [x] | `reg-gewo-8` | Öffentlich bestellter Sachverständiger | alle | Merkmal: sachverstaendige_labore | hoch | Öffentliche Bestellung nach § 36 GewO ist freiwillig und betrifft nur bestellte Sachverständige. |
| [ ] | `reg-iso` | DAkkS-Akkreditierung (Prüf-/Kalibrierlabore, QMS) | alle | Merkmal: sachverstaendige_labore | niedrig | DAkkS-Akkreditierung betrifft Prüf-, Kalibrier- und Zertifizierungsstellen.<br>⚠ Akkreditierung ist überwiegend freiwillig (Pflicht nur in bestimmten Bereichen). Prüfen, ob der Eintrag als „Pflicht“ geführt werden sollte; Kategorie eher „Qualität“ als „Berufsrecht“. |
| [ ] | `reg-div` | Haftpflichtversicherung Berufsausübung (Pflichtversicherung bestimmter Berufe) | alle | Branche: Freie Berufe (Recht, Steuern, Architektur) · Merkmal: rechtsberatung, steuer_wp, architektur, arztpraxis_labor, finanzdienstleistungen | mittel | Pflicht-Berufshaftpflicht besteht für viele Kammer- und Heilberufe sowie bestimmte Vermittler (z. B. §§ 34d, 34f, 34i GewO).<br>⚠ Sammeleintrag; besser in konkrete Berufspflichten aufteilen. |

## Wertkorrekturen (76)

Diese Werte passen zu keiner Auswahl im Onboarding. Die betroffenen Einträge erscheinen deshalb nie (Rechtsform) bzw.
werden nicht hochgestuft (Boost). Rechtsform-Korrekturen sind mechanisch und sicher; Boost-Zuordnungen sind Ermessen.

Auch scheinbar mechanische Korrekturen sind fachlich geprüft: Bei `reg-mitbestg` wird `OHG/KG` gestrichen statt aufgeteilt,
weil das MitbestG für OHG/KG nicht gilt.

| ✓ | Datei | ID | Feld | alt → neu | Sicherheit | Begründung |
|---|---|---|---|---|---|---|
| [x] | regulations | `reg-drittelbg` | gilt_fuer.rechtsformen | `eG` → `eG (Genossenschaft)` | hoch | § 1 DrittelbG erfasst Genossenschaften; der Wert „eG“ passt aber zu keiner Onboarding-Auswahl („eG (Genossenschaft)“), daher erscheint der Eintrag derzeit nie für Genossenschaften. |
| [x] | regulations | `reg-mitbestg` | gilt_fuer.rechtsformen | `eG` → `eG (Genossenschaft)` | hoch | § 1 MitbestG erfasst Genossenschaften; Wert an Onboarding-Auswahl angleichen. |
| [x] | regulations | `reg-mitbestg` | gilt_fuer.rechtsformen | `OHG/KG` → *(entfernen)* | hoch | Streichen statt aufteilen: Das MitbestG gilt nicht für OHG/KG. Kapitalgesellschaft & Co. KG wird über § 4 MitbestG erfasst und ist als „GmbH & Co. KG“ bereits enthalten. Eine reine Schreibweisen-Korrektur (→ OHG, KG) wäre fachlich falsch. |
| [ ] | regulations | `reg-hgb-241a` | gilt_fuer.rechtsformen | `OHG/KG` → `OHG`, `KG` | mittel | Die Beschreibung nennt Personenhandelsgesellschaften ausdrücklich („stets buchführungspflichtig“); der Wert passt aber zu keiner Onboarding-Auswahl. |
| [x] | fundings | `bmu-klimaanpassung-kommunen` | gilt_fuer.rechtsformen | `e.V.` → `e.V. (Verein)` | hoch | Wert „e.V.“ gibt es im Onboarding nicht („e.V. (Verein)“) – Programm erscheint derzeit nie für Vereine. |
| [x] | fundings | `ausstellungsfoerderung-bkm` | gilt_fuer.rechtsformen | `e.V.` → `e.V. (Verein)` | hoch | Wert „e.V.“ gibt es im Onboarding nicht („e.V. (Verein)“) – Programm erscheint derzeit nie für Vereine. |
| [x] | fundings | `berliner-projektfonds-kultur` | gilt_fuer.rechtsformen | `e.V.` → `e.V. (Verein)` | hoch | Wert „e.V.“ gibt es im Onboarding nicht („e.V. (Verein)“) – Programm erscheint derzeit nie für Vereine. |
| [ ] | fundings | `ilb-kredit-gruendung-bb` | gilt_fuer.rechtsformen | `OHG/KG` → `OHG`, `KG` | mittel | Wert „OHG/KG“ gibt es im Onboarding nicht; Förderprogramm richtet sich an gewerbliche Unternehmen, Personengesellschaften sind plausibel – in den Förderbedingungen bestätigen. |
| [x] | fundings | `elbkulturfonds-hamburg` | gilt_fuer.rechtsformen | `e.V.` → `e.V. (Verein)` | hoch | Wert „e.V.“ gibt es im Onboarding nicht („e.V. (Verein)“) – Programm erscheint derzeit nie für Vereine. |
| [x] | fundings | `natur-artenschutz-bmuv` | gilt_fuer.rechtsformen | `e.V.` → `e.V. (Verein)` | hoch | Wert „e.V.“ gibt es im Onboarding nicht („e.V. (Verein)“) – Programm erscheint derzeit nie für Vereine. |
| [x] | fundings | `kulturraumfoerderung-sachsen` | gilt_fuer.rechtsformen | `e.V.` → `e.V. (Verein)` | hoch | Wert „e.V.“ gibt es im Onboarding nicht („e.V. (Verein)“) – Programm erscheint derzeit nie für Vereine. |
| [x] | fundings | `sportstattenbau-nrw` | gilt_fuer.rechtsformen | `e.V.` → `e.V. (Verein)` | hoch | Wert „e.V.“ gibt es im Onboarding nicht („e.V. (Verein)“) – Programm erscheint derzeit nie für Vereine. |
| [x] | fundings | `solidarpakt-sport-bw` | gilt_fuer.rechtsformen | `e.V.` → `e.V. (Verein)` | hoch | Wert „e.V.“ gibt es im Onboarding nicht („e.V. (Verein)“) – Programm erscheint derzeit nie für Vereine. |
| [x] | fundings | `foerderung-imkerei` | gilt_fuer.rechtsformen | `e.V.` → `e.V. (Verein)` | hoch | Wert „e.V.“ gibt es im Onboarding nicht („e.V. (Verein)“) – Programm erscheint derzeit nie für Vereine. |
| [x] | fundings | `dkjs-kultur-macht-stark` | gilt_fuer.rechtsformen | `e.V.` → `e.V. (Verein)` | hoch | Wert „e.V.“ gibt es im Onboarding nicht („e.V. (Verein)“) – Programm erscheint derzeit nie für Vereine. |
| [x] | fundings | `kulturinvestition-laender` | gilt_fuer.rechtsformen | `e.V.` → `e.V. (Verein)` | hoch | Wert „e.V.“ gibt es im Onboarding nicht („e.V. (Verein)“) – Programm erscheint derzeit nie für Vereine. |
| [x] | fundings | `verbraucherschutz-projekte` | gilt_fuer.rechtsformen | `e.V.` → `e.V. (Verein)` | hoch | Wert „e.V.“ gibt es im Onboarding nicht („e.V. (Verein)“) – Programm erscheint derzeit nie für Vereine. |
| [x] | fundings | `bertelsmann-stiftung` | gilt_fuer.rechtsformen | `e.V.` → `e.V. (Verein)` | hoch | Wert „e.V.“ gibt es im Onboarding nicht („e.V. (Verein)“) – Programm erscheint derzeit nie für Vereine. |
| [x] | fundings | `hans-boeckler-stiftung` | gilt_fuer.rechtsformen | `e.V.` → `e.V. (Verein)` | hoch | Wert „e.V.“ gibt es im Onboarding nicht („e.V. (Verein)“) – Programm erscheint derzeit nie für Vereine. |
| [x] | fundings | `demokratie-leben` | gilt_fuer.rechtsformen | `e.V.` → `e.V. (Verein)` | hoch | Wert „e.V.“ gibt es im Onboarding nicht („e.V. (Verein)“) – Programm erscheint derzeit nie für Vereine. |
| [ ] | fundings | `abgasnachristung-hardware` | relevanz_boost.branchen | `Kfz & Fahrzeughandel` → `Einzelhandel` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `abwaermevermeidung-nutzung` | relevanz_boost.branchen | `Energie & Versorgung` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `abwaermevermeidung-nutzung` | relevanz_boost.branchen | `Chemie & Pharma` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [x] | fundings | `ki-anwendung-aif` | relevanz_boost.branchen | `Handel & E-Commerce` → `Handel / E-Commerce` | hoch | Boost-Wert „Handel & E-Commerce“ passt zu keiner Onboarding-Branche; wirkt nur auf die Sortierung. |
| [ ] | fundings | `kfw-kwk-anlagen` | relevanz_boost.branchen | `Energie & Versorgung` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `bmu-klimaanpassung-kommunen` | relevanz_boost.branchen | `Bildung & Soziales` → `Gesundheitswesen & Soziales` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `ausstellungsfoerderung-bkm` | relevanz_boost.branchen | `Medien & Kommunikation` → `Kreativwirtschaft` | niedrig | Boost-Zuordnung nach Ermessen |
| [x] | fundings | `bafa-bundesfoerderung-em-modul4` | relevanz_boost.branchen | `Logistik & Transport` → `Transport` | hoch | Boost-Wert „Logistik & Transport“ passt zu keiner Onboarding-Branche; wirkt nur auf die Sortierung. |
| [ ] | fundings | `berliner-projektfonds-kultur` | relevanz_boost.branchen | `Medien & Kommunikation` → `Kreativwirtschaft` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `berliner-projektfonds-kultur` | relevanz_boost.branchen | `Bildung & Soziales` → `Gesundheitswesen & Soziales` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `biomasse-anlagen-foerderung` | relevanz_boost.branchen | `Energie & Versorgung` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `bmuv-ressourceneffizienz` | relevanz_boost.branchen | `Chemie & Pharma` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `bmwk-games-foerderung` | relevanz_boost.branchen | `Medien & Kommunikation` → `Kreativwirtschaft` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `kfw-brennstoffzelle-433` | relevanz_boost.branchen | `Energie & Versorgung` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `breitbandausbau-bund` | relevanz_boost.branchen | `Telekommunikation` → `IT-Dienstleistungen & Software` | niedrig | Boost-Zuordnung nach Ermessen |
| [x] | fundings | `bmuv-e-lastenraeder` | relevanz_boost.branchen | `Handel & E-Commerce` → `Handel / E-Commerce` | hoch | Boost-Wert „Handel & E-Commerce“ passt zu keiner Onboarding-Branche; wirkt nur auf die Sortierung. |
| [ ] | fundings | `exportinitiative-energie` | relevanz_boost.branchen | `Energie & Versorgung` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `exportinitiative-umwelt` | relevanz_boost.branchen | `Energie & Versorgung` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `forschungszulage-steuer` | relevanz_boost.branchen | `Chemie & Pharma` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `forschungszulage-steuer` | relevanz_boost.branchen | `Medizintechnik` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `kmu-innovativ-material` | relevanz_boost.branchen | `Chemie & Pharma` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `kmu-innovativ-material` | relevanz_boost.branchen | `Medizintechnik` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `kmu-innovativ-pharma` | relevanz_boost.branchen | `Chemie & Pharma` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `umweltinnovationsprogramm` | relevanz_boost.branchen | `Energie & Versorgung` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `umweltinnovationsprogramm` | relevanz_boost.branchen | `Chemie & Pharma` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `german-accelerator` | relevanz_boost.branchen | `Medizintechnik` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `hessenfilm-foerderung` | relevanz_boost.branchen | `Medien & Kommunikation` → `Kreativwirtschaft` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `fff-bayern-filmfoerderung` | relevanz_boost.branchen | `Medien & Kommunikation` → `Kreativwirtschaft` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `medienboard-berlin-bb` | relevanz_boost.branchen | `Medien & Kommunikation` → `Kreativwirtschaft` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `elbkulturfonds-hamburg` | relevanz_boost.branchen | `Medien & Kommunikation` → `Kreativwirtschaft` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `dbu-umweltinnovation` | relevanz_boost.branchen | `Energie & Versorgung` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `dbu-green-startup` | relevanz_boost.branchen | `Energie & Versorgung` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `stark-strukturwandel` | relevanz_boost.branchen | `Energie & Versorgung` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `jtf-just-transition-fund` | relevanz_boost.branchen | `Energie & Versorgung` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `photonik-foerderung-bmbf` | relevanz_boost.branchen | `Medizintechnik` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `ressourceneffizienz-kredit` | relevanz_boost.branchen | `Chemie & Pharma` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `zukunftsfonds-startup` | relevanz_boost.branchen | `Medizintechnik` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `kulturraumfoerderung-sachsen` | relevanz_boost.branchen | `Medien & Kommunikation` → `Kreativwirtschaft` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `baytp-technologieprogramm` | relevanz_boost.branchen | `Medizintechnik` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `solar-invest-thueringen` | relevanz_boost.branchen | `Energie & Versorgung` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `filmfoerderung-mdm-sachsen` | relevanz_boost.branchen | `Medien & Kommunikation` → `Kreativwirtschaft` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `bundesfoerderung-waermenetze` | relevanz_boost.branchen | `Energie & Versorgung` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `h2-mare-offshore` | relevanz_boost.branchen | `Energie & Versorgung` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `hyland-wasserstoff-regionen` | relevanz_boost.branchen | `Energie & Versorgung` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `loewe-innovationsgutschein-he` | relevanz_boost.branchen | `Medizintechnik` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `h2-giga-wasserstoff` | relevanz_boost.branchen | `Energie & Versorgung` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `h2-giga-wasserstoff` | relevanz_boost.branchen | `Chemie & Pharma` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `lese-literaturfoerderung` | relevanz_boost.branchen | `Medien & Kommunikation` → `Kreativwirtschaft` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `markteroeffnung-innovation` | relevanz_boost.branchen | `Medizintechnik` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `eeg-einspeisung` | relevanz_boost.branchen | `Energie & Versorgung` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `personalfoerderung-forschung` | relevanz_boost.branchen | `Medizintechnik` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `projekttraeger-juelich` | relevanz_boost.branchen | `Energie & Versorgung` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `berlin-solarplus` | relevanz_boost.branchen | `Energie & Versorgung` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `hamburg-solarcity` | relevanz_boost.branchen | `Energie & Versorgung` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `smart-cities-modellprojekte` | relevanz_boost.branchen | `Energie & Versorgung` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |
| [ ] | fundings | `fnr-nachwachsende-rohstoffe` | relevanz_boost.branchen | `Chemie & Pharma` → `Industrie & Fertigung` | niedrig | Boost-Zuordnung nach Ermessen |

## Inhaltliche Überarbeitung (nicht automatisch, 1)

- [ ] `reg-hgb-241a` – Bilanzierungspflicht - Einzelkaufleute (§ 241a HGB): Eintrag vermischt zwei Aussagen: Befreiung für Einzelkaufleute (§ 241a HGB) und Buchführungspflicht für Personenhandelsgesellschaften. Zielgruppe „Einzelunternehmen“ ist zu weit: Kleingewerbetreibende ohne Kaufmannseigenschaft unterliegen nicht der HGB-Buchführung (ggf. § 141 AO). **Empfehlung:** Aufteilen oder umformulieren, z. B. Titel „Buchführungspflicht nach HGB (Kaufleute, Personenhandelsgesellschaften)“; Rechtsformen: e.K., OHG, KG, GmbH & Co. KG; Befreiung nach § 241a als Hinweis für e.K.

## Anwenden

```bash
npx tsx scrapers/apply-vorschlaege.ts scrapers/vorschlaege/2026-12-03-zuordnung.json                                # Simulation
npx tsx scrapers/apply-vorschlaege.ts scrapers/vorschlaege/2026-12-03-zuordnung.json --anwenden --art=wertkorrektur  # nur sichere Wertkorrekturen
npx tsx scrapers/apply-vorschlaege.ts scrapers/vorschlaege/2026-12-03-zuordnung.json --anwenden --min=hoch          # alle mit Sicherheit „hoch“
npm run check:data
```

Das Skript prüft vor dem Anwenden, dass alle Merkmal-Schlüssel in `src/config/profil-optionen.ts` existieren.
