// Auswahlwerte des Onboardings – einzige Quelle für Profilwerte.
// src/data/*.json (gilt_fuer.rechtsformen / branchen / bundeslaender) muss exakt diese Schreibweisen
// verwenden, sonst passt ein Eintrag zu keinem Profil. `npm run check:data` prüft das.

export const RECHTSFORMEN = [
  'Einzelunternehmen', 'e.K. (eingetragener Kaufmann)', 'GbR',
  'OHG', 'KG', 'GmbH & Co. KG',
  'GmbH', 'UG (haftungsbeschränkt)', 'AG',
  'gGmbH (gemeinnützig)', 'e.V. (Verein)', 'eG (Genossenschaft)',
]

export const BRANCHEN = [
  'Handwerk', 'Baugewerbe',
  'Industrie & Fertigung',
  'Einzelhandel', 'Großhandel', 'E-Commerce',
  'IT-Dienstleistungen & Software', 'KI & Hochtechnologie',
  'Unternehmensberatung & Agentur', 'Kreativwirtschaft',
  'Gastronomie & Cafés', 'Hotellerie & Beherbergung',
  'Gesundheitswesen & Soziales',
  'Freie Berufe (Recht, Steuern, Architektur)',
  'Transport & Logistik', 'Immobilienwesen', 'Land- & Forstwirtschaft',
]

export const BUNDESLAENDER = [
  'Baden-Württemberg', 'Bayern', 'Berlin', 'Brandenburg', 'Bremen',
  'Hamburg', 'Hessen', 'Mecklenburg-Vorpommern', 'Niedersachsen',
  'Nordrhein-Westfalen', 'Rheinland-Pfalz', 'Saarland', 'Sachsen',
  'Sachsen-Anhalt', 'Schleswig-Holstein', 'Thüringen',
]

/**
 * Tätigkeitsmerkmale: Pflichten, die nicht an einer Branche, sondern an einer Tätigkeit hängen
 * (z. B. eigene Lkw, Gefahrgut, Lebensmittel, BaFin-Erlaubnis). Im Onboarding optional abgefragt.
 * Eine Pflicht mit `gilt_fuer.merkmale` gilt, wenn die Branche passt ODER das Profil eines der Merkmale hat
 * (siehe src/utils/filter.ts). Schlüssel nicht umbenennen – sie stehen in src/data/regulations.json.
 */
export interface Merkmal { key: string; label: string; gruppe: string }

export const MERKMALE: Merkmal[] = [
  { gruppe: 'Finanzen', key: 'finanzdienstleistungen', label: 'Bank-, Versicherungs-, Zahlungs-, Wertpapier-, Krypto-, Fonds- oder Kreditdienstleistungen (BaFin-Aufsicht)' },
  { gruppe: 'Finanzen', key: 'kapitalmarkt', label: 'Börsennotiert, Ausgabe von Wertpapieren oder Vermögensanlagen, oder Einsatz von OTC-Derivaten' },
  { gruppe: 'Gesundheit', key: 'arzneimittel_medizinprodukte', label: 'Herstellung, Import oder Vertrieb von Arzneimitteln, Medizinprodukten oder Hilfsmitteln' },
  { gruppe: 'Gesundheit', key: 'apotheke', label: 'Apotheke' },
  { gruppe: 'Gesundheit', key: 'arztpraxis_labor', label: 'Ärztliche Praxis oder medizinisches Labor' },
  { gruppe: 'Gesundheit', key: 'pflege_krankenhaus', label: 'Pflegedienst, Pflegeheim oder Krankenhaus' },
  { gruppe: 'Verkehr', key: 'nutzfahrzeuge', label: 'Eigene Lkw über 3,5 t oder Busse im gewerblichen Einsatz' },
  { gruppe: 'Verkehr', key: 'gefahrgut', label: 'Versand, Verpackung oder Beförderung von Gefahrgut' },
  { gruppe: 'Verkehr', key: 'personenbefoerderung', label: 'Taxi, Mietwagen oder Busverkehr' },
  { gruppe: 'Verkehr', key: 'luft_schiene_wasser', label: 'Luftfahrt oder gewerblicher Drohneneinsatz, Eisenbahn, Binnenschifffahrt' },
  { gruppe: 'Lebensmittel & Produkte', key: 'lebensmittel', label: 'Herstellung, Verarbeitung oder Verkauf von Lebensmitteln' },
  { gruppe: 'Lebensmittel & Produkte', key: 'bio', label: 'Bio-/Öko-Kennzeichnung von Produkten' },
  { gruppe: 'Lebensmittel & Produkte', key: 'fleisch', label: 'Schlachtung oder Fleischverarbeitung' },
  { gruppe: 'Lebensmittel & Produkte', key: 'tabak', label: 'Herstellung oder Import von Tabak- und Nikotinerzeugnissen' },
  { gruppe: 'Lebensmittel & Produkte', key: 'technische_produkte', label: 'Herstellung oder Import von Maschinen, Elektro-, Funk- oder Druckgeräten oder Aufzügen' },
  { gruppe: 'Lebensmittel & Produkte', key: 'spielzeug', label: 'Herstellung oder Import von Spielzeug' },
  { gruppe: 'Kammerberufe & Prüfwesen', key: 'rechtsberatung', label: 'Rechtsanwalts- oder Notarkanzlei' },
  { gruppe: 'Kammerberufe & Prüfwesen', key: 'steuer_wp', label: 'Steuerberatung oder Wirtschaftsprüfung' },
  { gruppe: 'Kammerberufe & Prüfwesen', key: 'architektur', label: 'Architektur- oder Ingenieurbüro (Kammerberuf)' },
  { gruppe: 'Kammerberufe & Prüfwesen', key: 'sachverstaendige_labore', label: 'Öffentlich bestellte Sachverständige, Prüf- oder Kalibrierlabore' },
]

export const MERKMAL_KEYS = MERKMALE.map(m => m.key)
