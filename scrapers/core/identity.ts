// Ehrliche Identifikation des Crawlers. Keine Tarnung als Browser.
// Optionale Kontakt-URL (z. B. eine Projektseite) über SCRAPER_CONTACT_URL setzen,
// niemals private Daten (Name, private E-Mail) hier einsetzen.
export const BOT_NAME = 'ComplianceKitBot'
const contact = process.env.SCRAPER_CONTACT_URL
export const USER_AGENT = `${BOT_NAME}/1.0${contact ? ` (+${contact})` : ''}`
