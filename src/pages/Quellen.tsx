import InfoSeite from '../components/InfoSeite'
import { datenMeta, formatDatum } from '../data/loader'

export default function Quellen() {
  return (
    <InfoSeite titel="Quellen, Datenstand und Methodik">
      <p>
        ComplianceKit bündelt öffentlich zugängliche Informationen zu gesetzlichen Pflichten und Förderprogrammen
        und ordnet sie anhand Ihres Unternehmensprofils. Die Darstellung ist vereinfacht und nicht abschließend.
        Sie ersetzt keine Beratung. Verbindlich sind allein die amtlichen Texte und die Auskünfte der zuständigen Stellen.
      </p>

      <h2>Datenstand</h2>
      <ul className="list-disc pl-5 space-y-1">
        <li>Pflichten: redaktioneller Stand {formatDatum(datenMeta.regulations.redaktionsstand)}. {datenMeta.regulations.beschreibung}</li>
        <li>Förderprogramme: redaktioneller Stand {formatDatum(datenMeta.fundings.redaktionsstand)}. {datenMeta.fundings.beschreibung}</li>
        <li>
          Letzte automatische Prüfung auf Änderungen:{' '}
          {datenMeta.letzte_automatische_pruefung ? formatDatum(datenMeta.letzte_automatische_pruefung) : 'noch nicht durchgeführt'}
        </li>
      </ul>

      <h2>Quellen</h2>
      <ul className="list-disc pl-5 space-y-1">
        <li>Bundesrecht: <a href="https://www.gesetze-im-internet.de/" target="_blank" rel="noopener noreferrer">Gesetze im Internet</a> (Bundesministerium der Justiz / Bundesamt für Justiz)</li>
        <li>EU-Recht: <a href="https://eur-lex.europa.eu/" target="_blank" rel="noopener noreferrer">EUR-Lex</a></li>
        <li>Förderprogramme: Websites der Förderinstitute (z. B. KfW, BAFA, Landesförderbanken) und die <a href="https://www.foerderdatenbank.de/" target="_blank" rel="noopener noreferrer">Förderdatenbank des Bundes</a></li>
        <li>Fachinformationen von Behörden wie BAuA, BSI, BfDI und Bundesministerium der Finanzen</li>
      </ul>
      <p>Jeder Eintrag verlinkt auf seine Quelle. Bitte prüfen Sie dort die aktuelle Fassung.</p>

      <h2>So werden die Daten aktualisiert</h2>
      <ol className="list-decimal pl-5 space-y-1">
        <li>
          In regelmäßigen Abständen wird für jedes verlinkte Bundesgesetz die amtliche Fassung bei „Gesetze im Internet“
          abgerufen und mit dem zuletzt bekannten Stand verglichen (letzter Lauf: siehe „Datenstand“). Hat sich eine Vorschrift geändert, erhält jede betroffene Pflicht einen
          sichtbaren Hinweis, bis sie redaktionell überarbeitet ist.
        </li>
        <li>Ebenso wird geprüft, ob alle verlinkten Quellen und Programmseiten noch erreichbar sind. Nicht erreichbare Seiten werden am Eintrag gekennzeichnet.</li>
        <li>Diese Prozesse ändern keine Inhalte. Sie erzeugen einen Änderungsvorschlag, den ein Mensch prüft, bevor er veröffentlicht wird.</li>
        <li>Automatisch erfasste und noch nicht geprüfte Einträge sind gelb gekennzeichnet.</li>
      </ol>

      <h2>Grenzen</h2>
      <ul className="list-disc pl-5 space-y-1">
        <li>Landesrecht, kommunale Satzungen und branchenspezifische Sonderregeln sind nur teilweise erfasst.</li>
        <li>Änderungen an EU-Recht und an Förderkonditionen (Beträge, Zinsen, Fristen) werden nicht automatisch inhaltlich überwacht.</li>
        <li>Förderkonditionen (Beträge, Zinsen, Fristen) ändern sich häufig; Programme können ausgesetzt oder ausgeschöpft sein.</li>
        <li>Die Zuordnung zu Ihrem Profil beruht auf vereinfachten Regeln (z. B. Mitarbeiterzahl, Rechtsform) und kann Pflichten übersehen oder unpassende anzeigen.</li>
      </ul>
    </InfoSeite>
  )
}
