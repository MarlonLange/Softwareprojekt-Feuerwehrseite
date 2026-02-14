= Spezifische Anforderungen

== Funktionale Anforderungen

=== Dienstpläne erstellen

==== Eingabewerte

#table(
  columns: 3,
  table.header([Bezeichnung], [optional],[Beschreibung] ),
[Datum],[nein],[Tag, wo der Termin stattfindet mit Angabe von Tag, Monat und Jahr ],
[Start],
[ja],
[Angabe der Uhrzeit zu Beginn des Termins],
[Ende],
[ja],
[Angabe der Uhrzeit am Ende des Termins],
[Titel],
[nein],
[Benennt den Termin],
[Verantwortlich],
[nein],
[Gibt beispielsweise bei Diensten oder Weiterbildungen den Ausbilder an],
[Typ],
[nein],
[Soll die Art des Termins angeben:
- Dienst
- wichtiger Dienst
- Arbeitseinsatz
- Weiterbildung
- interne Veranstaltung
- externe Veranstaltung]
)

==== Ablauf
+ Der Administrator erfasst die erforderlichen Daten im CMS.
+ Die Eingaben werden automatisiert auf Vollständigkeit und Validität geprüft.
+ Die geprüften fehlerfreien Angaben werden ins CMS gespeichert.
+ Der Termin wird auch im Kalender abgespeichert.
+ Der Administrator lädt den Dienstplan als PDF hoch.

==== Fehlerkennung und Vermeidung
Bei der Eingabe werden auf folgende Kriterien geprüft:
- Alle als Pflichtfelder definierten Angaben dürfen nicht leer sein.
- Der Startzeitpunkt eines Termins darf nicht nach dem Endzeitpunkt liegen.
Datums- und Zeitangaben müssen in einem gültigen Format vorliegen.
- Ist der Termin vom Typ „Dienst“, müssen die angegebenen Start- und Endzeiten mit den im offiziellen Dienstplan festgelegten Zeiten übereinstimmen.

Vor der endgültigen Speicherung als Kalendereintrag erfolgt eine Prüfung auf Dopplungen oder zeitliche Überschneidungen mit bestehenden Terminen.
Wird eine solche Überschneidung erkannt, gibt das System eine entsprechende Fehlermeldung aus. In diesem Fall muss der Administrator einen der betroffenen Einträge anpassen oder entfernen, bevor eine Speicherung möglich ist.

==== Ausgabe

- Die Termine werden im Kalender angezeigt.
- Die Termine werden auf der Seite Dienstplan dargestellt innerhalb einer Tabelle oder Grid.
- Die Auswahl des Termin-Typs beeinflusst die farbliche Kennzeichnung der Termine innerhalb der Tabelle oder des Grids.

=== Kalendereintrag hinzufügen

==== Eingabewerte

#table(
  columns: 3,
  table.header([Bezeichnung], [optional],[Beschreibung] ),
[Datum],[nein],[Tag, wo der Termin stattfindet mit Angabe von Tag, Monat und Jahr ],
[Start],
[ja],
[Angabe der Uhrzeit zu Beginn des Termins],
[Ende],
[ja],
[Angabe der Uhrzeit am Ende des Termins],
[Titel],
[nein],
[Benennt den Termin],

[Art],
[nein],
[Gibt an um was es sich für eine Art von Termin handelt:
- Veranstaltung
- Termin der aktiven Einsatzabteilung
- Termin von der Jugendfeuerwehr
- Termin vom Verein ]
)

==== Ablauf

+ Der Administrator erfasst die erforderlichen Daten im CMS.
+ Die Eingaben werden automatisiert auf Vollständigkeit und Validität geprüft.
+ Die geprüften fehlerfreien Angaben werden ins CMS gespeichert.

==== Fehlerkennung und Vermeidung
ei der Eingabe werden auf folgende Kriterien geprüft:
- Alle als Pflichtfelder definierten Angaben dürfen nicht leer sein.

==== Ausgabe
- Die Auswahl des Termin-Typs beeinflusst die farbliche Kennzeichnung der Einträge.
- Die Dauer der Termine werden im Kalender grafisch entsprechend des Zeitraums visualisiert.

=== Mitgliedsantrag stellen

==== Eingabewerte

#table(
  columns: 3,
  table.header([Bezeichnung], [optional],[Beschreibung] ),
[Name],
[nein],
[Nachname des Antragstellers],
[Vorname],
[nein],
[Vorname des Antragstellers],
[Firma],
[ja],
[Firma des Antragstellers],
[Straße und Hausnummer],
[nein],
[Straße und Hausnummer des Antragstellers],
[PLZ und Ort],
[nein],
[PLZ und Ort des Antragstellers],
[Geburtsdatum],
[nein],
[Geburtsdatum des Antragstellers],
[Telefonnummer],
[nein],
[Telefonnummer des Antragstellers],
[E-Mail],
[nein],
[E-Mail des Antragstellers],
[IBAN],
[ja],
[IBAN des Antragstellers],
[Art],
[nein],
[Art der Mitgliedschaft bzw. bestehendes Verhältnis zur Feuerwehr:
- Mitglied Jugendfeuerwehr
- Mitglied aktive Einsatzabteilung
- Vereinsmitglied ohne Bezug zur Feuerwehr
- förderndes Mitglied]


)

==== Ablauf
+ Der Antragssteller liest die Satzung
+ Der Antragssteller öffnet die PDF für den Mitgliedsantrag
+ Er füllt sie mithilfe der Eingabefelder in der PDF aus, oder füllt sie komplett schriftlich aus
+ Er sendet die ausgefüllte PDF an die E-Mail des Fördervereins
==== Fehlerkennung und Vermeidung
Die IBAN muss ausgefüllt sein, außer es handelt sich um eine Person die in der Jugendfeuerwehr Belgershain Mitglied ist.
==== Ausgabe
Das ausgefüllte Dokument vom Antragssteller liegt im Postfach der Fördervereins E-Mail
=== Artikel und Informationsseiten anlegen

==== Eingabewerte

#table(
  columns: 3,
  table.header([Bezeichnung], [optional],[Beschreibung] ),
  [Titel],[nein],[Titel vom Artikel/Informationsseite],
  [Inhalt],[nein],[Inhalt vom Artikel/Informationsseite],
  [Bilder],[ja],[Bilder vom Artikel/Informationsseite],
  [Alttexte Bilder],
  [ja],
  [Alternativ Texte für die Bilder]
  )

==== Ablauf
+ Administrator tätigt die Eingaben im CMS und hinterlegt eventuell Bilder

+ Die Daten werden im CMS hinterlegt
==== Fehlerkennung und Vermeidung

- Der Inhalt sowie der Titel dürfen nicht leer sein
- wenn Bilder vorhanden sind müssen diese auch einen alternativen Text bieten

==== Ausgabe

- Titel wird auf der Seite als Heading angezeigt
- Der Text ist auf der Seite formatiert
- Bilder die abgelegt wurden sind zu sehen
- falls die Bilder nicht laden konnten, wird der Alternativtext angezeigt
== Leistungsanforderungen
Die Website sollen folgende Aktionen in einer festgelegten Zeit tätigen:
- Der Kalender lädt innerhalb von fünf Sekunden komplett
- Wechsel zwischen Monat oder Woche dauert weniger als eine Sekunde
- Laden von Artikeln, Informationsseiten, Impressum und der Homepage soll weniger als 3 Sekunden dauern

Um diese Geschwindigkeiten zu überprüfen kann man Tools wie Lighthouse nutzen oder die vom Browser mitgelieferten Entwicklerwerkzeuge

#linebreak()

Die Website sollen auch 100 Nutzer gleichzeitig verwenden können. Dafür würden sich Lasttests eignen.

== Datenbank Anforderungen

Es sollte eine relationale Datenbank für die Daten genutzt werden. In dieser werden die Daten vom Kalender und den Dienstplänen gespeichert. 

Die Daten vom Kalender werden besonders häufig abgerufen. Wenn der Kalender abonnierbar wäre, hätte man mehrere Anfragen an einem Tag.

Die Daten im Kalender und im Dienstplan lassen sich als folgende Entitäten abbilden ...

#image("../images/ER.png")

Um die Integrität der Daten zu schützen, müssen bei der Eingabe von Daten Validierungen geschehen, damit bestimmte Werte nicht Null sind oder es Dopplungen von Daten kommt.

Eine Sicherung der Daten ist notwendig. Backups müssen in regelmäßigen Abständen, am besten täglich erstellt werden.

== Entwurf Beschränkungen

Die Website unterliegt den geltenden gesetzlichen Vorgaben, insbesondere der Impressumspflicht sowie den datenschutzrechtlichen Bestimmungen.
Auf jeder Unterseite muss eine deutlich erkennbare und dauerhaft erreichbare Verlinkung zum Impressum sowie zur Datenschutzerklärung vorhanden sein.

#linebreak()

Darüber hinaus sind Anforderungen an die Barrierefreiheit zu berücksichtigen. Auch wenn für die vorliegende Website derzeit keine gesetzliche Verpflichtung zur vollständigen Umsetzung barrierefreier Standards besteht, sollte die Gestaltung der Anwendung die Prinzipien der Barrierefreiheit berücksichtigen. Ziel ist eine möglichst uneingeschränkte Zugänglichkeit für alle Nutzergruppen.
Die Umsetzung soll sich dabei an anerkannten Richtlinien zur Barrierefreiheit orientieren (z. B. hinsichtlich Kontrast, Bedienbarkeit per Tastatur und responsiver Darstellung).

== Software Attribute

=== Zuverlässigkeit

- Die Website ist in 99% der Fälle pro Jahr verfügbar
- Nach einem Serverausfall kann die Seite innerhalb von 60 Sekunden neustarten  

=== Wartbarkeit

- Anpassungen am Inhalt sollen möglichst einfach über das CMS gehen
- Der Code ist dokumentiert
- Der Code ist testbar und die Tests automatisiert
- klare Trennung von HTML, CSS und JavaScript

=== Benutzbarkeit
- Alle Inhalte sind innerhalb von drei Klicks erreichbar
- Nutzer sollen ohne Hilfe durch die Website navigieren können 
- Die Website muss den WCAG 2.1 AA Standard erfüllen
=== Portabilität

- Die Website soll auf allen Chromium basierten Browsern funktionieren sowie auf Firefox
- Die Website soll für unterschiedliche Bildschirmgrößen nutzbar sein
- Die Website kann auf unterschiedlichen Serverumgebungen betrieben werden