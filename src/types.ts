// ── Profile ──────────────────────────────────────────────────────────────
export interface UnternehmensProfil {
  name: string
  rechtsform: string
  branche: string
  mitarbeiter: string   // '0' | '1–9' | '10–49' | '50–249' | '250+'
  bundesland: string
  umsatz: string
  gruendungsjahr: string
  foerderzweck: string[] // was sucht das Unternehmen?
  // Kontaktdaten (optional, für Dokumente)
  email?: string
  telefon?: string
  strasse?: string
  plz_ort?: string
  website?: string
  /** Optionale Tätigkeitsmerkmale (Schlüssel aus MERKMALE in src/config/profil-optionen.ts) */
  merkmale?: string[]
}

// ── Herkunft & Prüfstatus ────────────────────────────────────────────────
/**
 * redaktionell: von Hand recherchiert und erfasst (Bestandsdaten)
 * ungeprueft:   automatisch erfasst, noch nicht von einem Menschen gegen die Quelle geprüft
 * geprueft:     nach automatischer Erfassung von einem Menschen gegen die Quelle geprüft
 */
export type Pruefstatus = 'redaktionell' | 'ungeprueft' | 'geprueft'

export interface Herkunft {
  /** ISO-Datum, an dem der Eintrag zuletzt gegen die Quelle geprüft wurde */
  stand?: string
  /** Fehlt das Feld, gilt 'redaktionell' */
  pruefstatus?: Pruefstatus
  /** Automatischer Änderungshinweis (z. B. Rechtsgrundlage geändert) – Prüfung ausstehend */
  aenderungshinweis?: {
    /** link: verlinkte Seite nicht erreichbar · rechtsgrundlage: Vorschrift wurde geändert */
    typ?: 'link' | 'rechtsgrundlage'
    erkannt_am: string
    text: string
    quelle_url: string
  }
}

// ── Regulations ──────────────────────────────────────────────────────────
export type PflichtStatus = 'offen' | 'erledigt' | 'nicht_relevant'

export type DokumentTyp =
  | 'datenschutzerklaerung'
  | 'impressum'
  | 'arbeitszeitnachweis'
  | 'arbeitsschutz-unterweisung'

export interface GiltFuer {
  rechtsformen: string[]
  branchen?: string[]
  /**
   * Tätigkeitsmerkmale (MERKMAL_KEYS). Sind Branchen und/oder Merkmale gesetzt, gilt die Pflicht,
   * wenn die Branche passt ODER das Profil eines der Merkmale hat. Siehe filterRegulations().
   */
  merkmale?: string[]
  mitarbeiter_min?: number
  bundeslaender?: string[]
}

export interface Regulation extends Herkunft {
  id: string
  title: string
  category: string
  beschreibung: string
  rechtsgrundlage: string
  quelle_url: string
  gilt_fuer: GiltFuer
  hat_dokument_generator: boolean
  dokument_typ?: DokumentTyp
}

export interface RegulationMitStatus extends Regulation {
  status: PflichtStatus
}

// ── Fundings ─────────────────────────────────────────────────────────────
export interface BenoetigtsDokument {
  name: string
  auto: boolean
}

export interface FundingGiltFuer {
  rechtsformen: string[]
  mitarbeiter_max?: number
  umsatz_max?: string | null
  bundeslaender?: string[]
  gruendungsjahr?: string[]
}

export interface FundingRelevanzBoost {
  branchen?: string[]
  mitarbeiter?: string[]
  gruendungsjahr?: string[]
}

export interface Funding extends Herkunft {
  id: string
  title: string
  beschreibung: string
  typ: 'Zuschuss' | 'Kredit' | 'Steuervorteil' | 'Bürgschaft' | 'Beteiligung' | 'Beratungszuschuss'
  quelle: 'EU' | 'Bund' | 'Bundesland' | 'Gemeinde'
  foerderer: string
  max_betrag: number | null
  zins: string | null
  antrag_url: string
  bearbeitungszeit_wochen: [number, number]
  ausschlusskriterien: string[]
  benoetigte_dokumente: BenoetigtsDokument[]
  gilt_fuer: FundingGiltFuer
  relevanz_boost?: FundingRelevanzBoost
  /** Originalquelle der Information (falls abweichend von antrag_url) */
  quelle_url?: string
}

export interface FundingMitScore extends Funding {
  score: number
}
