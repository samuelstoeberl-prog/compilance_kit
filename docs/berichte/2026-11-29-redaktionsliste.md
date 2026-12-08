# Redaktionsliste Datenbestand

Erstellt am 29.11.2026, aktualisiert am 03.12.2026 aus `src/data/*.json` und den Prüfberichten in `docs/berichte/`. Diese Liste ist die
Arbeitsgrundlage für die redaktionelle Freigabe. Sie ersetzt keine fachliche Prüfung, sie ordnet sie nur.

## Warum diese Reihenfolge

Sortiert nach Schaden für Nutzer, nicht nach Anzahl: Zuerst, was Nutzern **falsche Pflichten** zuschreibt oder
auf **nachweislich veraltetes Recht** verweist; danach tote Links; zuletzt Formales. `npm run check:data` meldet
0 Fehler, prüft aber nur Form und Pflichtfelder – fachliche Richtigkeit prüft es nicht.

## Vorschlag Freigabekriterium vor breiter Veröffentlichung

- [ ] Stufe 1 (Zuordnung) für alle branchenspezifischen Kategorien erledigt
- [ ] Stufe 2 und 3 vollständig erledigt
- [ ] Stufe 4: nicht existierende Domains entfernt; übrige tote Programmlinks korrigiert, entfernt oder bewusst mit Hinweis belassen
- [ ] Jeder geprüfte Eintrag hat ein `stand`-Datum (Prüfdatum); offene `aenderungshinweis` sind bewusst stehen gelassen

## Überblick

| Stufe | Thema | Einträge |
|---|---|---|
| 1 | Pflichten ohne einschränkende Zuordnung (werden **jedem** Profil angezeigt) | 258, davon 23 in branchenspezifischen Kategorien |
| 2 | Pflichten auf abgelösten/nicht mehr veröffentlichten Vorschriften | 10 |
| 3 | Pflichten mit nicht erreichbarer Quelle | 22 |
| 4 | Förderprogramme mit nicht erreichbarer Programmseite | 196 (davon 7 Domain existiert nicht) |
| 5 | Mögliche Dubletten | 32 Einträge in 11 Gesetzen mit zwei Datengenerationen; 6 Gruppen mit identischer Rechtsgrundlage |
| 6 | Pflichten, deren Quelle nur eine Startseite ist | 131 |
| 7 | Pflichten ohne erklärende Beschreibung (Beschreibung = Titel) | 311 |

## Stufe 1 – Zuordnung: Pflichten, die jedem Profil angezeigt werden

**Befund:** `src/utils/filter.ts` markiert eine Pflicht als relevant, sofern `gilt_fuer` nichts einschränkt
(Rechtsform `alle`, keine Branchen, keine Merkmale, kein `mitarbeiter_min`, alle Bundesländer). Das trifft auf 258 von 445 Pflichten zu.
Beispiel (vor dem 03.12.2026): Ein IT-Dienstleister mit 10–49 Beschäftigten bekam u. a. „BaFin Bankenlizenz“, „Arzneimittelgesetz“
und „Notarzulassung“ als **offene Pflicht** angezeigt. Diese Fälle sind behoben; dieselbe Art Fehler steckt aber noch in den
unten gelisteten Einträgen (z. B. Umwelt-Pflichten für Großanlagen ohne Schwellenwert).

**Aufgabe je Eintrag:** `gilt_fuer.branchen` und/oder `mitarbeiter_min` (bzw. Umsatz-/Größenschwellen in der
Beschreibung) setzen, sodass die Pflicht nur passenden Profilen angezeigt wird. Die Branchenwerte müssen zu den
Onboarding-Branchen bzw. `BRANCHE_NORM` in `src/utils/filter.ts` passen.

> **Stand 03.12.2026:** Das Feld `gilt_fuer.merkmale` (Tätigkeitsmerkmale) ist umgesetzt, und 41 Zuordnungen sowie 21 Wertkorrekturen
> mit Sicherheit „hoch“ sind angewendet. Offen sind die Vorschläge mit Sicherheit „mittel“/„niedrig“ – Status je Vorschlag:
> [2026-12-03-zuordnungsvorschlaege.md](2026-12-03-zuordnungsvorschlaege.md).

Verteilung nach Kategorie (alle ohne Einschränkung):

| Kategorie | Anzahl | Einschätzung |
|---|---|---|
| Arbeitsrecht | 46 | teils allgemein, Schwellen prüfen (z. B. Beschäftigtenzahl) |
| Umwelt | 46 | teils allgemein, Schwellen prüfen (z. B. Beschäftigtenzahl) |
| Steuer | 40 | teils allgemein, Schwellen prüfen (z. B. Beschäftigtenzahl) |
| Gewerberecht | 27 | teils allgemein, Schwellen prüfen (z. B. Beschäftigtenzahl) |
| Compliance | 20 | teils allgemein, Schwellen prüfen (z. B. Beschäftigtenzahl) |
| Sozialversicherung | 18 | teils allgemein, Schwellen prüfen (z. B. Beschäftigtenzahl) |
| Verbraucherschutz | 15 | teils allgemein, Schwellen prüfen (z. B. Beschäftigtenzahl) |
| Datenschutz | 11 | teils allgemein, Schwellen prüfen (z. B. Beschäftigtenzahl) |
| IT-Sicherheit | 7 | teils allgemein, Schwellen prüfen (z. B. Beschäftigtenzahl) |
| Produktrecht | 7 | vermutlich branchenspezifisch – zuerst |
| Finanzmarkt | 6 | vermutlich branchenspezifisch – zuerst |
| Gesundheit | 3 | vermutlich branchenspezifisch – zuerst |
| Transport | 3 | vermutlich branchenspezifisch – zuerst |
| Recht | 2 | teils allgemein, Schwellen prüfen (z. B. Beschäftigtenzahl) |
| Reporting | 2 | teils allgemein, Schwellen prüfen (z. B. Beschäftigtenzahl) |
| Lebensmittelrecht | 2 | vermutlich branchenspezifisch – zuerst |
| Berufsrecht | 2 | vermutlich branchenspezifisch – zuerst |
| Betriebssicherheit | 1 | teils allgemein, Schwellen prüfen (z. B. Beschäftigtenzahl) |

<details><summary>Branchenspezifische Kategorien ohne Zuordnung (23)</summary>

**Berufsrecht**

- [ ] `reg-iso` – DAkkS-Akkreditierung (Prüf-/Kalibrierlabore, QMS)
- [ ] `reg-div` – Haftpflichtversicherung Berufsausübung (Pflichtversicherung bestimmter Berufe)

**Finanzmarkt**

- [ ] `reg-eu-vo-18` – MiCA Kryptowerte (BaFin-Lizenz, Whitepaper, Reserven)
- [ ] `reg-eu-vo-22` – Crowdfunding Regulierung (BaFin-Zulassung, max. 5 Mio. €/Projekt)
- [ ] `reg-bgb-4` – Bonitätsprüfungspflicht Verbraucherkredite
- [ ] `reg-vermanlg` – Prospekthaftung Vermögensanlagen (ab 20 Anleger oder 100.000 €)
- [ ] `reg-wohnimmokrrl` – Hypothekenkreditrecht ESIS-Formular (Beratungsprotokoll)
- [ ] `reg-emir` – Finanztransaktions-Meldepflicht (EMIR: OTC-Derivate an TR melden)

**Gesundheit**

- [ ] `reg-ifsg` – Infektionsschutzgesetz Meldepflicht
- [ ] `reg-sgb-v` – Krankenhaus Qualitätsbericht (jährlich, G-BA)
- [ ] `reg-sgb-v-3` – Medizinische Hilfsmittel GKV (Hilfsmittelverzeichnis, Qualitätssicherung)

**Lebensmittelrecht**

- [ ] `reg-lfgb` – LFGB (Inverkehrbringen Lebensmittel und Bedarfsgegenstände)
- [ ] `reg-eu-vo-27` – Novel Food Zulassung

**Produktrecht**

- [ ] `reg-eu-vo-30` – Maschinenverordnung (CE, technische Dokumentation)
- [ ] `reg-1` – Niederspannungsrichtlinie LVD (50V–1000V, CE)
- [ ] `reg-emvg` – EMV-Richtlinie (elektromagnetische Emissionen, CE)
- [ ] `reg-fuag` – Funkanlagen-Richtlinie RED (WLAN, Bluetooth, Mobilfunk)
- [ ] `reg-14` – Druckgeräterichtlinie PED
- [ ] `reg-eu-rl-3` – Aufzugsrichtlinie (neue Aufzüge: CE, Konformitätsprüfung)
- [ ] `reg-eu-vo-31` – Ökodesign-Verordnung ESPR (Mindestanforderungen, gestaffelt ab 2026)

**Transport**

- [ ] `reg-bkrfqg` – Berufskraftfahrer Qualifikation (Grundqualifikation + Weiterbildung alle 5 J.)
- [ ] `reg-ggvseb` – Gefahrgutrecht ADR (Gefahrzettel, Gefahrgutbeauftragter)
- [ ] `reg-luftvg` – Luftfahrtrecht (Betriebsgenehmigung LBA, Drohnen)

</details>

<details><summary>Übrige Pflichten ohne Zuordnung (235)</summary>

**Arbeitsrecht**

- [ ] `reg-bbig` – Berufsausbildungsgesetz (Mindestausbildungsvergütung)
- [ ] `reg-bgb` – Betriebsübergang Unterrichtungspflicht
- [ ] `reg-arbzg` – Arbeitszeitgesetz (max. 8h/Tag, 11h Ruhezeit)
- [ ] `reg-arbzg-2` – Sonn- und Feiertagsschutz
- [ ] `reg-burlg` – Bundesurlaubsgesetz (min. 24 Werktage)
- [ ] `reg-efzg` – Entgeltfortzahlung im Krankheitsfall (6 Wochen)
- [ ] `reg-nachwg` – Nachweisgesetz (Arbeitsbedingungen schriftlich)
- [ ] `reg-agg` – Allgemeines Gleichbehandlungsgesetz
- [ ] `reg-muschg` – Mutterschutzgesetz (Beschäftigungsverbote, Kündigungsschutz)
- [ ] `reg-beeg` – Elternzeit
- [ ] `reg-jarbschg` – Jugendarbeitsschutzgesetz
- [ ] `reg-aueg` – Arbeitnehmerüberlassungsgesetz (Erlaubnispflicht, max. 18 Monate, Equal Pay ab 9 Monate)
- [ ] `reg-aentg` – Arbeitnehmer-Entsendegesetz (Branchenmindestlöhne)
- [ ] `reg-betravg` – Betriebliche Altersversorgung (Unverfallbarkeit, PSV)
- [ ] `reg-sgb-ix-2` – Schwerbehinderung Kündigungsschutz (Zustimmung Integrationsamt)
- [ ] `reg-sgb-ix-3` – Betriebliches Eingliederungsmanagement BEM
- [ ] `reg-hag` – Heimarbeitsgesetz
- [ ] `reg-arbnerfg` – Arbeitnehmererfindungsgesetz (Vergütungspflicht)
- [ ] `reg-zpo` – Lohnpfändung (Abführungspflicht)
- [ ] `reg-gewo` – Arbeitszeugnis (einfach/qualifiziert)
- [ ] `reg-nachwg-2` – Digitaler Arbeitsvertrag (BEG IV, seit 2025)
- [ ] `reg-beschv` – Saisonarbeit aus Drittstaaten (max. 8 Monate)
- [ ] `reg-zpo-2` – Lohnpfändungsschutz Nettolohn
- [ ] `reg-sebg` – SE-Arbeitnehmerbeteiligung
- [ ] `reg-arbschg` – Gefährdungsbeurteilung aller Arbeitsplätze (inkl. psychische Belastung)
- [ ] `reg-asig` – Betriebsärzte und SIFA bestellen
- [ ] `reg-arbstaettv` – Arbeitsstättenverordnung (Beleuchtung, Lüftung, Temperatur, WCs)
- [ ] `reg-betrsichv` – Betriebssicherheitsverordnung (Arbeitsmittel, Druckbehälter, Aufzüge)
- [ ] `reg-biostoffv` – Biostoffverordnung (Viren, Bakterien, Pilze am Arbeitsplatz)
- [ ] `reg-laermvibrationsarbschv` – Lärm- und Vibrations-Arbeitsschutzverordnung
- [ ] `reg-psa-bv` – PSA-Benutzungsverordnung (kostenlose Bereitstellung)
- [ ] `reg-baustellv` – Baustellenverordnung (SiGeKo, Sicherheitsplan)
- [ ] `reg-dguv` – Ersthelfer-Pflicht (mind. 5% der MA)
- [ ] `reg-arbstaettv-2` – Bildschirmarbeitsplatz (Blendschutz, Sehtest, Ergonomie)
- [ ] `reg-arbmedvv` – Arbeitsmedizinische Pflichtuntersuchungen (Lärm, Gefahrstoffe, Nacht)
- [ ] `reg-strlschg` – Strahlenschutzgesetz (Genehmigung + Strahlenschutzbeauftragter)
- [ ] `reg-gefstoffv` – ATEX Explosionsschutz (Zoneneinteilung, Ex-Dokument)
- [ ] `reg-muschg-2` – Mutterschutz Gefährdungsbeurteilung
- [ ] `reg-baugb` – Baugenehmigung (Landesbauordnungen, Bebauungsplan)
- [ ] `reg-weg` – WEG Hausverwaltung (IHK-Zertifizierungspflicht ab 2022)
- [ ] `reg-mabv` – MaBV Makler/Bauträger (gesonderte Buchführung, Mindestversicherung)
- [ ] `reg-schwarzarbg` – Schwarzarbeitsgesetz Schriftform (Bau, Gastro, Gebäudereinigung, Spedition)
- [ ] `reg-gefstoffv-3` – Asbest Drei-Zonen-Modell (Sachkundepflicht, seit 2025)
- [ ] `reg-aentg-2` – Werkvertrag Generalunternehmer-Haftung (Mindestlohn Subunternehmer)
- [ ] `reg-sgb-2` – Telearbeit Arbeitsstättenrecht international (Grenzgänger: Sozialrecht/Steuerrecht)
- [ ] `reg-tvg` – Tarifvertragsgesetz (Bindung Mitglieder; Allgemeinverbindlicherklärung)

**Umwelt**

- [ ] `reg-smart-meter-msbg` – Smart-Meter-Pflicht (MsbG)
- [ ] `reg-rl` – EU-Emissionshandel ETS (CO2-Zertifikate, Verifizierung)
- [ ] `reg-behg` – Nationales CO2-Preissystem BEHG (55 €/t 2025)
- [ ] `reg-eu-vo-13` – CBAM Kohlenstoffgrenzausgleich (Stahl, Zement, ab 2026)
- [ ] `reg-krwg` – Kreislaufwirtschaftsgesetz (Abfallvermeidung, Nachweise gef. Abfall)
- [ ] `reg-elektrog` – ElektroG (EAR-Registrierung, Rücknahmepflicht WEEE)
- [ ] `reg-battg` – Batteriegesetz / EU-Batterie-VO (Rücknahme, Recycling, digit. Pass ab 2026)
- [ ] `reg-eu-vo-14` – REACH Chemikalienregistrierung (ab 1 t/Jahr bei ECHA, SCIP-Meldung)
- [ ] `reg-eu-vo-15` – CLP Chemikalienkennzeichnung (GHS-System)
- [ ] `reg-gefstoffv-2` – Gefahrstoffverordnung (Gefährdungsbeurteilung, Sicherheitsdatenblatt)
- [ ] `reg-eu-vo-16` – F-Gase-Verordnung (Dichtheitsprüfung, Zertifizierung)
- [ ] `reg-whg` – Wasserrecht Einleitungserlaubnis
- [ ] `reg-bimschg` – BImSchG Anlagengenehmigung
- [ ] `reg-geg` – GEG Gebäudeenergiegesetz (Neubaustandards, Heizungsaustausch, Energieausweis)
- [ ] `reg-bbodschg` – Bodenschutz / Altlastensanierung
- [ ] `reg-nachwv` – Abfallentsorgungsnachweis gef. Abfälle
- [ ] `reg-eu-vo-17` – Biozidrecht (Zulassung, Kennzeichnung)
- [ ] `reg-sprengg` – Sprengstoffrecht (Erlaubnis, Sachkunde)
- [ ] `reg-pflschg` – Pflanzenschutzmittelrecht (Zulassung BVL, Sachkundepflicht)
- [ ] `reg-bimschg-2` – Biokraftstoffquote / THG-Minderungsquote (8,25% Energiegehalt 2025)
- [ ] `reg-altfahrzeugv` – Altfahrzeugverordnung (Rücknahme, Recycling 95%)
- [ ] `reg-eeg` – EEG Einspeisevergütung (Registrierung MaStR, Direktvermarktung)
- [ ] `reg-kwkg` – KWKG Kraft-Wärme-Kopplung (Zuschlagszahlungen, BAFA)
- [ ] `reg-mastrv` – Marktstammdatenregister (Strom-/Gas-Anlagen ab 7 kW)
- [ ] `reg-msbg` – Smart Meter Pflicht (6.000–100.000 kWh und Anlagen ab 7 kW)
- [ ] `reg-envkv` – Energieverbrauchskennzeichnung A-G (Elektrogeräte)
- [ ] `reg-kav` – Konzessionsabgabe (Energieversorger an Gemeinden)
- [ ] `reg-enwg` – Netzentgelttransparenz (Genehmigungspflicht BNetzA)
- [ ] `reg-avbfernwaermev` – Fernwärme Preisregelung (Anschluss- und Versorgungspflicht)
- [ ] `reg-eu-vo-28` – Cross Compliance (EU-Förderung: Umwelt-, Tierschutz-, Lebensmittelauflagen)
- [ ] `reg-tierschg` – Tierschutzgesetz (artgerechte Haltung, Betäubungspflicht)
- [ ] `reg-tiergesg` – Tierseuchenrecht (Meldepflicht, Bestandsregister)
- [ ] `reg-bwaldg` – Forstrecht (Wiederaufforstungspflicht nach Einschlag)
- [ ] `reg-duengeg` – Düngemittelrecht (Zulassung, Schwermetallgrenzwerte)
- [ ] `reg-eu-vo-29` – Direktzahlungen Landwirte (jährlicher Antrag, Konditionalität)
- [ ] `reg-ksg` – Klimaschutzgesetz Sektorziele-Monitoring
- [ ] `reg-vaws` – VAwS Anlagen mit wassergefährdenden Stoffen (Fachbetrieb WHG)
- [ ] `reg-depv` – Deponieverordnung (Genehmigung, Grundwassermonitoring)
- [ ] `reg-ta` – TA Lärm / BImSchG §22 (Lärmgrenzwerte Gewerbebetriebe)
- [ ] `reg-abwv` – Abwasserverordnung (Branchenspezifische Einleitgrenzwerte)
- [ ] `reg-abfklaerv` – Klärschlammverordnung (Grenzwerte, Analysen, Meldungen)
- [ ] `reg-altoelv` – Altölannahme (getrennte Erfassung, zugelassener Entsorger)
- [ ] `reg-art-9` – SCIP-Meldepflicht ECHA (SVHC-Stoffe in Erzeugnissen ab 0,1%)
- [ ] `reg-chemverbotsv` – Chemikalienverbotsverordnung (Gifte, Beschränkungen)
- [ ] `reg-eeg-2` – Erneuerbare Energien Herkunftsnachweise
- [ ] `reg-reach` – Nanotechnologie REACH-Meldung (Nanoform-Registrierung)

**Steuer**

- [ ] `elektronische-rechnung` – E-Rechnungspflicht (B2B ab 2025)
- [ ] `reg-hgb` – Buchführungspflicht (Kaufleute, Bilanzierung)
- [ ] `reg-hgb-2` – Jahresabschluss Offenlegung im Unternehmensregister
- [ ] `reg-ustg` – E-Rechnungspflicht B2B (Empfang ab 2025, Versand gestaffelt bis 2028)
- [ ] `reg-ustg-2` – Umsatzsteuervoranmeldung (monatlich/quartalsweise, ELSTER)
- [ ] `reg-estg` – Lohnsteueranmeldung (ELSTER, AG haftet)
- [ ] `reg-ao` – Aufbewahrungspflichten (10 J. Buchungsbelege, 6 J. sonstige)
- [ ] `reg-gobd` – GoBD (Unveränderbarkeit digitaler Buchführung)
- [ ] `reg-ao-2` – Kassensicherungsverordnung TSE (ELSTER-Meldung, Belegpflicht)
- [ ] `reg-gewstg` – Gewerbesteuer (Erklärung, Vorauszahlungen)
- [ ] `reg-kstg` – Körperschaftsteuer 15% + Soli
- [ ] `reg-ao-3` – Verrechnungspreisdokumentation
- [ ] `reg-minstg` – Globale Mindeststeuer Pillar 2 (15%)
- [ ] `reg-hgb-4` – CbCR Ertragsteuer-Informationsbericht
- [ ] `reg-psttg` – DAC7 Plattformmeldepflicht
- [ ] `reg-uzk` – Zollanmeldung Einfuhr/Ausfuhr (EORI-Nummer)
- [ ] `reg-ustg-3` – Kleinunternehmerregelung USt (bis 25.000 € Vorjahresumsatz)
- [ ] `reg-ustg-4` – OSS One-Stop-Shop (ausländische USt zentral in DE)
- [ ] `reg-estg-2` – ESt-Vorauszahlungen (15.3./15.6./15.9./15.12.)
- [ ] `reg-eu-vo` – IFRS Konzernabschluss
- [ ] `reg-erbstg` – Erbschaftsteuer Unternehmen (Verschonung 85%/100%, Behaltensfrist 7 J.)
- [ ] `reg-gastg` – Gaststättenerlaubnis (Zuverlässigkeit, HACCP, Nichtraucherschutz)
- [ ] `reg-ustg-5` – MwSt 7% auf Speisen in Restaurants (ab 2026 dauerhaft)
- [ ] `reg-aentg-3` – Branchenmindestlohn Bau (AEntG, Generalunternehmerhaftung)
- [ ] `reg-gewo-7` – Reisegewerbekarte (außerhalb fester Niederlassung)
- [ ] `reg-juschg` – Jugendschutz Alkohol/Tabak (Werbeverbot an Minderjährige)
- [ ] `reg-astg` – Hinzurechnungsbesteuerung AStG (Passiveinkünfte Niedrigsteuerländer)
- [ ] `reg-estg-3` – Quellensteuer Aufsichtsrat (30% auf beschränkt Steuerpflichtige)
- [ ] `reg-estg-4` – Fahrtenbuchpflicht Firmenwagen (1%-Regel oder Fahrtenbuch)
- [ ] `reg-estg-5` – Reisekostenrecht (Pauschalen: Verpflegung, Unterkunft, Fahrt)
- [ ] `reg-estg-6` – Bewirtungskosten (70% abzugsfähig, Bewirtungsbeleg mit Pflichtangaben)
- [ ] `reg-estg-7` – Homeoffice-Pauschale (6 €/Tag, max. 1.260 €/Jahr)
- [ ] `reg-fzulg` – FZulG Forschungsförderung (25–35% Steuererstattung auf FuE-Aufwendungen)
- [ ] `reg-estg-8` – Mitarbeiterbeteiligung ESOP (steuerliche Behandlung)
- [ ] `reg-grestg` – Grunderwerbsteuer (3,5–6,5% je Bundesland, Anzeigepflicht)
- [ ] `reg-energiestg` – Energiesteuer (Kraftstoffe, Heizöl; Vergütungsanträge)
- [ ] `reg-kfzstg` – Fahrtenbuch KFZ-Steuer (Nachweis Privatnutzung Firmenwagen)
- [ ] `reg-ustg-6` – Vorsteuerabzug Voraussetzungen (ordnungsgemäße Rechnung)
- [ ] `reg-ao-4` – Betriebsstätten-Meldepflicht Finanzamt
- [ ] `reg-estg-9` – Arbeitnehmer-Beteiligung Aktien (Steuerfreiheit bis 2.000 €, §19a EStG)

**Gewerberecht**

- [ ] `reg-gewo-2` – Gewerbeanmeldung (Beginn, Änderung, Aufgabe)
- [ ] `reg-gewo-3` – Bewachungsgewerbe (Zuverlässigkeit, IHK-Sachkundeprüfung)
- [ ] `reg-gewo-4` – Immobilienmaklererlaubnis
- [ ] `reg-gewo-5` – Versicherungsvermittlung (IHK-Registrierung, Haftpflicht)
- [ ] `reg-gewo-6` – Finanzanlagenvermittlung (DIRANICO-Registrierung)
- [ ] `reg-hwo` – Meisterpflicht (41 Handwerke)
- [ ] `reg-hwo-2` – Handwerkskammer Pflichtmitgliedschaft
- [ ] `reg-ihkg` – IHK Pflichtmitgliedschaft
- [ ] `reg-gwb-2` – Kartellverbot (Preisabsprachen)
- [ ] `reg-gwb-3` – Fusionskontrolle (ab 25 Mio. € DE-Umsatz beim BKartA)
- [ ] `reg-inso` – Insolvenzantragspflicht (max. 3 Wochen)
- [ ] `reg-gmbhg` – GmbH-Gründung (min. 25.000 € Stammkapital, HR-Eintragung)
- [ ] `reg-gmbhg-2` – Haftung Geschäftsführer (persönlich bei Pflichtverletzung)
- [ ] `reg-aktg` – Vorstandshaftung AG (Business Judgement Rule)
- [ ] `reg-dcgk` – Corporate Governance DCGK (comply-or-explain)
- [ ] `reg-aktg-2` – Vergütungsbericht Vorstand (jährlich, HV-Abstimmung)
- [ ] `reg-markeng` – Markenschutz (Benutzungspflicht 5 J., DPMA-Anmeldung)
- [ ] `reg-patg` – Patentrecht (20 J. Schutz, DPMA-Anmeldung, Jahresgebühren)
- [ ] `reg-designg` – Designrecht (25 J. Schutz, DPMA-Eintragung)
- [ ] `reg-stberg` – Steuerberaterzulassung (Kammermitgliedschaft, Berufshaftpflicht)
- [ ] `reg-pflvg` – Pflichtversicherung KFZ (Haftpflicht, Mindestdeckungssummen)
- [ ] `reg-tkg` – Telekommunikation Anzeige bei BNetzA
- [ ] `reg-geng` – Genossenschaften (Satzung, Mindestreserve, Pflichtprüfung)
- [ ] `reg-stiftg` – Stiftungsrecht (Behördliche Genehmigung, Kapitalerhalt, Jahresrechnung)
- [ ] `reg-tkg-2` – Frequenzzuteilung BNetzA (Nutzung von Frequenzen gebührenpflichtig)
- [ ] `reg-aktg-3` – Aktienrecht Hauptversammlung (Einberufung, Anfechtung, Präsenz/virtuell)
- [ ] `reg-gmbhg-3` – GmbH-Gesellschafterversammlung (Einberufung, Ladungsfrist, Mehrheiten)

**Compliance**

- [ ] `reg-stgb` – Antikorruption (Bestechung im Geschäftsverkehr strafbar)
- [ ] `reg-awg` – Sanktionslisten-Prüfpflicht (EU/UN/US vor Geschäftsbeziehung)
- [ ] `reg-dual-use-vo` – Exportkontrolle Dual-Use (BAFA-Genehmigung)
- [ ] `reg-krwaffkontrg` – Rüstungsexportkontrolle
- [ ] `reg-gwb` – Vergabe öffentlicher Aufträge (EU-Schwellenwerte)
- [ ] `reg-stgb-2` – Berufsgeheimnisschutz (Ärzte, Anwälte, Steuerberater)
- [ ] `reg-vob-b` – VOB/B öffentliche Bauverträge (Abnahme, Mängelhaftung, Kündigung)
- [ ] `reg-gluestv` – Glücksspielstaatsvertrag GlüStV (Lizenz je Produkt, Spielerschutz)
- [ ] `reg-mstv` – Rundfunklizenz / Medienrecht (Streaming-Zulassung, Programmvorschriften)
- [ ] `reg-lpg` – Presserecht Impressum Print (verantwortlicher Redakteur)
- [ ] `reg-art-107` – EU-Beihilferecht (staatliche Beihilfen nur mit EU-Genehmigung)
- [ ] `reg-uvgo` – Vergaberecht Unterschwelle UVgO (3 Angebote, Dokumentation)
- [ ] `reg-tvgg` – Tariftreue öffentliche Aufträge
- [ ] `reg-dfb-spielervermittlero` – Spielervermittler Profisport (DFB-Lizenz, Vergütungsobergrenze 3%)
- [ ] `reg-gluestv-2` – Lotterierecht (staatliche Konzession, Spieler-/Jugendschutz)
- [ ] `reg-gluestv-3` – Glücksspiel Jugendschutz (Spielersperrdatei OASIS)
- [ ] `reg-dfb-spielervermittlero-2` – Spielervermittlung DFB (Transparenzpflichten ab 2024)
- [ ] `reg-postg` – Post-Recht Briefgeheimnis (TK-Anbieter: Lizenz, Datenschutz)
- [ ] `reg-ao-5` – Steuerliche Außenprüfung Duldungspflicht
- [ ] `reg-utp-rl` – Wettbewerb unlautere Handelspraktiken B2B (UTP-Richtlinie, Lebensmittellieferkette)

**Sozialversicherung**

- [ ] `reg-sgb-iv` – SV-Meldepflicht und Beitragsabführung (GKV/RV/AV/PV)
- [ ] `reg-ksvg` – Künstlersozialkasse (5% Abgabe auf Honorare)
- [ ] `reg-sgb-iv-2` – Minijob Pauschalbeiträge 30%
- [ ] `reg-sgb-iv-3` – Midijob Übergangsbereich (603–2.000 €)
- [ ] `reg-sgb-vii-2` – BG-Anmeldung und Jahresnachweis Lohnsummen
- [ ] `reg-sgb-iii` – Insolvenzgeldumlage (0,06% Bruttoentgelt)
- [ ] `reg-betravg-2` – PSV-Pflichtmitgliedschaft (Direktzusagen, U-Kassen)
- [ ] `reg-deuev` – DEÜV-Meldeverfahren (Jahresmeldung bis 15.2.)
- [ ] `reg-sgb-iv-4` – Entsendung A1-Bescheinigung (vor Entsendung)
- [ ] `reg-brtv` – SOKA-BAU (Urlaub, Rentenbeihilfe, Bildung im Bau)
- [ ] `reg-sgb-iii-2` – Kurzarbeitergeld Anzeige bei BA
- [ ] `reg-sgb-iv-5` – Sozialversicherung Praktikanten (ab 3 Monate: SV-pflichtig)
- [ ] `reg-ulak-tv` – Sozialkassen Maler/Lackierer ULAK
- [ ] `reg-ulak-gre` – Sozialkassen Gebäudereiniger ULAK-GRE
- [ ] `reg-sgb-v-2` – Beitragszuschuss Privatkrankenversicherung
- [ ] `reg-sgb` – Sozialversicherung Entsendung Drittstaaten
- [ ] `reg-sgb-iii-3` – Kurzarbeit Weiterbildungsförderung (WBG während KUG)
- [ ] `reg-sgb-iii-4` – Arbeitslosengeld I Beitragszeiten Nachweispflicht

**Verbraucherschutz**

- [ ] `reg-eu-vo-6` – EU Digital Services Act DSA (Meldestelle, Transparenz)
- [ ] `reg-eu-vo-7` – EU Digital Markets Act DMA (Gatekeeper-Pflichten)
- [ ] `reg-tmg` – Impressumspflicht (Name, Anschrift, Kontakt)
- [ ] `reg-netzdg` – Netzwerkdurchsetzungsgesetz NetzDG
- [ ] `reg-pangv` – Preisangabenverordnung PAngV (Gesamtpreis inkl. MwSt)
- [ ] `reg-bgb-2` – Widerrufsrecht Online-Handel (14 Tage)
- [ ] `reg-bgb-3` – AGB-Recht (Transparenz, keine unangemessene Benachteiligung)
- [ ] `reg-prodhaftg` – Produkthaftung (Haftung ohne Verschulden)
- [ ] `reg-eu-vo-8` – Produktsicherheitsverordnung GPSR (CE, Safety-Gate-Meldung)
- [ ] `reg-uwg` – Unlauterer Wettbewerb UWG (Werbung, Geschäftspraktiken)
- [ ] `reg-eu-rl` – Greenwashing-Verbot (Nachweispflicht für Umweltaussagen, ab Sep. 2026)
- [ ] `reg-uwg-2` – E-Mail/Telefon-Werbung (Einwilligungspflicht)
- [ ] `reg-vsbg` – Verbraucherstreitbeilegung (Hinweispflicht)
- [ ] `reg-eu-vo-9` – Kosmetikrecht (Sicherheitsbewertung, CPNP-Notifizierung)
- [ ] `reg-bitv` – Barrierefreiheit öffentliche Stellen (WCAG 2.1, Erklärungspflicht)

**Datenschutz**

- [ ] `dsgvo-datenschutzerklaerung` – DSGVO – Datenschutzerklärung
- [ ] `cookie-consent` – Cookie-Consent / Einwilligungsmanagement
- [ ] `datenschutz-auftragsverarbeitung` – Auftragsverarbeitungsvertrag (AVV / DPA)
- [ ] `reg-eu-vo-2` – DSGVO Grundsätze (rechtmäßige Verarbeitung, Datenschutzerklärung)
- [ ] `reg-art-28` – Auftragsverarbeitung AVV
- [ ] `reg-art-33-34` – Datenpannenmeldung (72 Stunden an LfDI)
- [ ] `reg-art-35` – Datenschutz-Folgenabschätzung DSFA
- [ ] `reg-ttdsg` – Cookie-Pflicht/Einwilligung
- [ ] `reg-bdsg-2` – Videoüberwachung (berechtigtes Interesse, Hinweispflicht)
- [ ] `reg-art-44-49` – Drittlandtransfer (SCCs, Angemessenheitsbeschluss)
- [ ] `reg-tkg-3` – Datenspeicherung TKG (Verkehrsdaten 10 Wochen, Standortdaten 4 Wochen)

**IT-Sicherheit**

- [ ] `reg-eu-vo-3` – Cyber Resilience Act CRA (vernetzte Produkte, Updates 5 J.)
- [ ] `reg-eu-vo-4` – DORA (Finanzsektor ICT-Risiko, Vorfallsmeldung)
- [ ] `reg-kritis-dachg` – KRITIS-DachG (physische Sicherheit kritischer Anlagen)
- [ ] `reg-bsig` – IT-Grundschutz BSI / ISMS (KRITIS, alle 2 J. Nachweis)
- [ ] `reg-eu-vo-5` – EU AI Act (Hochrisiko-KI, Verbote, Konformitätsbewertung)
- [ ] `reg-urhg` – Datenbankschutz Urheberrecht
- [ ] `reg-urhg-2` – Software-Lizenzrecht (Nutzung nur im Lizenzrahmen)

**Recht**

- [ ] `impressumspflicht` – Impressumspflicht
- [ ] `nutzungsaenderung-baugenehmigung` – Nutzungsänderung – Baugenehmigung

**Reporting**

- [ ] `reg-eu-vo-11` – SFDR Nachhaltigkeitsoffenlegung
- [ ] `reg-eu-vo-12` – EUDR Entwaldungsfreie Lieferkette

**Betriebssicherheit**

- [ ] `schornsteinfeger-heizungspruefung` – Schornsteinfeger & Heizungsanlage

</details>

## Stufe 2 – Abgelöste oder nicht mehr veröffentlichte Vorschriften

Erkannt vom Rechtsstand-Monitor (HTTP 404 auf gesetze-im-internet.de). Inhalt gegen die Nachfolgeregelung prüfen,
`quelle_url`/`rechtsgrundlage`/Beschreibung anpassen, `stand` setzen, Hinweis entfernen. Nachfolger laut
`docs/DATENQUELLEN.md` 10.2 sind **Vorschläge** und fachlich zu bestätigen.

| | ID | Titel | Rechtsgrundlage | Kürzel alt | Nachfolger (Vorschlag) |
|---|---|---|---|---|---|
| [ ] | `preisauszeichnung` | Preisauszeichnungspflicht (PAngV) | §1 PAngV | `pangv` | `pangv_2022` (PAngV 2022) |
| [ ] | `trinkwasser-legionellen` | Trinkwasseruntersuchung – Legionellenprüfung | TrinkwV §14b / §16 | `trinkwv_2001` | `trinkwv_2023` (TrinkwV 2023) |
| [ ] | `immobilienmakler-mabv` | Immobilienmakler – MaBV & Sachkundepflicht | §34c GewO / MaBV / §15b MaBV | `mabv` | zu klären |
| [ ] | `reg-tmg` | Impressumspflicht (Name, Anschrift, Kontakt) | TMG §5 | `tmg` | aufgehoben – Nachfolger `ddg` (DDG) bzw. `ttdsg` (TDDDG) |
| [ ] | `reg-pangv` | Preisangabenverordnung PAngV (Gesamtpreis inkl. MwSt) | PAngV | `pangv` | `pangv_2022` (PAngV 2022) |
| [ ] | `reg-battg` | Batteriegesetz / EU-Batterie-VO (Rücknahme, Recycling, digit. Pass ab 2026) | BattG; EU-VO 2023/1542 | `battg` | `battdg` (BattDG) |
| [ ] | `reg-envkv` | Energieverbrauchskennzeichnung A-G (Elektrogeräte) | EnVKV; EU-VO 2017/1369 | `envkv` | zu klären |
| [ ] | `reg-baeo` | Arzt-Approbation + GKV-Kassenzulassung | BÄO; SGB V | `baeppo` | zu klären |
| [ ] | `reg-mabv` | MaBV Makler/Bauträger (gesonderte Buchführung, Mindestversicherung) | MaBV §§1ff. | `mabv` | zu klären |
| [ ] | `reg-postg` | Post-Recht Briefgeheimnis (TK-Anbieter: Lizenz, Datenschutz) | PostG §§1ff. | `postg` | `postg_2024` (PostG 2024) |

## Stufe 3 – Pflichten mit nicht erreichbarer Quelle

| | ID | Titel | Quelle |
|---|---|---|---|
| [ ] | `gefaehrdungsbeurteilung` | Gefährdungsbeurteilung (Arbeitsplätze) | https://www.baua.de/DE/Themen/Arbeitsgestaltung-im-Betrieb/Gefaehrdungsbeurteilung/gefaehrdungsbeurteilung_node.html |
| [ ] | `erste-hilfe-einrichtung` | Erste-Hilfe-Einrichtungen & Ersthelfer | https://www.dguv.de/de/praevention/vorschriften_regeln/dguv_vorschrift_1/index.jsp |
| [ ] | `laermschutz-ta` | Lärmschutz (TA Lärm / LärmVibrationsArbSchV) | https://www.baua.de/DE/Angebote/Rechtstexte-und-Technische-Regeln/Regelwerk/TRLA/TRLA.html |
| [ ] | `kassenfuehrung-tse` | Kassenpflicht & TSE-Zertifizierung | https://www.bzst.de/DE/Unternehmen/Aussenpruefungen/DigitaleSchnittstelleFinanzVerwaltungKassenSysteme/digitaleschnittstellefinanzverwaltungkassensysteme_node.html |
| [ ] | `mutterschutz` | Mutterschutz & Elternzeit | https://www.bmas.de/DE/Arbeit/Arbeitsrecht/Mutterschutz/mutterschutz.html |
| [ ] | `feuerloesch-pruefung` | Feuerlöscher – Jährliche Prüfpflicht | https://www.baua.de/DE/Angebote/Rechtstexte-und-Technische-Regeln/Regelwerk/TRBS/TRBS1201.html |
| [ ] | `sicherheitsbeauftragter` | Sicherheitsbeauftragter benennen | https://www.dguv.de/de/praevention/vorschriften_regeln/dguv_vorschrift_1/index.jsp |
| [ ] | `unfallmeldepflicht-bg` | Unfallmeldepflicht an Berufsgenossenschaft | https://www.dguv.de/de/leistungen-mitglieder/meldung-unfaelle/index.jsp |
| [ ] | `dguv-v3-elektropruefung` | DGUV V3 – Prüfung elektrischer Geräte & Anlagen | https://www.dguv.de/de/praevention/vorschriften_regeln/dguv_vorschrift_3/index.jsp |
| [ ] | `druckbehaelter-pruefung` | Druckbehälter & Kompressoren – Prüfpflicht | https://www.baua.de/DE/Angebote/Rechtstexte-und-Technische-Regeln/Regelwerk/TRBS/TRBS1201.html |
| [ ] | `psa-bereitstellung` | Persönliche Schutzausrüstung (PSA) bereitstellen | https://www.dguv.de/de/praevention/vorschriften_regeln/dguv_regeln/index.jsp |
| [ ] | `f-gase-dichteprüfung` | F-Gas-Verordnung – Dichteprüfung Kälte-/Klimaanlagen | https://www.umweltbundesamt.de/themen/klima-energie/fluorierte-treibhausgase-f-gase |
| [ ] | `uvv-fahrzeugpruefung` | UVV-Fahrzeugprüfung (DGUV Vorschrift 70) | https://www.dguv.de/de/praevention/vorschriften_regeln/dguv_vorschrift_70/index.jsp |
| [ ] | `maschinenrichtlinie-sicherheit` | Maschinensicherheit & CE-Kennzeichnung | https://www.baua.de/DE/Angebote/Regelwerk/Verordnungen/9-ProdSV.html |
| [ ] | `medizinprodukte-mdr` | EU MDR – Medizinprodukte-Verordnung | https://www.bfarm.de/DE/Medizinprodukte/medizinprodukte_node.html |
| [ ] | `friseur-hygienevorschriften` | Friseur – Hygienevorschriften & Betriebsstätte | https://www.zentralverband-friseure.de |
| [ ] | `taetowierer-hygiene` | Tätowierer & Piercer – Hygiene & §36a IfSG | https://www.gesetze-im-internet.de/ifsg/__36a.html |
| [ ] | `rlt-lueftungsanlage-wartung` | Raumlufttechnische Anlagen (RLT) – Hygiene & Wartung | https://www.vdi.de/richtlinien/details/vdi-6022-blatt-1-raumlufttechnik-hygieneanforderungen |
| [ ] | `ozon-kuehlmittel-ausstieg` | Ozon-abbauende Kältemittel – Nutzungsverbot | https://www.umweltbundesamt.de/themen/klima-energie/fluorierte-treibhausgase-f-gase |
| [ ] | `reg-smart-meter-msbg` | Smart-Meter-Pflicht (MsbG) | https://www.bundesnetzagentur.de |
| [ ] | `reg-msbg` | Smart Meter Pflicht (6.000–100.000 kWh und Anlagen ab 7 kW) | https://bundesnetzagentur.de |
| [ ] | `reg-gluestv-3` | Glücksspiel Jugendschutz (Spielersperrdatei OASIS) | https://oasis-sperrsystem.de |

## Stufe 4 – Förderprogramme mit nicht erreichbarer Programmseite

**4a – Domain existiert nicht (Programm vermutlich eingestellt oder URL erfunden):** Entfernen, sofern keine aktuelle
offizielle Quelle gefunden wird.

| | ID | Titel | URL |
|---|---|---|---|
| [ ] | `foerderprogramm-kuenstliche-intelligenz` | KI-Innovationswettbewerb BMWK | https://www.ki-in-kmu.de/ |
| [ ] | `binnenschifffahrt-modernisierung` | Modernisierung der Binnenschifffahrt (BMDV) | https://www.binnenschifffahrt-foerderung.de/ |
| [ ] | `exportinitiative-energie` | Exportinitiative Energie (BMWK) | https://www.exportinitiative-energie.de/ |
| [ ] | `esf-fachkraefte-sichern` | Fachkräfte sichern – ESF-Programm (BMBF) | https://www.fachkraefte-sichern.de/ |
| [ ] | `solidarpakt-sport-bw` | Solidarpakt Sport Baden-Württemberg | https://www.sportverbaende-bw.de/foerderung/ |
| [ ] | `designfoerderung-hessen` | Designförderung Hessen | https://www.ha-hessen.de/foerderung/design/ |
| [ ] | `start-zuschuss-by` | Start?Zuschuss! Bayern – Gründungsbonus | https://www.gruenderland.bayern.de/foerderung/start-zuschuss/ |

**4b – HTTP 404/410, nach Förderer-Domain.** Bei Domains, auf denen (fast) alle Links tot sind, wirken die URLs
konstruiert; dort lohnt es sich, die Programme beim Förderer neu zu suchen statt einzeln zu reparieren.

| Domain | tot | Programme gesamt | Anteil |
|---|---|---|---|
| www.kfw.de | 27 | 30 | 90 % |
| www.bafa.de | 22 | 26 | 85 % |
| www.bmbf.de | 12 | 12 | 100 % |
| www.nbank.de | 7 | 7 | 100 % |
| www.ilb.de | 7 | 7 | 100 % |
| www.lfa.de | 6 | 6 | 100 % |
| www.aufbaubank.de | 6 | 7 | 86 % |
| www.bmel.de | 6 | 6 | 100 % |
| www.ibb.de | 5 | 6 | 83 % |
| www.ib-sachsen-anhalt.de | 5 | 5 | 100 % |
| www.arbeitsagentur.de | 4 | 6 | 67 % |
| wm.baden-wuerttemberg.de | 4 | 4 | 100 % |
| isb.de | 4 | 4 | 100 % |
| www.bab-bremen.de | 4 | 4 | 100 % |
| www.ble.de | 4 | 4 | 100 % |
| www.bmuv.de | 4 | 5 | 80 % |
| www.saarland.de | 3 | 3 | 100 % |
| www.now-gmbh.de | 3 | 6 | 50 % |
| www.hamburg.de | 3 | 3 | 100 % |
| www.innovation-beratung-foerderung.de | 2 | 5 | 40 % |
| www.sikb.de | 2 | 2 | 100 % |
| www.ifbhh.de | 2 | 5 | 40 % |
| www.eba.bund.de | 2 | 2 | 100 % |
| www.digitale-technologien.de | 2 | 2 | 100 % |
| www.berlin.de | 2 | 2 | 100 % |
| www.bmdv.bund.de | 2 | 2 | 100 % |
| www.vdb-info.de | 2 | 3 | 67 % |
| www.zdh.de | 2 | 2 | 100 % |
| www.inqa.de | 2 | 2 | 100 % |
| www.wtsh.de | 2 | 2 | 100 % |
| www.stmwi.bayern.de | 2 | 2 | 100 % |
| www.eif.org | 1 | 1 | 100 % |
| www.ffa.de | 1 | 1 | 100 % |
| www.landwirtschaft-bw.info | 1 | 1 | 100 % |
| www.efre.nrw.de | 1 | 2 | 50 % |
| www.wirtschaft.nrw | 1 | 3 | 33 % |
| www.hwk-berlin.de | 1 | 1 | 100 % |
| wirtschaft.hessen.de | 1 | 1 | 100 % |
| um.baden-wuerttemberg.de | 1 | 1 | 100 % |
| www.hessen-agentur.de | 1 | 2 | 50 % |
| www.bundesregierung.de | 1 | 2 | 50 % |
| www.bayernlabo.de | 1 | 1 | 100 % |
| www.dbu.de | 1 | 2 | 50 % |
| www.hlnug.de | 1 | 1 | 100 % |
| www.kfw-capital.de | 1 | 1 | 100 % |
| www.smwk.sachsen.de | 1 | 1 | 100 % |
| www.lsb.nrw | 1 | 1 | 100 % |
| mwvlw.rlp.de | 1 | 1 | 100 % |
| www.deutscherimkerbund.de | 1 | 1 | 100 % |
| www.rentenbank.de | 1 | 1 | 100 % |
| www.bundesnetzagentur.de | 1 | 1 | 100 % |
| www.verbraucherzentrale.de | 1 | 1 | 100 % |
| www.muenchen.de | 1 | 1 | 100 % |
| www.stadt-koeln.de | 1 | 1 | 100 % |
| www.bertelsmann-stiftung.de | 1 | 1 | 100 % |
| www.boeckler.de | 1 | 1 | 100 % |
| www.fnr.de | 1 | 1 | 100 % |
| www.forstbw.de | 1 | 1 | 100 % |
| www.schleswig-holstein.de | 1 | 1 | 100 % |
| www.isb.rlp.de | 1 | 1 | 100 % |

<details><summary>Alle 189 Programme (nach Domain)</summary>

**www.kfw.de**

- [ ] `kfw-digitalisierung` – KfW ERP-Förderkredit Digitalisierung
- [ ] `kfw-startgeld` – KfW ERP-Gründerkredit StartGeld
- [ ] `kfw-gruenderkredit-universell` – KfW ERP-Gründerkredit Universell
- [ ] `kfw-unternehmerkredit` – KfW Unternehmerkredit
- [ ] `kfw-energieeffizienzprogramm` – KfW Energieeffizienzprogramm – Produktionsanlagen
- [ ] `kfw-erneuerbare-energien` – KfW Erneuerbare Energien – Standard
- [ ] `kfw-wachstumskredit` – KfW Wachstumskredit – Unternehmen
- [ ] `kfw-nachrangdarlehen` – KfW ERP-Kapital für Gründung (Nachrangdarlehen)
- [ ] `kfw-innovationsfinanzierung` – KfW ERP-Innovationsfinanzierung
- [ ] `gruendercoaching` – Gründercoaching Deutschland (regionale Varianten)
- [ ] `nachfolgekredit-kfw` – KfW Kredit für Unternehmensnachfolge
- [ ] `kfw-freie-berufe` – KfW ERP-Gründerkredit – Freie Berufe
- [ ] `kfw-barrierefrei` – KfW Altersgerecht Umbauen – Kredit für Unternehmen
- [ ] `kfw-altersgerecht-umbauen-455` – KfW Altersgerecht Umbauen (Programm 455)
- [ ] `kfw-kwk-anlagen` – KfW Kraft-Wärme-Kopplung (KWK-Anlagen)
- [ ] `beg-effizienzgebaeude-wg` – BEG Effizienzgebäude Wohngebäude (BEG WG) & Nichtwohngebäude (BEG NWG)
- [ ] `beg-klimafreundlicher-neubau` – BEG Klimafreundlicher Neubau (KFN)
- [ ] `kfw-brennstoffzelle-433` – KfW Brennstoffzelle (Programm 433)
- [ ] `kfw-energieeffizienz-kredit-292` – KfW Energieeffizienz-Kredit (Programm 292)
- [ ] `kfw-erp-digitalisierung-kredit` – KfW ERP-Digitalisierungs- und Innovationskredit
- [ ] `kfw-erp-gruenderkredit-startgeld` – KfW ERP-Gründerkredit StartGeld
- [ ] `kfw-erp-kapital-fuer-gruendung` – KfW ERP-Kapital für Gründung
- [ ] `existenzgruendungsberatung-kfw` – Existenzgründungsberatung (KfW / IHK / HWK)
- [ ] `kfw-261-sanierung` – KfW 261 – Bundesförderung effiziente Gebäude (Kredit)
- [ ] `ressourceneffizienz-kredit` – KfW Ressourceneffizienzprogramm (Kredit)
- [ ] `baukindergeld-ergaenzung` – KfW Wohneigentumsprogramm (Ergänzung Baukindergeld)
- [ ] `wohnraum-modernisieren` – KfW Wohnraum Modernisieren (Kredit 124)

**www.bafa.de**

- [ ] `bafa-beg-einzelmassnahmen` – BEG Einzelmaßnahmen – Bundesförderung für effiziente Gebäude
- [ ] `bafa-transformation` – Transformationsprogramm Mittelstand (BAFA)
- [ ] `bafa-aussenwirtschaft` – Markterschließungsprogramm – Außenwirtschaftsförderung
- [ ] `bafa-heizung-beg` – BEG – Bundesförderung effiziente Gebäude Heizung
- [ ] `bafa-prozesswaerme` – BAFA Bundesförderung Prozesswärme aus erneuerbaren Energien
- [ ] `abgasnachristung-hardware` – Abgasnachrüstung Hardware (Handwerk/KMU)
- [ ] `abwaermevermeidung-nutzung` – Abwärmevermeidung und -nutzung
- [ ] `aussenwirtschaftsfoerderung-bafa` – Außenwirtschaftsförderung – Markterschließungsprogramm
- [ ] `bafa-bundesfoerderung-em-modul1` – BAFA Bundesförderung Energieberatung Mittelstand – Modul 1 (Erstberatung)
- [ ] `bafa-bundesfoerderung-em-modul2` – BAFA Bundesförderung Energieberatung Mittelstand – Modul 2 (Detailberatung)
- [ ] `bafa-bundesfoerderung-em-modul3` – BAFA Bundesförderung Energieberatung Mittelstand – Modul 3 (Contracting-Orientierungsberatung)
- [ ] `bafa-bundesfoerderung-em-modul4` – BAFA Bundesförderung Energieberatung Mittelstand – Modul 4 (Energiemanagementsystem)
- [ ] `bafa-bundesfoerderung-em-modul5` – BAFA Bundesförderung Energieberatung Mittelstand – Modul 5 (Energieaudit DIN EN 16247)
- [ ] `beg-einzelmassnahmen-em` – BEG Einzelmaßnahmen (BEG EM) – Bundesförderung effiziente Gebäude
- [ ] `biomasse-anlagen-foerderung` – Förderung Biomasse-Anlagen (Biogas, Pellets, Hackschnitzel)
- [ ] `energieberatung-mittelstand-bafa` – Energieberatung Mittelstand (BAFA Hauptprogramm)
- [ ] `waermepumpen-zuschuss-bafa` – BAFA Wärmepumpen-Zuschuss (BEG EM)
- [ ] `solarthermie-bafa` – BAFA Solarthermie-Förderung (BEG EM)
- [ ] `busfoerderung-alternative-antriebe` – Förderung alternativ angetriebener Busse (BMDV)
- [ ] `druckluftsysteme-foerderung` – Effizienz von Druckluft- und Pumpenanlagen (BAFA EEW)
- [ ] `bundesfoerderung-waermenetze` – Bundesförderung Wärmenetze (BEW)
- [ ] `lueges-anlagen-foerderung` – Lüftungsanlagen-Förderung (BEG EM Klimaanlage/Lüftung)

**www.bmbf.de**

- [ ] `bmbf-kmu-innovativ` – BMBF KMU-innovativ – Technologieoffensive
- [ ] `bmbf-validierung` – BMBF Validierung des Innovationspotenzials
- [ ] `bmbf-berufsbildung` – BMBF Berufsbildung 4.0 – Digitale Transformation
- [ ] `soziale-innovation-bmbf` – BMBF Soziale Innovation
- [ ] `bmbf-ikt` – BMBF IKT 2020 – Informations- und Kommunikationstechnologien
- [ ] `pflegeinnovationen-bmbf` – BMBF Pflegeinnovationen – Neue Versorgungsformen
- [ ] `bmbf-quantentechnologien` – BMBF Quantentechnologien – Aus der Grundlagenforschung
- [ ] `bmbf-kreislaufwirtschaft` – BMBF Kreislaufwirtschaft – Ressourceneffizienz
- [ ] `bundesfoerderung-lebensmittel` – Bundesinnovationsprogramm Lebensmittel
- [ ] `kmu-innovativ-material` – KMU-innovativ: Materialforschung
- [ ] `kmu-innovativ-pharma` – KMU-innovativ: Pharma & Medizintechnik
- [ ] `kmu-innovativ-ikt` – KMU-innovativ: Informations- und Kommunikationstechnologien (IKT)

**www.nbank.de**

- [ ] `nbank-gruendung-ni` – NBank Gründungsfinanzierung Niedersachsen
- [ ] `niedersachsenkredit` – Niedersachsenkredit
- [ ] `nbank-energie-ni` – NBank Energieeffizienz Niedersachsen
- [ ] `nbank-innovation-ni` – NBank Innovationsförderung Niedersachsen
- [ ] `efre-ni` – EFRE Niedersachsen – Betriebliche Investitionen
- [ ] `digitalbonus-niedersachsen` – Digitalbonus Niedersachsen
- [ ] `tourismusfoerderung-ni` – Tourismusförderung Niedersachsen

**www.ilb.de**

- [ ] `ilb-gruendung-bb` – ILB Gründungsförderung Brandenburg
- [ ] `ilb-mittelstand-bb` – ILB Mittelstandsförderung Brandenburg
- [ ] `ilb-energie-bb` – ILB Brandenburg – Energieeffizienzkredit
- [ ] `ilb-innovation-bb` – ILB Brandenburg – Innovationsförderung (RENplus)
- [ ] `tourismusfoerderung-bb` – Tourismusförderung Brandenburg
- [ ] `ilb-kredit-gruendung-bb` – ILB Brandenburg: Gründungskredit
- [ ] `grin-gruendung-bb` – GRIN – Gründung Innovativ Brandenburg

**www.lfa.de**

- [ ] `lfa-startkredit-bay` – LfA Startkredit Bayern
- [ ] `lfa-digitalisierungskredit-bay` – LfA Digitalisierungskredit Bayern
- [ ] `lfa-energiekredit-bay` – LfA Bayerischer Energiekredit
- [ ] `tourismusfoerderung-bay` – Tourismusinfrastrukturförderung Bayern
- [ ] `lfa-wachstumskredit-bay` – LfA Wachstumskredit Bayern
- [ ] `baytp-technologieprogramm` – BayTP – Bayerisches Technologieförderprogramm

**www.aufbaubank.de**

- [ ] `tab-gruendung-th` – Thüringer Aufbaubank – Startkredit
- [ ] `tab-innovation-th` – Thüringer Innovationsförderung (ThINK)
- [ ] `tab-buergschaft-th` – TAB Bürgschaft Thüringen
- [ ] `tab-energie-th` – Thüringer Energieeffizienzprogramm
- [ ] `tourismusfoerderung-th` – Tourismusinfrastruktur Thüringen
- [ ] `solar-invest-thueringen` – Solar Invest Thüringen

**www.bmel.de**

- [ ] `gak-agrar` – GAK – Gemeinschaftsaufgabe Agrarstruktur
- [ ] `gap-direktzahlungen` – EU-Direktzahlungen Landwirtschaft (GAP)
- [ ] `eler-laendlicher-raum` – ELER – Europäischer Landwirtschaftsfonds für ländliche Räume
- [ ] `tourismusinfrastruktur-bund` – Bundesprogramm Ländlicher Tourismus
- [ ] `leader-foerderung` – LEADER – Lokale Entwicklung ländlicher Räume (EU)
- [ ] `ackerbau-strategie-bmel` – Ackerbaustrategie 2035 – Fördermaßnahmen (BMEL)

**www.ibb.de**

- [ ] `ibb-gruendungskredit` – IBB Gründungskredit Berlin
- [ ] `ibb-wachstumskredit` – IBB Wachstumskredit Berlin
- [ ] `profit-berlin` – ProFIT Berlin – Innovationsförderung
- [ ] `efre-berlin` – EFRE Berlin – Digitale Wirtschaft und Innovation
- [ ] `digitalprämien-berlin` – Digitalprämien Berlin (IBB)

**www.ib-sachsen-anhalt.de**

- [ ] `ibsa-gruendung` – IB Sachsen-Anhalt Gründungsfinanzierung
- [ ] `ibsa-mittelstand` – IB Sachsen-Anhalt Mittelstandsförderung
- [ ] `ibsa-digital-san` – IB Sachsen-Anhalt – Digitalisierungsförderung
- [ ] `efre-san` – EFRE Sachsen-Anhalt – Betriebliche Investitionen
- [ ] `weiterbildung-direkt-san` – Weiterbildung DIREKT Sachsen-Anhalt

**www.arbeitsagentur.de**

- [ ] `foerderung-berufsausbildung` – Förderung der Berufsausbildung (FbA)
- [ ] `eingliederungszuschuss` – Eingliederungszuschuss (EGZ)
- [ ] `avgs-coaching` – AVGS – Aktivierungs- und Vermittlungsgutschein (Coaching)
- [ ] `schulungsbonus-regional` – Schulungsbonus / Betrieblicher Weiterbildungsbonus (Regional)

**wm.baden-wuerttemberg.de**

- [ ] `innovationsgutscheine-bw` – Innovationsgutscheine BW (Stufe A + B)
- [ ] `tourismusinfrastruktur-bw` – Tourismusinfrastrukturprogramm BW
- [ ] `meisterpramie-bw` – Meisterprämie Baden-Württemberg
- [ ] `einzelhandel-digitalisierung-bw` – Digitalisierungshilfe Einzelhandel BW

**isb.de**

- [ ] `isb-gruendung-rlp` – ISB Gründungsfinanzierung Rheinland-Pfalz
- [ ] `isb-mittelstand-rlp` – ISB Mittelstandskredit Rheinland-Pfalz
- [ ] `isb-digital-rlp` – ISB Digitalisierungsförderung Rheinland-Pfalz
- [ ] `efre-rlp` – EFRE Rheinland-Pfalz – Innovation und Klimaresilienz

**www.bab-bremen.de**

- [ ] `bab-gruendung-hb` – BAB Gründungsfinanzierung Bremen
- [ ] `bab-mittelstand-hb` – BAB Mittelstandsförderung Bremen
- [ ] `bab-innovation-hb` – BAB Bremen – Innovationsfinanzierung
- [ ] `bab-energie-hb` – BAB Bremen – Energieeffizienzkredit

**www.ble.de**

- [ ] `agrarinvestitionsfoerderung-aif` – Agrarinvestitionsförderung (AFP)
- [ ] `emff-anpassung-fangflotte` – EMFF: Anpassung der Fangflotte
- [ ] `tierwohl-stallumbau` – Bundesprogramm Tierwohl – Stallumbau (BMEL)
- [ ] `agrar-innovationsfoerderung-ble` – BLE – Innovationsförderung Agrar (EIP-AGRI)

**www.bmuv.de**

- [ ] `bmu-klimaanpassung-kommunen` – Anpassung an den Klimawandel (BMUV Kommunen & NGO)
- [ ] `bmuv-ressourceneffizienz` – BMUV: Ressourceneffizienz (ProgRess / NaWi)
- [ ] `bmuv-e-lastenraeder` – BMUV: Förderung von E-Lastenrädern
- [ ] `plastikvermeindung-bmuv` – BMUV: Plastikreduzierung und Kreislaufwirtschaft

**www.saarland.de**

- [ ] `saar-innovation` – Saarland Innovationsförderung (EFRE)
- [ ] `saar-energie` – Saarland Energieeffizienzförderung
- [ ] `streuobstwiesen-saarland` – Förderung Streuobstwiesen Saarland

**www.now-gmbh.de**

- [ ] `bmdv-lkw-bioprogramm` – Förderung Lkw Alternative Antriebe
- [ ] `hyland-wasserstoff-regionen` – HyLand – Wasserstoffregionen in Deutschland
- [ ] `landstrom-anlagen` – Landstromanlagen in Häfen (BMDV)

**www.hamburg.de**

- [ ] `elbkulturfonds-hamburg` – Elbkulturfonds Hamburg
- [ ] `hamburg-solarcity` – Hamburger Masterplan SolarCity
- [ ] `agrar-umwelt-hh` – Agrar-Umwelt-Maßnahmen Hamburg (AUM)

**www.innovation-beratung-foerderung.de**

- [ ] `go-digital-digitalisierung` – go-digital – Modul Digitalisierung
- [ ] `go-digital-markterschliessung` – go-digital – Modul Markterschließung

**www.sikb.de**

- [ ] `sikb-gruendung-sl` – SIKB Saarland Gründungsfinanzierung
- [ ] `saar-mittelstand` – Saarland Mittelstandsförderung

**www.ifbhh.de**

- [ ] `ifb-wachstum-hh` – IFB Wachstumskredit Hamburg
- [ ] `profil-hamburg-innovation` – PROFIL – Innovations- und Wachstumsfinanzierung Hamburg

**www.eba.bund.de**

- [ ] `bmdv-bahn-gueter` – Bundesprogramm Gleisanschluss (Schienengüterverkehr)
- [ ] `combined-transport-foerderung` – Kombinierter Güterverkehr (BMWK/BMDV)

**www.digitale-technologien.de**

- [ ] `ki-anwendung-aif` – KI-Anwendung: Mittelstand innovativ & digital (MID) – KI
- [ ] `bmwk-ki-leuchttuerme` – BMWK: KI-Leuchttürme für den Mittelstand

**www.berlin.de**

- [ ] `berliner-projektfonds-kultur` – Berliner Projektfonds Kulturelle Bildung
- [ ] `berlin-solarplus` – Berlin Solarplus – Speicher-Zuschuss Berlin

**www.bmdv.bund.de**

- [ ] `bmdv-drohnen-innovationen` – BMDV: Innovative Hafentechnologien (IHATEC) & Drohnen-Innovationen
- [ ] `bmdv-radverkehrsfoerderung` – BMDV: Radverkehrsförderung (Sonderprogramm Stadt und Land)

**www.vdb-info.de**

- [ ] `buergschaften-buergschaftsbanken` – Bürgschaften der Bürgschaftsbanken (BB)
- [ ] `wagniskapital-regional` – Regionale Wagniskapital- und Beteiligungsprogramme

**www.zdh.de**

- [ ] `e-business-gutscheine` – E-Business-Gutscheine für Handwerk
- [ ] `handwerksbonus-regional` – Handwerksbonus (Regional / Länderprogramme)

**www.inqa.de**

- [ ] `inqa-coaching` – INQA-Coaching
- [ ] `vier-tage-woche-beratung` – 4-Tage-Woche und flexible Arbeitszeitmodelle (Beratungsförderung)

**www.wtsh.de**

- [ ] `digitalbonus-nord-sh` – Digitalbonus Nord (Schleswig-Holstein)
- [ ] `betriebliche-weiterbildung-sh` – Betriebliche Weiterbildung Schleswig-Holstein (ESF)

**www.stmwi.bayern.de**

- [ ] `handwerk-premium-by` – Handwerk Premium Bayern
- [ ] `meister-extra-by` – Meister-Extra Bayern – Meistergründungsprämie Plus

**www.eif.org**

- [ ] `cosme-kreditgarantie` – InvestEU / COSME – KMU-Kreditgarantie

**www.ffa.de**

- [ ] `filmfoerderung-ffa` – Filmförderungsanstalt (FFA) – Projektfilmförderung

**www.landwirtschaft-bw.info**

- [ ] `elr-bw` – ELR – Entwicklungsprogramm Ländlicher Raum BW

**www.efre.nrw.de**

- [ ] `efre-nrw` – EFRE NRW – Innovationsförderung

**www.wirtschaft.nrw**

- [ ] `tourismusfoerderung-nrw` – Tourismusförderung NRW

**www.hwk-berlin.de**

- [ ] `gruenderinnenkonto-berlin` – Meistergründungsprämie Berlin

**wirtschaft.hessen.de**

- [ ] `loewe-innovation-he` – LOEWE Innovation Hessen

**um.baden-wuerttemberg.de**

- [ ] `klimaschutz-plus-bw` – Klimaschutz-Plus Baden-Württemberg

**www.hessen-agentur.de**

- [ ] `hessen-innovationsfoerderung` – HA Hessen Agentur – Innovationsförderung

**www.bundesregierung.de**

- [ ] `ausstellungsfoerderung-bkm` – Ausstellungsförderung (BKM – Kulturförderung)

**www.bayernlabo.de**

- [ ] `bayerisches-modernisierungsprogramm` – Bayerisches Wohnungsbauprogramm / Modernisierungsprogramm

**www.dbu.de**

- [ ] `dbu-green-startup` – DBU – Green Startup-Programm

**www.hlnug.de**

- [ ] `halm-hessen-agrar` – HALM – Hessisches Programm für Agrarumwelt- und Landschaftspflege-Maßnahmen

**www.kfw-capital.de**

- [ ] `zukunftsfonds-startup` – Zukunftsfonds – Startup-Kapital (KfW, EIF)

**www.smwk.sachsen.de**

- [ ] `kulturraumfoerderung-sachsen` – Kulturraumförderung Sachsen

**www.lsb.nrw**

- [ ] `sportstattenbau-nrw` – Moderne Sportstätte NRW – Sportstättenbauförderung

**mwvlw.rlp.de**

- [ ] `eulle-rlp` – EULLE – Entwicklungsprogramm Umweltmaßnahmen Ländlicher Raum RLP

**www.deutscherimkerbund.de**

- [ ] `foerderung-imkerei` – Förderung der Imkerei (Bundesministerium / Länder)

**www.rentenbank.de**

- [ ] `rentenbank-agrar` – Landwirtschaftliche Rentenbank – Agrarinvestitionskredite

**www.bundesnetzagentur.de**

- [ ] `eeg-einspeisung` – EEG – Einspeisevergütung Erneuerbare Energien

**www.verbraucherzentrale.de**

- [ ] `verbraucherschutz-projekte` – Verbraucherschutz-Projekte (BMUV / Verbraucherzentralen)

**www.muenchen.de**

- [ ] `muenchen-klimaschutz-fes` – Münchner Förderprogramm Energieeinsparung (FES)

**www.stadt-koeln.de**

- [ ] `koeln-klimaschutz` – Kölner Klimaschutz-Förderprogramm

**www.bertelsmann-stiftung.de**

- [ ] `bertelsmann-stiftung` – Bertelsmann Stiftung – Projektförderung Soziale Innovation

**www.boeckler.de**

- [ ] `hans-boeckler-stiftung` – Hans-Böckler-Stiftung – Mitbestimmungsförderung & Forschung

**www.fnr.de**

- [ ] `fnr-nachwachsende-rohstoffe` – FNR – Nachwachsende Rohstoffe (BMEL)

**www.forstbw.de**

- [ ] `waldwirtschaft-bw` – Förderung Nachhaltige Waldwirtschaft Baden-Württemberg

**www.schleswig-holstein.de**

- [ ] `bildungsurlaub-sh` – Bildungsurlaub Schleswig-Holstein (Lohnfortzahlung)

**www.isb.rlp.de**

- [ ] `wagniskapital-rlp` – Wagniskapital-Beteiligung Rheinland-Pfalz

</details>

## Stufe 5 – Mögliche Dubletten

Der Bestand besteht aus zwei Generationen: 93 Einträge ohne Präfix und
352 mit `reg-` (vermutlich aus `backend/src/db/migrate-regulierung.ts`). Bei denselben Gesetzen
überschneiden sie sich teilweise. Zusammenführen oder bewusst als getrennte Teilpflichten belassen.

**Gleiches Gesetz in beiden Generationen:**

- [ ] `betrsichv_2015`: `aufzugspruefung`, `reg-betrsichv`
- [ ] `betrvg`: `betriebsrat`, `reg-betrvg-1`, `reg-betrvg-38`
- [ ] `biostoffv_2013`: `biostoffv-infektionsschutz`, `reg-biostoffv`
- [ ] `gastg`: `gaststaettenerlaubnis`, `reg-gaststaettenrecht-laender`
- [ ] `gefstoffv_2010`: `gefahrstoffverzeichnis`, `reg-gefstoffv-asbest`, `reg-gefstoffv`, `reg-gefstoffv-2`, `reg-gefstoffv-3`
- [ ] `gwg_2017`: `geldwaesche-geldwschg`, `reg-gwg`
- [ ] `hgb`: `datev-buchfuehrungspflicht`, `reg-hgb-241a`, `reg-hgb-325`, `reg-hgb-267`, `reg-wp-pflicht-316`, `reg-cbcr-offenlegung`
- [ ] `hinschg`: `whistleblower-hinweisgeberschutz`, `reg-hinschg`
- [ ] `hwo`: `meisterpflicht-handwerk`, `reg-hwo-meisterpflicht`
- [ ] `sgb_9_2018`: `schwerbehindertenabgabe`, `reg-sgb-ix-schwerb`, `reg-sgb-ix-3`
- [ ] `whg_2009`: `abwassereinleitung`, `oel-fettabscheider`, `reg-whg`

**Identische Rechtsgrundlage:**

- [ ] „eu-vo 2024/1689“: `reg-eu-ai-act`, `reg-eu-vo-5`
- [ ] „eu-vo 2022/2554“: `reg-eu-vo-4`, `reg-eu-vo-19`
- [ ] „eu-vo 2019/2088“: `reg-eu-vo-11`, `reg-eu-vo-23`
- [ ] „stberg §§1ff.“: `reg-stberg`, `reg-stberg-2`
- [ ] „estg §19a“: `reg-estg-8`, `reg-estg-9`
- [ ] „dfb-spielervermittlero 2024“: `reg-dfb-spielervermittlero`, `reg-dfb-spielervermittlero-2`

## Stufe 6 – Quelle ist nur eine Startseite

Kein inhaltliches Risiko an sich, aber nicht nachprüfbar und vom Rechtsstand-Monitor nicht überwachbar.
Konkrete Vorschrift verlinken (bei Bundesrecht `https://www.gesetze-im-internet.de/<kürzel>/…`).

| Host | Anzahl |
|---|---|
| eur-lex.europa.eu | 38 |
| www.gesetze-im-internet.de | 33 |
| bundesfinanzministerium.de | 5 |
| www.bundesfinanzministerium.de | 4 |
| echa.europa.eu | 4 |
| www.bfdi.bund.de | 2 |
| www.baua.de | 2 |
| www.verpackungsregister.org | 2 |
| dguv.de | 2 |
| bsi.bund.de | 2 |
| bafa.de | 2 |
| dfb.de | 2 |
| www.elster.de | 1 |
| www.bundesanzeiger.de | 1 |
| www.bundesfachstelle-barrierefreiheit.de | 1 |
| www.bzst.de | 1 |
| www.zentralverband-friseure.de | 1 |
| www.vds.de | 1 |
| www.bauordnungen.de | 1 |
| www.bauministerkonferenz.de | 1 |
| www.kba.de | 1 |
| www.bstbk.de | 1 |
| www.brak.de | 1 |
| www.bak.de | 1 |
| www.bsi.bund.de | 1 |
| www.dehst.de | 1 |
| www.bafa.de | 1 |
| www.bundesnetzagentur.de | 1 |
| ksvg.de | 1 |
| minijob-zentrale.de | 1 |
| psvag.de | 1 |
| soka-bau.de | 1 |
| zoll.de | 1 |
| elster.de | 1 |
| bbk.bund.de | 1 |
| dehst.de | 1 |
| marktstammdatenregister.de | 1 |
| bundesnetzagentur.de | 1 |
| transparenzregister.de | 1 |
| bundesaerztekammer.de | 1 |
| dakks.de | 1 |
| ec.europa.eu | 1 |
| ulak.de | 1 |
| oasis-sperrsystem.de | 1 |
| efrag.eu | 1 |

<details><summary>Alle 131 Einträge</summary>

- [ ] `cookie-consent` – Cookie-Consent / Einwilligungsmanagement (https://www.bfdi.bund.de)
- [ ] `gewerbesteuer-erklaerung` – Gewerbesteuererklärung (https://www.elster.de)
- [ ] `jahresabschluss-offenlegung` – Jahresabschluss & Offenlegungspflicht (https://www.bundesanzeiger.de)
- [ ] `elektronische-rechnung` – E-Rechnungspflicht (B2B ab 2025) (https://www.bundesfinanzministerium.de)
- [ ] `arbeitsschutz-unterweisung` – Arbeitsschutzunterweisung (https://www.baua.de)
- [ ] `dsgvo-datenschutzbeauftragter` – Datenschutzbeauftragter benennen (https://www.bfdi.bund.de)
- [ ] `verpackungsgesetz` – Verpackungsgesetz – LUCID-Registrierung (https://www.verpackungsregister.org)
- [ ] `barrierefreiheit-kundenverkehr` – Barrierefreiheit (Kundenbereiche) (https://www.bundesfachstelle-barrierefreiheit.de/)
- [ ] `abluft-kuechenabzug` – Küchenabluft & Fettfilterreinigung (https://www.baua.de)
- [ ] `kassenbon-belegpflicht` – Belegausgabepflicht (Bonpflicht) (https://www.bzst.de)
- [ ] `friseur-hygienevorschriften` – Friseur – Hygienevorschriften & Betriebsstätte (https://www.zentralverband-friseure.de)
- [ ] `sprinkleranlage-pruefung` – Sprinkleranlage – Wartung & Prüfpflicht (https://www.vds.de)
- [ ] `leuchtreklame-baugenehmigung` – Außenwerbung & Leuchtreklame – Baugenehmigung (https://www.bauordnungen.de)
- [ ] `nutzungsaenderung-baugenehmigung` – Nutzungsänderung – Baugenehmigung (https://www.bauministerkonferenz.de/)
- [ ] `kfz-werkstatt-zulassung` – Kfz-Werkstatt – Betriebserlaubnis & ASU-Anerkennung (https://www.kba.de)
- [ ] `steuerberaterpflichten` – Steuerberater – Berufspflichten & Kanzleiorganisation (https://www.bstbk.de)
- [ ] `rechtsanwalt-berufspflichten` – Rechtsanwalt – Berufspflichten & Kanzleiorganisation (https://www.brak.de)
- [ ] `architekt-berufspflichten` – Architekt – Kammerpflicht & Berufshaftpflicht (https://www.bak.de)
- [ ] `reg-nis-2` – NIS-2-Richtlinie - Cybersicherheitspflichten (https://www.bsi.bund.de)
- [ ] `reg-e-rechnung` – E-Rechnungspflicht (B2B) (https://www.bundesfinanzministerium.de)
- [ ] `reg-eu-ets-behg` – CO2-Bepreisung - EU-Emissionshandel und BEHG (https://www.dehst.de)
- [ ] `reg-energieaudit-edl-g` – Energieaudit - EDL-G (alle 4 Jahre) (https://www.bafa.de)
- [ ] `reg-smart-meter-msbg` – Smart-Meter-Pflicht (MsbG) (https://www.bundesnetzagentur.de)
- [ ] `reg-verpackg` – Verpackungsgesetz - LUCID-Registrierungspflicht (https://www.verpackungsregister.org)
- [ ] `reg-tse-pflicht` – Elektronische Kassensysteme - TSE-Pflicht und Meldepflicht (https://www.bundesfinanzministerium.de)
- [ ] `reg-gastro-mwst-7` – Gastronomie - Ermäßigter Umsatzsteuersatz 7 % auf Speisen (https://www.bundesfinanzministerium.de)
- [ ] `reg-dguv` – Ersthelfer-Pflicht (mind. 5% der MA) (https://dguv.de)
- [ ] `reg-ksvg` – Künstlersozialkasse (5% Abgabe auf Honorare) (https://ksvg.de)
- [ ] `reg-sgb-iv-2` – Minijob Pauschalbeiträge 30% (https://minijob-zentrale.de)
- [ ] `reg-sgb-vii-2` – BG-Anmeldung und Jahresnachweis Lohnsummen (https://dguv.de)
- [ ] `reg-betravg-2` – PSV-Pflichtmitgliedschaft (Direktzusagen, U-Kassen) (https://psvag.de)
- [ ] `reg-deuev` – DEÜV-Meldeverfahren (Jahresmeldung bis 15.2.) (https://www.gesetze-im-internet.de/)
- [ ] `reg-brtv` – SOKA-BAU (Urlaub, Rentenbeihilfe, Bildung im Bau) (https://soka-bau.de)
- [ ] `reg-ustg` – E-Rechnungspflicht B2B (Empfang ab 2025, Versand gestaffelt bis 2028) (https://bundesfinanzministerium.de)
- [ ] `reg-gobd` – GoBD (Unveränderbarkeit digitaler Buchführung) (https://bundesfinanzministerium.de)
- [ ] `reg-minstg` – Globale Mindeststeuer Pillar 2 (15%) (https://bundesfinanzministerium.de)
- [ ] `reg-uzk` – Zollanmeldung Einfuhr/Ausfuhr (EORI-Nummer) (https://zoll.de)
- [ ] `reg-ustg-4` – OSS One-Stop-Shop (ausländische USt zentral in DE) (https://elster.de)
- [ ] `reg-eu-vo` – IFRS Konzernabschluss (https://eur-lex.europa.eu)
- [ ] `reg-eu-vo-2` – DSGVO Grundsätze (rechtmäßige Verarbeitung, Datenschutzerklärung) (https://eur-lex.europa.eu)
- [ ] `reg-art-28` – Auftragsverarbeitung AVV (https://eur-lex.europa.eu)
- [ ] `reg-art-33-34` – Datenpannenmeldung (72 Stunden an LfDI) (https://eur-lex.europa.eu)
- [ ] `reg-art-35` – Datenschutz-Folgenabschätzung DSFA (https://eur-lex.europa.eu)
- [ ] `reg-art-44-49` – Drittlandtransfer (SCCs, Angemessenheitsbeschluss) (https://eur-lex.europa.eu)
- [ ] `reg-nis` – NIS-2 Cybersicherheit (18 kritische Sektoren, BSI-Meldung) (https://bsi.bund.de)
- [ ] `reg-eu-vo-3` – Cyber Resilience Act CRA (vernetzte Produkte, Updates 5 J.) (https://eur-lex.europa.eu)
- [ ] `reg-eu-vo-4` – DORA (Finanzsektor ICT-Risiko, Vorfallsmeldung) (https://eur-lex.europa.eu)
- [ ] `reg-kritis-dachg` – KRITIS-DachG (physische Sicherheit kritischer Anlagen) (https://bbk.bund.de)
- [ ] `reg-bsig` – IT-Grundschutz BSI / ISMS (KRITIS, alle 2 J. Nachweis) (https://bsi.bund.de)
- [ ] `reg-eu-vo-5` – EU AI Act (Hochrisiko-KI, Verbote, Konformitätsbewertung) (https://eur-lex.europa.eu)
- [ ] `reg-eu-vo-6` – EU Digital Services Act DSA (Meldestelle, Transparenz) (https://eur-lex.europa.eu)
- [ ] `reg-eu-vo-7` – EU Digital Markets Act DMA (Gatekeeper-Pflichten) (https://eur-lex.europa.eu)
- [ ] `reg-eu-vo-8` – Produktsicherheitsverordnung GPSR (CE, Safety-Gate-Meldung) (https://eur-lex.europa.eu)
- [ ] `reg-eu-rl` – Greenwashing-Verbot (Nachweispflicht für Umweltaussagen, ab Sep. 2026) (https://eur-lex.europa.eu)
- [ ] `reg-eu-vo-9` – Kosmetikrecht (Sicherheitsbewertung, CPNP-Notifizierung) (https://eur-lex.europa.eu)
- [ ] `reg-eu-rl-2` – CSRD Nachhaltigkeitsbericht (ESRS-Standards) (https://eur-lex.europa.eu)
- [ ] `reg-eu-vo-10` – EU-Taxonomie Offenlegung (taxonomiekonforme Aktivitäten) (https://eur-lex.europa.eu)
- [ ] `reg-eu-vo-11` – SFDR Nachhaltigkeitsoffenlegung (https://eur-lex.europa.eu)
- [ ] `reg-eu-vo-12` – EUDR Entwaldungsfreie Lieferkette (https://eur-lex.europa.eu)
- [ ] `reg-rl` – EU-Emissionshandel ETS (CO2-Zertifikate, Verifizierung) (https://dehst.de)
- [ ] `reg-eu-vo-13` – CBAM Kohlenstoffgrenzausgleich (Stahl, Zement, ab 2026) (https://eur-lex.europa.eu)
- [ ] `reg-edl-g` – Energieaudit alle 4 Jahre (https://bafa.de)
- [ ] `reg-eu-vo-14` – REACH Chemikalienregistrierung (ab 1 t/Jahr bei ECHA, SCIP-Meldung) (https://echa.europa.eu)
- [ ] `reg-eu-vo-15` – CLP Chemikalienkennzeichnung (GHS-System) (https://echa.europa.eu)
- [ ] `reg-eu-vo-16` – F-Gase-Verordnung (Dichtheitsprüfung, Zertifizierung) (https://eur-lex.europa.eu)
- [ ] `reg-eu-vo-17` – Biozidrecht (Zulassung, Kennzeichnung) (https://eur-lex.europa.eu)
- [ ] `reg-altfahrzeugv` – Altfahrzeugverordnung (Rücknahme, Recycling 95%) (https://www.gesetze-im-internet.de/)
- [ ] `reg-mastrv` – Marktstammdatenregister (Strom-/Gas-Anlagen ab 7 kW) (https://marktstammdatenregister.de)
- [ ] `reg-msbg` – Smart Meter Pflicht (6.000–100.000 kWh und Anlagen ab 7 kW) (https://bundesnetzagentur.de)
- [ ] `reg-avbfernwaermev` – Fernwärme Preisregelung (Anschluss- und Versorgungspflicht) (https://www.gesetze-im-internet.de/)
- [ ] `reg-eu-vo-18` – MiCA Kryptowerte (BaFin-Lizenz, Whitepaper, Reserven) (https://eur-lex.europa.eu)
- [ ] `reg-eu-vo-19` – DORA digitale Resilienz Finanzsektor (https://eur-lex.europa.eu)
- [ ] `reg-gwg-2` – Transparenzregister (wirtschaftlich Berechtigte) (https://transparenzregister.de)
- [ ] `reg-eu-vo-20` – Insiderrecht / Marktmissbrauch (MAR) (https://eur-lex.europa.eu)
- [ ] `reg-mar` – Ad-hoc-Meldepflicht (Insiderinformationen unverzüglich) (https://eur-lex.europa.eu)
- [ ] `reg-eu-vo-21` – Prospektpflicht bei Wertpapierangeboten ab 8 Mio. € (https://eur-lex.europa.eu)
- [ ] `reg-eu-vo-22` – Crowdfunding Regulierung (BaFin-Zulassung, max. 5 Mio. €/Projekt) (https://eur-lex.europa.eu)
- [ ] `reg-eu-vo-23` – SFDR Nachhaltigkeitsoffenlegung Finanzprodukte (https://eur-lex.europa.eu)
- [ ] `reg-dual-use-vo` – Exportkontrolle Dual-Use (BAFA-Genehmigung) (https://bafa.de)
- [ ] `reg-vob-b` – VOB/B öffentliche Bauverträge (Abnahme, Mängelhaftung, Kündigung) (https://www.gesetze-im-internet.de/)
- [ ] `reg-eu-vo-24` – Medizinprodukte MDR (CE, Benannte Stelle ab Klasse IIa) (https://eur-lex.europa.eu)
- [ ] `reg-heimgesetze` – Heimrecht Pflegeeinrichtungen (Betriebserlaubnis, Personalschlüssel) (https://www.gesetze-im-internet.de/)
- [ ] `reg-rilibaek` – Labormedizin Qualitätssicherung (Ringversuche, RiliBäk) (https://bundesaerztekammer.de)
- [ ] `reg-eu-vo-25` – Lebensmittelkennzeichnung (Zutaten, Allergene, Nährwerte, MHD) (https://eur-lex.europa.eu)
- [ ] `reg-eu-vo-26` – Bio-Zertifizierung (anerkannte Kontrollstelle, jährliche Kontrolle) (https://eur-lex.europa.eu)
- [ ] `reg-vo-3` – Fleischhygiene (amtliche Tierärztin, Genusstauglichkeitskennzeichnung) (https://www.gesetze-im-internet.de/)
- [ ] `reg-eu-vo-27` – Novel Food Zulassung (https://eur-lex.europa.eu)
- [ ] `reg-tabakerzg` – Tabakerzeugniskontrolle (Warnhinweise, Track-and-Trace) (https://www.gesetze-im-internet.de/)
- [ ] `reg-baugb` – Baugenehmigung (Landesbauordnungen, Bebauungsplan) (https://www.gesetze-im-internet.de/)
- [ ] `reg-schwarzarbg` – Schwarzarbeitsgesetz Schriftform (Bau, Gastro, Gebäudereinigung, Spedition) (https://www.gesetze-im-internet.de/)
- [ ] `reg-eu-vo-28` – Cross Compliance (EU-Förderung: Umwelt-, Tierschutz-, Lebensmittelauflagen) (https://eur-lex.europa.eu)
- [ ] `reg-eu-vo-29` – Direktzahlungen Landwirte (jährlicher Antrag, Konditionalität) (https://www.gesetze-im-internet.de/)
- [ ] `reg-gastg` – Gaststättenerlaubnis (Zuverlässigkeit, HACCP, Nichtraucherschutz) (https://www.gesetze-im-internet.de/)
- [ ] `reg-ustg-5` – MwSt 7% auf Speisen in Restaurants (ab 2026 dauerhaft) (https://bundesfinanzministerium.de)
- [ ] `reg-eu-vo-30` – Maschinenverordnung (CE, technische Dokumentation) (https://eur-lex.europa.eu)
- [ ] `reg-1` – Niederspannungsrichtlinie LVD (50V–1000V, CE) (https://www.gesetze-im-internet.de/)
- [ ] `reg-fuag` – Funkanlagen-Richtlinie RED (WLAN, Bluetooth, Mobilfunk) (https://www.gesetze-im-internet.de/)
- [ ] `reg-14` – Druckgeräterichtlinie PED (https://www.gesetze-im-internet.de/)
- [ ] `reg-eu-rl-3` – Aufzugsrichtlinie (neue Aufzüge: CE, Konformitätsprüfung) (https://eur-lex.europa.eu)
- [ ] `reg-spielzv` – Spielzeugrichtlinie (CE, Sicherheitsanforderungen, Alterseinstufung) (https://www.gesetze-im-internet.de/)
- [ ] `reg-eu-vo-31` – Ökodesign-Verordnung ESPR (Mindestanforderungen, gestaffelt ab 2026) (https://eur-lex.europa.eu)
- [ ] `reg-archg` – Architekt (Kammermitgliedschaft, Studium + Praxis) (https://www.gesetze-im-internet.de/)
- [ ] `reg-apoapprobo` – Apotheker Approbation (https://www.gesetze-im-internet.de/)
- [ ] `reg-iso` – DAkkS-Akkreditierung (Prüf-/Kalibrierlabore, QMS) (https://dakks.de)
- [ ] `reg-gluestv` – Glücksspielstaatsvertrag GlüStV (Lizenz je Produkt, Spielerschutz) (https://www.gesetze-im-internet.de/)
- [ ] `reg-mstv` – Rundfunklizenz / Medienrecht (Streaming-Zulassung, Programmvorschriften) (https://www.gesetze-im-internet.de/)
- [ ] `reg-lpg` – Presserecht Impressum Print (verantwortlicher Redakteur) (https://www.gesetze-im-internet.de/)
- [ ] `reg-art-107` – EU-Beihilferecht (staatliche Beihilfen nur mit EU-Genehmigung) (https://ec.europa.eu)
- [ ] `reg-uvgo` – Vergaberecht Unterschwelle UVgO (3 Angebote, Dokumentation) (https://www.gesetze-im-internet.de/)
- [ ] `reg-tvgg` – Tariftreue öffentliche Aufträge (https://www.gesetze-im-internet.de/)
- [ ] `reg-vaws` – VAwS Anlagen mit wassergefährdenden Stoffen (Fachbetrieb WHG) (https://www.gesetze-im-internet.de/)
- [ ] `reg-abfklaerv` – Klärschlammverordnung (Grenzwerte, Analysen, Meldungen) (https://www.gesetze-im-internet.de/)
- [ ] `reg-altoelv` – Altölannahme (getrennte Erfassung, zugelassener Entsorger) (https://www.gesetze-im-internet.de/)
- [ ] `reg-astg` – Hinzurechnungsbesteuerung AStG (Passiveinkünfte Niedrigsteuerländer) (https://www.gesetze-im-internet.de/)
- [ ] `reg-montan-mitbestg` – Montan-Mitbestimmung (Kohle/Stahl: Arbeitsdirektor, neutrales Mitglied) (https://www.gesetze-im-internet.de/)
- [ ] `reg-ulak-tv` – Sozialkassen Maler/Lackierer ULAK (https://ulak.de)
- [ ] `reg-ulak-gre` – Sozialkassen Gebäudereiniger ULAK-GRE (https://www.gesetze-im-internet.de/)
- [ ] `reg-stiftg` – Stiftungsrecht (Behördliche Genehmigung, Kapitalerhalt, Jahresrechnung) (https://www.gesetze-im-internet.de/)
- [ ] `reg-dfb-spielervermittlero` – Spielervermittler Profisport (DFB-Lizenz, Vergütungsobergrenze 3%) (https://dfb.de)
- [ ] `reg-gluestv-2` – Lotterierecht (staatliche Konzession, Spieler-/Jugendschutz) (https://www.gesetze-im-internet.de/)
- [ ] `reg-art-9` – SCIP-Meldepflicht ECHA (SVHC-Stoffe in Erzeugnissen ab 0,1%) (https://echa.europa.eu)
- [ ] `reg-gluestv-3` – Glücksspiel Jugendschutz (Spielersperrdatei OASIS) (https://oasis-sperrsystem.de)
- [ ] `reg-dfb-spielervermittlero-2` – Spielervermittlung DFB (Transparenzpflichten ab 2024) (https://dfb.de)
- [ ] `reg-sag` – Sanierungsplan Banken (Recovery Plan, ab 30 Mrd. € Bilanzsumme) (https://www.gesetze-im-internet.de/)
- [ ] `reg-wohnimmokrrl` – Hypothekenkreditrecht ESIS-Formular (Beratungsprotokoll) (https://eur-lex.europa.eu)
- [ ] `reg-div` – Haftpflichtversicherung Berufsausübung (Pflichtversicherung bestimmter Berufe) (https://www.gesetze-im-internet.de/)
- [ ] `reg-emir` – Finanztransaktions-Meldepflicht (EMIR: OTC-Derivate an TR melden) (https://eur-lex.europa.eu)
- [ ] `reg-utp-rl` – Wettbewerb unlautere Handelspraktiken B2B (UTP-Richtlinie, Lebensmittellieferkette) (https://www.gesetze-im-internet.de/)
- [ ] `reg-sgb` – Sozialversicherung Entsendung Drittstaaten (https://bundesfinanzministerium.de)
- [ ] `reg-esrs` – ESRS-Standards Nachhaltigkeitsberichterstattung (https://efrag.eu)
- [ ] `reg-reach` – Nanotechnologie REACH-Meldung (Nanoform-Registrierung) (https://echa.europa.eu)

</details>

## Stufe 7 – Pflichten ohne erklärende Beschreibung

Bei diesen Einträgen ist `beschreibung` identisch mit `title`. Nutzer sehen also nur ein Schlagwort, nicht, was zu tun ist.
Pro Eintrag 1–3 Sätze ergänzen: Wer ist betroffen (Schwellen), was ist konkret zu tun, bis wann. Quelle: die verlinkte Vorschrift.

| Kategorie | Anzahl |
|---|---|
| Arbeitsrecht | 57 |
| Umwelt | 46 |
| Steuer | 41 |
| Gewerberecht | 27 |
| Finanzmarkt | 21 |
| Compliance | 21 |
| Sozialversicherung | 18 |
| Verbraucherschutz | 15 |
| Gesundheit | 10 |
| Datenschutz | 9 |
| Transport | 9 |
| Berufsrecht | 9 |
| IT-Sicherheit | 8 |
| Produktrecht | 8 |
| Lebensmittelrecht | 7 |
| Reporting | 5 |

<details><summary>Alle 311 Einträge</summary>

- [ ] `reg-bbig` – Berufsausbildungsgesetz (Mindestausbildungsvergütung)
- [ ] `reg-bgb` – Betriebsübergang Unterrichtungspflicht
- [ ] `reg-kschg-2` – Massenentlassungsanzeige bei BA
- [ ] `reg-arbzg` – Arbeitszeitgesetz (max. 8h/Tag, 11h Ruhezeit)
- [ ] `reg-arbzg-2` – Sonn- und Feiertagsschutz
- [ ] `reg-burlg` – Bundesurlaubsgesetz (min. 24 Werktage)
- [ ] `reg-efzg` – Entgeltfortzahlung im Krankheitsfall (6 Wochen)
- [ ] `reg-nachwg` – Nachweisgesetz (Arbeitsbedingungen schriftlich)
- [ ] `reg-agg` – Allgemeines Gleichbehandlungsgesetz
- [ ] `reg-tzbfg` – Teilzeit- und Befristungsgesetz (Teilzeitanspruch)
- [ ] `reg-tzbfg-2` – Brückenteilzeit (1–5 Jahre befristet)
- [ ] `reg-muschg` – Mutterschutzgesetz (Beschäftigungsverbote, Kündigungsschutz)
- [ ] `reg-beeg` – Elternzeit
- [ ] `reg-pflegezg` – Pflegezeit (bis 6 Monate)
- [ ] `reg-jarbschg` – Jugendarbeitsschutzgesetz
- [ ] `reg-aueg` – Arbeitnehmerüberlassungsgesetz (Erlaubnispflicht, max. 18 Monate, Equal Pay ab 9 Monate)
- [ ] `reg-aentg` – Arbeitnehmer-Entsendegesetz (Branchenmindestlöhne)
- [ ] `reg-betravg` – Betriebliche Altersversorgung (Unverfallbarkeit, PSV)
- [ ] `reg-sgb-ix` – Schwerbehindertenquote 5% (Ausgleichsabgabe 140–720 €/Monat)
- [ ] `reg-sgb-ix-2` – Schwerbehinderung Kündigungsschutz (Zustimmung Integrationsamt)
- [ ] `reg-hag` – Heimarbeitsgesetz
- [ ] `reg-arbnerfg` – Arbeitnehmererfindungsgesetz (Vergütungspflicht)
- [ ] `reg-zpo` – Lohnpfändung (Abführungspflicht)
- [ ] `reg-gewo` – Arbeitszeugnis (einfach/qualifiziert)
- [ ] `reg-nachwg-2` – Digitaler Arbeitsvertrag (BEG IV, seit 2025)
- [ ] `reg-beschv` – Saisonarbeit aus Drittstaaten (max. 8 Monate)
- [ ] `reg-zpo-2` – Lohnpfändungsschutz Nettolohn
- [ ] `reg-betrvg` – Betriebsrat (Wahlrecht ab 5 AN)
- [ ] `reg-betrvg-2` – Betriebsrat Freistellung (ab 200 MA gestaffelt)
- [ ] `reg-betrvg-3` – Sozialplan und Interessenausgleich
- [ ] `reg-ebrg` – Europäischer Betriebsrat
- [ ] `reg-sebg` – SE-Arbeitnehmerbeteiligung
- [ ] `reg-sgb-ix-4` – Schwerbehindertenvertretung
- [ ] `reg-arbschg` – Gefährdungsbeurteilung aller Arbeitsplätze (inkl. psychische Belastung)
- [ ] `reg-asig` – Betriebsärzte und SIFA bestellen
- [ ] `reg-sgb-vii` – Sicherheitsbeauftragter
- [ ] `reg-arbstaettv` – Arbeitsstättenverordnung (Beleuchtung, Lüftung, Temperatur, WCs)
- [ ] `reg-betrsichv` – Betriebssicherheitsverordnung (Arbeitsmittel, Druckbehälter, Aufzüge)
- [ ] `reg-biostoffv` – Biostoffverordnung (Viren, Bakterien, Pilze am Arbeitsplatz)
- [ ] `reg-laermvibrationsarbschv` – Lärm- und Vibrations-Arbeitsschutzverordnung
- [ ] `reg-psa-bv` – PSA-Benutzungsverordnung (kostenlose Bereitstellung)
- [ ] `reg-baustellv` – Baustellenverordnung (SiGeKo, Sicherheitsplan)
- [ ] `reg-dguv` – Ersthelfer-Pflicht (mind. 5% der MA)
- [ ] `reg-arbstaettv-2` – Bildschirmarbeitsplatz (Blendschutz, Sehtest, Ergonomie)
- [ ] `reg-arbmedvv` – Arbeitsmedizinische Pflichtuntersuchungen (Lärm, Gefahrstoffe, Nacht)
- [ ] `reg-strlschg` – Strahlenschutzgesetz (Genehmigung + Strahlenschutzbeauftragter)
- [ ] `reg-gefstoffv` – ATEX Explosionsschutz (Zoneneinteilung, Ex-Dokument)
- [ ] `reg-muschg-2` – Mutterschutz Gefährdungsbeurteilung
- [ ] `reg-sgb-iv` – SV-Meldepflicht und Beitragsabführung (GKV/RV/AV/PV)
- [ ] `reg-ksvg` – Künstlersozialkasse (5% Abgabe auf Honorare)
- [ ] `reg-sgb-iv-2` – Minijob Pauschalbeiträge 30%
- [ ] `reg-sgb-iv-3` – Midijob Übergangsbereich (603–2.000 €)
- [ ] `reg-sgb-vii-2` – BG-Anmeldung und Jahresnachweis Lohnsummen
- [ ] `reg-sgb-iii` – Insolvenzgeldumlage (0,06% Bruttoentgelt)
- [ ] `reg-betravg-2` – PSV-Pflichtmitgliedschaft (Direktzusagen, U-Kassen)
- [ ] `reg-deuev` – DEÜV-Meldeverfahren (Jahresmeldung bis 15.2.)
- [ ] `reg-sgb-iv-4` – Entsendung A1-Bescheinigung (vor Entsendung)
- [ ] `reg-brtv` – SOKA-BAU (Urlaub, Rentenbeihilfe, Bildung im Bau)
- [ ] `reg-sgb-iii-2` – Kurzarbeitergeld Anzeige bei BA
- [ ] `reg-sgb-iv-5` – Sozialversicherung Praktikanten (ab 3 Monate: SV-pflichtig)
- [ ] `reg-hgb` – Buchführungspflicht (Kaufleute, Bilanzierung)
- [ ] `reg-hgb-2` – Jahresabschluss Offenlegung im Unternehmensregister
- [ ] `reg-hgb-3` – Pflichtprüfung durch Wirtschaftsprüfer
- [ ] `reg-ustg` – E-Rechnungspflicht B2B (Empfang ab 2025, Versand gestaffelt bis 2028)
- [ ] `reg-ustg-2` – Umsatzsteuervoranmeldung (monatlich/quartalsweise, ELSTER)
- [ ] `reg-estg` – Lohnsteueranmeldung (ELSTER, AG haftet)
- [ ] `reg-ao` – Aufbewahrungspflichten (10 J. Buchungsbelege, 6 J. sonstige)
- [ ] `reg-gobd` – GoBD (Unveränderbarkeit digitaler Buchführung)
- [ ] `reg-ao-2` – Kassensicherungsverordnung TSE (ELSTER-Meldung, Belegpflicht)
- [ ] `reg-gewstg` – Gewerbesteuer (Erklärung, Vorauszahlungen)
- [ ] `reg-kstg` – Körperschaftsteuer 15% + Soli
- [ ] `reg-ao-3` – Verrechnungspreisdokumentation
- [ ] `reg-minstg` – Globale Mindeststeuer Pillar 2 (15%)
- [ ] `reg-hgb-4` – CbCR Ertragsteuer-Informationsbericht
- [ ] `reg-psttg` – DAC7 Plattformmeldepflicht
- [ ] `reg-uzk` – Zollanmeldung Einfuhr/Ausfuhr (EORI-Nummer)
- [ ] `reg-ustg-3` – Kleinunternehmerregelung USt (bis 25.000 € Vorjahresumsatz)
- [ ] `reg-ustg-4` – OSS One-Stop-Shop (ausländische USt zentral in DE)
- [ ] `reg-estg-2` – ESt-Vorauszahlungen (15.3./15.6./15.9./15.12.)
- [ ] `reg-eu-vo` – IFRS Konzernabschluss
- [ ] `reg-publg` – Publizitätsgesetz (Offenlegung große Nicht-KapGes)
- [ ] `reg-erbstg` – Erbschaftsteuer Unternehmen (Verschonung 85%/100%, Behaltensfrist 7 J.)
- [ ] `reg-eu-vo-2` – DSGVO Grundsätze (rechtmäßige Verarbeitung, Datenschutzerklärung)
- [ ] `reg-bdsg` – Datenschutzbeauftragter DSB
- [ ] `reg-art-28` – Auftragsverarbeitung AVV
- [ ] `reg-art-33-34` – Datenpannenmeldung (72 Stunden an LfDI)
- [ ] `reg-art-35` – Datenschutz-Folgenabschätzung DSFA
- [ ] `reg-ttdsg` – Cookie-Pflicht/Einwilligung
- [ ] `reg-bdsg-2` – Videoüberwachung (berechtigtes Interesse, Hinweispflicht)
- [ ] `reg-art-44-49` – Drittlandtransfer (SCCs, Angemessenheitsbeschluss)
- [ ] `reg-nis` – NIS-2 Cybersicherheit (18 kritische Sektoren, BSI-Meldung)
- [ ] `reg-eu-vo-3` – Cyber Resilience Act CRA (vernetzte Produkte, Updates 5 J.)
- [ ] `reg-eu-vo-4` – DORA (Finanzsektor ICT-Risiko, Vorfallsmeldung)
- [ ] `reg-kritis-dachg` – KRITIS-DachG (physische Sicherheit kritischer Anlagen)
- [ ] `reg-bsig` – IT-Grundschutz BSI / ISMS (KRITIS, alle 2 J. Nachweis)
- [ ] `reg-eu-vo-5` – EU AI Act (Hochrisiko-KI, Verbote, Konformitätsbewertung)
- [ ] `reg-urhg` – Datenbankschutz Urheberrecht
- [ ] `reg-urhg-2` – Software-Lizenzrecht (Nutzung nur im Lizenzrahmen)
- [ ] `reg-eu-vo-6` – EU Digital Services Act DSA (Meldestelle, Transparenz)
- [ ] `reg-eu-vo-7` – EU Digital Markets Act DMA (Gatekeeper-Pflichten)
- [ ] `reg-tmg` – Impressumspflicht (Name, Anschrift, Kontakt)
- [ ] `reg-netzdg` – Netzwerkdurchsetzungsgesetz NetzDG
- [ ] `reg-pangv` – Preisangabenverordnung PAngV (Gesamtpreis inkl. MwSt)
- [ ] `reg-bgb-2` – Widerrufsrecht Online-Handel (14 Tage)
- [ ] `reg-bgb-3` – AGB-Recht (Transparenz, keine unangemessene Benachteiligung)
- [ ] `reg-prodhaftg` – Produkthaftung (Haftung ohne Verschulden)
- [ ] `reg-eu-vo-8` – Produktsicherheitsverordnung GPSR (CE, Safety-Gate-Meldung)
- [ ] `reg-uwg` – Unlauterer Wettbewerb UWG (Werbung, Geschäftspraktiken)
- [ ] `reg-eu-rl` – Greenwashing-Verbot (Nachweispflicht für Umweltaussagen, ab Sep. 2026)
- [ ] `reg-uwg-2` – E-Mail/Telefon-Werbung (Einwilligungspflicht)
- [ ] `reg-vsbg` – Verbraucherstreitbeilegung (Hinweispflicht)
- [ ] `reg-eu-vo-9` – Kosmetikrecht (Sicherheitsbewertung, CPNP-Notifizierung)
- [ ] `reg-eu-rl-2` – CSRD Nachhaltigkeitsbericht (ESRS-Standards)
- [ ] `reg-eu-vo-10` – EU-Taxonomie Offenlegung (taxonomiekonforme Aktivitäten)
- [ ] `reg-eu-vo-11` – SFDR Nachhaltigkeitsoffenlegung
- [ ] `reg-eu-vo-12` – EUDR Entwaldungsfreie Lieferkette
- [ ] `reg-rl` – EU-Emissionshandel ETS (CO2-Zertifikate, Verifizierung)
- [ ] `reg-behg` – Nationales CO2-Preissystem BEHG (55 €/t 2025)
- [ ] `reg-eu-vo-13` – CBAM Kohlenstoffgrenzausgleich (Stahl, Zement, ab 2026)
- [ ] `reg-edl-g` – Energieaudit alle 4 Jahre
- [ ] `reg-krwg` – Kreislaufwirtschaftsgesetz (Abfallvermeidung, Nachweise gef. Abfall)
- [ ] `reg-elektrog` – ElektroG (EAR-Registrierung, Rücknahmepflicht WEEE)
- [ ] `reg-battg` – Batteriegesetz / EU-Batterie-VO (Rücknahme, Recycling, digit. Pass ab 2026)
- [ ] `reg-eu-vo-14` – REACH Chemikalienregistrierung (ab 1 t/Jahr bei ECHA, SCIP-Meldung)
- [ ] `reg-eu-vo-15` – CLP Chemikalienkennzeichnung (GHS-System)
- [ ] `reg-gefstoffv-2` – Gefahrstoffverordnung (Gefährdungsbeurteilung, Sicherheitsdatenblatt)
- [ ] `reg-eu-vo-16` – F-Gase-Verordnung (Dichtheitsprüfung, Zertifizierung)
- [ ] `reg-whg` – Wasserrecht Einleitungserlaubnis
- [ ] `reg-bimschg` – BImSchG Anlagengenehmigung
- [ ] `reg-geg` – GEG Gebäudeenergiegesetz (Neubaustandards, Heizungsaustausch, Energieausweis)
- [ ] `reg-bbodschg` – Bodenschutz / Altlastensanierung
- [ ] `reg-nachwv` – Abfallentsorgungsnachweis gef. Abfälle
- [ ] `reg-eu-vo-17` – Biozidrecht (Zulassung, Kennzeichnung)
- [ ] `reg-sprengg` – Sprengstoffrecht (Erlaubnis, Sachkunde)
- [ ] `reg-pflschg` – Pflanzenschutzmittelrecht (Zulassung BVL, Sachkundepflicht)
- [ ] `reg-bimschg-2` – Biokraftstoffquote / THG-Minderungsquote (8,25% Energiegehalt 2025)
- [ ] `reg-altfahrzeugv` – Altfahrzeugverordnung (Rücknahme, Recycling 95%)
- [ ] `reg-eeg` – EEG Einspeisevergütung (Registrierung MaStR, Direktvermarktung)
- [ ] `reg-kwkg` – KWKG Kraft-Wärme-Kopplung (Zuschlagszahlungen, BAFA)
- [ ] `reg-mastrv` – Marktstammdatenregister (Strom-/Gas-Anlagen ab 7 kW)
- [ ] `reg-msbg` – Smart Meter Pflicht (6.000–100.000 kWh und Anlagen ab 7 kW)
- [ ] `reg-envkv` – Energieverbrauchskennzeichnung A-G (Elektrogeräte)
- [ ] `reg-kav` – Konzessionsabgabe (Energieversorger an Gemeinden)
- [ ] `reg-enwg` – Netzentgelttransparenz (Genehmigungspflicht BNetzA)
- [ ] `reg-avbfernwaermev` – Fernwärme Preisregelung (Anschluss- und Versorgungspflicht)
- [ ] `reg-kwg` – BaFin Bankenlizenz (Eigenkapitalanforderungen CRR)
- [ ] `reg-wphg` – MiFID II Wertpapierrecht (Wohlverhaltensregeln, Best Execution)
- [ ] `reg-vag` – Versicherungsaufsicht Solvency II (SCR, Berichtspflichten)
- [ ] `reg-zag` – PSD2 Zahlungsdienste (SCA, Open Banking)
- [ ] `reg-eu-vo-18` – MiCA Kryptowerte (BaFin-Lizenz, Whitepaper, Reserven)
- [ ] `reg-eu-vo-19` – DORA digitale Resilienz Finanzsektor
- [ ] `reg-gwg-2` – Transparenzregister (wirtschaftlich Berechtigte)
- [ ] `reg-eu-vo-20` – Insiderrecht / Marktmissbrauch (MAR)
- [ ] `reg-mar` – Ad-hoc-Meldepflicht (Insiderinformationen unverzüglich)
- [ ] `reg-wphg-2` – Stimmrechtsmeldepflichten (3/5/10/…/75%)
- [ ] `reg-eu-vo-21` – Prospektpflicht bei Wertpapierangeboten ab 8 Mio. €
- [ ] `reg-kagb` – Alternative Investmentfonds AIFMD (BaFin-Lizenz, Risikomanagement)
- [ ] `reg-eu-vo-22` – Crowdfunding Regulierung (BaFin-Zulassung, max. 5 Mio. €/Projekt)
- [ ] `reg-bgb-4` – Bonitätsprüfungspflicht Verbraucherkredite
- [ ] `reg-zag-2` – Zahlungsdienste SCA (2 Faktoren bei Online-Zahlung)
- [ ] `reg-boershg` – Börsenzulassung (Prospekt, laufende Meldepflichten)
- [ ] `reg-eu-vo-23` – SFDR Nachhaltigkeitsoffenlegung Finanzprodukte
- [ ] `reg-stgb` – Antikorruption (Bestechung im Geschäftsverkehr strafbar)
- [ ] `reg-awg` – Sanktionslisten-Prüfpflicht (EU/UN/US vor Geschäftsbeziehung)
- [ ] `reg-dual-use-vo` – Exportkontrolle Dual-Use (BAFA-Genehmigung)
- [ ] `reg-krwaffkontrg` – Rüstungsexportkontrolle
- [ ] `reg-gwb` – Vergabe öffentlicher Aufträge (EU-Schwellenwerte)
- [ ] `reg-stgb-2` – Berufsgeheimnisschutz (Ärzte, Anwälte, Steuerberater)
- [ ] `reg-vob-b` – VOB/B öffentliche Bauverträge (Abnahme, Mängelhaftung, Kündigung)
- [ ] `reg-gewo-2` – Gewerbeanmeldung (Beginn, Änderung, Aufgabe)
- [ ] `reg-gewo-3` – Bewachungsgewerbe (Zuverlässigkeit, IHK-Sachkundeprüfung)
- [ ] `reg-gewo-4` – Immobilienmaklererlaubnis
- [ ] `reg-gewo-5` – Versicherungsvermittlung (IHK-Registrierung, Haftpflicht)
- [ ] `reg-gewo-6` – Finanzanlagenvermittlung (DIRANICO-Registrierung)
- [ ] `reg-hwo` – Meisterpflicht (41 Handwerke)
- [ ] `reg-hwo-2` – Handwerkskammer Pflichtmitgliedschaft
- [ ] `reg-ihkg` – IHK Pflichtmitgliedschaft
- [ ] `reg-gwb-2` – Kartellverbot (Preisabsprachen)
- [ ] `reg-gwb-3` – Fusionskontrolle (ab 25 Mio. € DE-Umsatz beim BKartA)
- [ ] `reg-inso` – Insolvenzantragspflicht (max. 3 Wochen)
- [ ] `reg-gmbhg` – GmbH-Gründung (min. 25.000 € Stammkapital, HR-Eintragung)
- [ ] `reg-gmbhg-2` – Haftung Geschäftsführer (persönlich bei Pflichtverletzung)
- [ ] `reg-aktg` – Vorstandshaftung AG (Business Judgement Rule)
- [ ] `reg-dcgk` – Corporate Governance DCGK (comply-or-explain)
- [ ] `reg-aktg-2` – Vergütungsbericht Vorstand (jährlich, HV-Abstimmung)
- [ ] `reg-markeng` – Markenschutz (Benutzungspflicht 5 J., DPMA-Anmeldung)
- [ ] `reg-patg` – Patentrecht (20 J. Schutz, DPMA-Anmeldung, Jahresgebühren)
- [ ] `reg-designg` – Designrecht (25 J. Schutz, DPMA-Eintragung)
- [ ] `reg-stberg` – Steuerberaterzulassung (Kammermitgliedschaft, Berufshaftpflicht)
- [ ] `reg-pflvg` – Pflichtversicherung KFZ (Haftpflicht, Mindestdeckungssummen)
- [ ] `reg-tkg` – Telekommunikation Anzeige bei BNetzA
- [ ] `reg-amg` – Arzneimittelgesetz (Zulassung, GMP, Pharmakovigilanz)
- [ ] `reg-eu-vo-24` – Medizinprodukte MDR (CE, Benannte Stelle ab Klasse IIa)
- [ ] `reg-ifsg` – Infektionsschutzgesetz Meldepflicht
- [ ] `reg-apog` – Apothekenrecht (Approbation, Rx-Arzneimittelpflicht)
- [ ] `reg-baeo` – Arzt-Approbation + GKV-Kassenzulassung
- [ ] `reg-sgb-v` – Krankenhaus Qualitätsbericht (jährlich, G-BA)
- [ ] `reg-sgb-xi` – Pflegeversicherung Versorgungsvertrag
- [ ] `reg-heimgesetze` – Heimrecht Pflegeeinrichtungen (Betriebserlaubnis, Personalschlüssel)
- [ ] `reg-rilibaek` – Labormedizin Qualitätssicherung (Ringversuche, RiliBäk)
- [ ] `reg-vo` – Fahrpersonalverordnung (Lenk-/Ruhezeiten, digitaler Fahrtenschreiber)
- [ ] `reg-bkrfqg` – Berufskraftfahrer Qualifikation (Grundqualifikation + Weiterbildung alle 5 J.)
- [ ] `reg-ggvseb` – Gefahrgutrecht ADR (Gefahrzettel, Gefahrgutbeauftragter)
- [ ] `reg-guekg` – Güterkraftverkehrserlaubnis EU-Lizenz
- [ ] `reg-pbefg` – Personenbeförderungsgesetz (Bus, Taxi, Mietwagen: Konzession)
- [ ] `reg-bfstrmg` – LKW-Maut (ab 3,5 t zGM, alle Bundesstraßen)
- [ ] `reg-luftvg` – Luftfahrtrecht (Betriebsgenehmigung LBA, Drohnen)
- [ ] `reg-binschg` – Binnenschifffahrtsrecht (Zulassung Schiff, Schifferführerschein)
- [ ] `reg-aeg` – Bahnrecht Eisenbahn (Sicherheitsbescheinigung EBA)
- [ ] `reg-vo-2` – HACCP-Konzept (Eigenkontrolle, Dokumentation, Schulung)
- [ ] `reg-eu-vo-25` – Lebensmittelkennzeichnung (Zutaten, Allergene, Nährwerte, MHD)
- [ ] `reg-lfgb` – LFGB (Inverkehrbringen Lebensmittel und Bedarfsgegenstände)
- [ ] `reg-eu-vo-26` – Bio-Zertifizierung (anerkannte Kontrollstelle, jährliche Kontrolle)
- [ ] `reg-vo-3` – Fleischhygiene (amtliche Tierärztin, Genusstauglichkeitskennzeichnung)
- [ ] `reg-eu-vo-27` – Novel Food Zulassung
- [ ] `reg-tabakerzg` – Tabakerzeugniskontrolle (Warnhinweise, Track-and-Trace)
- [ ] `reg-baugb` – Baugenehmigung (Landesbauordnungen, Bebauungsplan)
- [ ] `reg-weg` – WEG Hausverwaltung (IHK-Zertifizierungspflicht ab 2022)
- [ ] `reg-mabv` – MaBV Makler/Bauträger (gesonderte Buchführung, Mindestversicherung)
- [ ] `reg-schwarzarbg` – Schwarzarbeitsgesetz Schriftform (Bau, Gastro, Gebäudereinigung, Spedition)
- [ ] `reg-gefstoffv-3` – Asbest Drei-Zonen-Modell (Sachkundepflicht, seit 2025)
- [ ] `reg-aentg-2` – Werkvertrag Generalunternehmer-Haftung (Mindestlohn Subunternehmer)
- [ ] `reg-eu-vo-28` – Cross Compliance (EU-Förderung: Umwelt-, Tierschutz-, Lebensmittelauflagen)
- [ ] `reg-tierschg` – Tierschutzgesetz (artgerechte Haltung, Betäubungspflicht)
- [ ] `reg-tiergesg` – Tierseuchenrecht (Meldepflicht, Bestandsregister)
- [ ] `reg-bwaldg` – Forstrecht (Wiederaufforstungspflicht nach Einschlag)
- [ ] `reg-duengeg` – Düngemittelrecht (Zulassung, Schwermetallgrenzwerte)
- [ ] `reg-eu-vo-29` – Direktzahlungen Landwirte (jährlicher Antrag, Konditionalität)
- [ ] `reg-gastg` – Gaststättenerlaubnis (Zuverlässigkeit, HACCP, Nichtraucherschutz)
- [ ] `reg-ustg-5` – MwSt 7% auf Speisen in Restaurants (ab 2026 dauerhaft)
- [ ] `reg-aentg-3` – Branchenmindestlohn Bau (AEntG, Generalunternehmerhaftung)
- [ ] `reg-gewo-7` – Reisegewerbekarte (außerhalb fester Niederlassung)
- [ ] `reg-juschg` – Jugendschutz Alkohol/Tabak (Werbeverbot an Minderjährige)
- [ ] `reg-eu-vo-30` – Maschinenverordnung (CE, technische Dokumentation)
- [ ] `reg-1` – Niederspannungsrichtlinie LVD (50V–1000V, CE)
- [ ] `reg-emvg` – EMV-Richtlinie (elektromagnetische Emissionen, CE)
- [ ] `reg-fuag` – Funkanlagen-Richtlinie RED (WLAN, Bluetooth, Mobilfunk)
- [ ] `reg-14` – Druckgeräterichtlinie PED
- [ ] `reg-eu-rl-3` – Aufzugsrichtlinie (neue Aufzüge: CE, Konformitätsprüfung)
- [ ] `reg-spielzv` – Spielzeugrichtlinie (CE, Sicherheitsanforderungen, Alterseinstufung)
- [ ] `reg-eu-vo-31` – Ökodesign-Verordnung ESPR (Mindestanforderungen, gestaffelt ab 2026)
- [ ] `reg-brao` – Rechtsanwaltszulassung (Kammermitgliedschaft, Berufspflichten)
- [ ] `reg-bnoto` – Notarzulassung (staatliche Bestellung, Amtspflichten)
- [ ] `reg-wpo` – Wirtschaftsprüfer Bestellung (WPK, Unabhängigkeitspflichten)
- [ ] `reg-stberg-2` – Steuerberaterzulassung (Kammer, Berufshaftpflicht)
- [ ] `reg-archg` – Architekt (Kammermitgliedschaft, Studium + Praxis)
- [ ] `reg-apoapprobo` – Apotheker Approbation
- [ ] `reg-gewo-8` – Öffentlich bestellter Sachverständiger
- [ ] `reg-iso` – DAkkS-Akkreditierung (Prüf-/Kalibrierlabore, QMS)
- [ ] `reg-gluestv` – Glücksspielstaatsvertrag GlüStV (Lizenz je Produkt, Spielerschutz)
- [ ] `reg-mstv` – Rundfunklizenz / Medienrecht (Streaming-Zulassung, Programmvorschriften)
- [ ] `reg-lpg` – Presserecht Impressum Print (verantwortlicher Redakteur)
- [ ] `reg-bitv` – Barrierefreiheit öffentliche Stellen (WCAG 2.1, Erklärungspflicht)
- [ ] `reg-art-107` – EU-Beihilferecht (staatliche Beihilfen nur mit EU-Genehmigung)
- [ ] `reg-uvgo` – Vergaberecht Unterschwelle UVgO (3 Angebote, Dokumentation)
- [ ] `reg-tvgg` – Tariftreue öffentliche Aufträge
- [ ] `reg-vermanlg` – Prospekthaftung Vermögensanlagen (ab 20 Anleger oder 100.000 €)
- [ ] `reg-ksg` – Klimaschutzgesetz Sektorziele-Monitoring
- [ ] `reg-vaws` – VAwS Anlagen mit wassergefährdenden Stoffen (Fachbetrieb WHG)
- [ ] `reg-depv` – Deponieverordnung (Genehmigung, Grundwassermonitoring)
- [ ] `reg-ta` – TA Lärm / BImSchG §22 (Lärmgrenzwerte Gewerbebetriebe)
- [ ] `reg-abwv` – Abwasserverordnung (Branchenspezifische Einleitgrenzwerte)
- [ ] `reg-abfklaerv` – Klärschlammverordnung (Grenzwerte, Analysen, Meldungen)
- [ ] `reg-altoelv` – Altölannahme (getrennte Erfassung, zugelassener Entsorger)
- [ ] `reg-astg` – Hinzurechnungsbesteuerung AStG (Passiveinkünfte Niedrigsteuerländer)
- [ ] `reg-estg-3` – Quellensteuer Aufsichtsrat (30% auf beschränkt Steuerpflichtige)
- [ ] `reg-estg-4` – Fahrtenbuchpflicht Firmenwagen (1%-Regel oder Fahrtenbuch)
- [ ] `reg-estg-5` – Reisekostenrecht (Pauschalen: Verpflegung, Unterkunft, Fahrt)
- [ ] `reg-estg-6` – Bewirtungskosten (70% abzugsfähig, Bewirtungsbeleg mit Pflichtangaben)
- [ ] `reg-estg-7` – Homeoffice-Pauschale (6 €/Tag, max. 1.260 €/Jahr)
- [ ] `reg-fzulg` – FZulG Forschungsförderung (25–35% Steuererstattung auf FuE-Aufwendungen)
- [ ] `reg-montan-mitbestg` – Montan-Mitbestimmung (Kohle/Stahl: Arbeitsdirektor, neutrales Mitglied)
- [ ] `reg-ulak-tv` – Sozialkassen Maler/Lackierer ULAK
- [ ] `reg-ulak-gre` – Sozialkassen Gebäudereiniger ULAK-GRE
- [ ] `reg-sgb-v-2` – Beitragszuschuss Privatkrankenversicherung
- [ ] `reg-geng` – Genossenschaften (Satzung, Mindestreserve, Pflichtprüfung)
- [ ] `reg-stiftg` – Stiftungsrecht (Behördliche Genehmigung, Kapitalerhalt, Jahresrechnung)
- [ ] `reg-estg-8` – Mitarbeiterbeteiligung ESOP (steuerliche Behandlung)
- [ ] `reg-dfb-spielervermittlero` – Spielervermittler Profisport (DFB-Lizenz, Vergütungsobergrenze 3%)
- [ ] `reg-gluestv-2` – Lotterierecht (staatliche Konzession, Spieler-/Jugendschutz)
- [ ] `reg-grestg` – Grunderwerbsteuer (3,5–6,5% je Bundesland, Anzeigepflicht)
- [ ] `reg-energiestg` – Energiesteuer (Kraftstoffe, Heizöl; Vergütungsanträge)
- [ ] `reg-art-9` – SCIP-Meldepflicht ECHA (SVHC-Stoffe in Erzeugnissen ab 0,1%)
- [ ] `reg-chemverbotsv` – Chemikalienverbotsverordnung (Gifte, Beschränkungen)
- [ ] `reg-gluestv-3` – Glücksspiel Jugendschutz (Spielersperrdatei OASIS)
- [ ] `reg-dfb-spielervermittlero-2` – Spielervermittlung DFB (Transparenzpflichten ab 2024)
- [ ] `reg-sag` – Sanierungsplan Banken (Recovery Plan, ab 30 Mrd. € Bilanzsumme)
- [ ] `reg-wohnimmokrrl` – Hypothekenkreditrecht ESIS-Formular (Beratungsprotokoll)
- [ ] `reg-kfzstg` – Fahrtenbuch KFZ-Steuer (Nachweis Privatnutzung Firmenwagen)
- [ ] `reg-ustg-6` – Vorsteuerabzug Voraussetzungen (ordnungsgemäße Rechnung)
- [ ] `reg-ao-4` – Betriebsstätten-Meldepflicht Finanzamt
- [ ] `reg-postg` – Post-Recht Briefgeheimnis (TK-Anbieter: Lizenz, Datenschutz)
- [ ] `reg-tkg-2` – Frequenzzuteilung BNetzA (Nutzung von Frequenzen gebührenpflichtig)
- [ ] `reg-div` – Haftpflichtversicherung Berufsausübung (Pflichtversicherung bestimmter Berufe)
- [ ] `reg-tkg-3` – Datenspeicherung TKG (Verkehrsdaten 10 Wochen, Standortdaten 4 Wochen)
- [ ] `reg-emir` – Finanztransaktions-Meldepflicht (EMIR: OTC-Derivate an TR melden)
- [ ] `reg-ao-5` – Steuerliche Außenprüfung Duldungspflicht
- [ ] `reg-sgb-v-3` – Medizinische Hilfsmittel GKV (Hilfsmittelverzeichnis, Qualitätssicherung)
- [ ] `reg-eeg-2` – Erneuerbare Energien Herkunftsnachweise
- [ ] `reg-utp-rl` – Wettbewerb unlautere Handelspraktiken B2B (UTP-Richtlinie, Lebensmittellieferkette)
- [ ] `reg-sgb` – Sozialversicherung Entsendung Drittstaaten
- [ ] `reg-sgb-2` – Telearbeit Arbeitsstättenrecht international (Grenzgänger: Sozialrecht/Steuerrecht)
- [ ] `reg-sgb-iii-3` – Kurzarbeit Weiterbildungsförderung (WBG während KUG)
- [ ] `reg-sgb-iii-4` – Arbeitslosengeld I Beitragszeiten Nachweispflicht
- [ ] `reg-aktg-3` – Aktienrecht Hauptversammlung (Einberufung, Anfechtung, Präsenz/virtuell)
- [ ] `reg-gmbhg-3` – GmbH-Gesellschafterversammlung (Einberufung, Ladungsfrist, Mehrheiten)
- [ ] `reg-wphg-3` – Wertpapierhandel Aufzeichnungspflichten
- [ ] `reg-tvg` – Tarifvertragsgesetz (Bindung Mitglieder; Allgemeinverbindlicherklärung)
- [ ] `reg-estg-9` – Arbeitnehmer-Beteiligung Aktien (Steuerfreiheit bis 2.000 €, §19a EStG)
- [ ] `reg-esrs` – ESRS-Standards Nachhaltigkeitsberichterstattung
- [ ] `reg-reach` – Nanotechnologie REACH-Meldung (Nanoform-Registrierung)

</details>

## Arbeitsweise

1. Eintrag gegen die amtliche Quelle prüfen und ggf. anpassen.
2. `stand` auf das Prüfdatum setzen (z. B. `"2026-12-03"`); bei automatisch erfassten Einträgen zusätzlich `pruefstatus: "geprueft"`.
3. Erledigten `aenderungshinweis` entfernen.
4. `npm run check:data` ausführen, in kleinen thematischen Commits einchecken (z. B. eine Kategorie pro Commit).
