= Produktübersicht

== Produktperspektive

Die Website ist als Internetpräsenz der FFW Belgershain, aufgrund der individuellen Anforderungen, unabhängig von anderen ähnlichen Software-Produkten zu betrachten. Die Website ist nicht Teil eines größeren Systems.


=== Systemschnittstellen

Die Website benötigt eine Schnittstelle zu einem Content-Management-System (CMS), das eine REST-API bereitstellt. Über diese Schnittstelle ruft die Website Daten ab, die im JSON-Format übertragen werden. Das CMS greift dabei auf eine zugrunde liegende Datenquelle, beispielsweise eine Datenbank oder strukturierte Textdateien, zu. Die Kommunikation erfolgt durch HTTP-Requests der Website an das CMS.

=== Benutzerschnittstellen

Da es sich bei der Software um eine webbasierte Anwendung handelt, muss die Website auf unterschiedlichen Endgeräten nutzbar sein. Der Zugriff erfolgt über gängige Webbrowser auf Smartphones, Tablets, Laptops sowie Desktop-PCs.
 Die Benutzeroberfläche ist daher responsiv umzusetzen, sodass Inhalte und Bedienelemente auf verschiedenen Bildschirmgrößen sowie im Hoch- und Querformat korrekt dargestellt werden.

#linebreak()

Dies gilt sowohl für die öffentliche Website als auch für das Administrationssystem (CMS).

#linebreak()

Die Bedienbarkeit des CMS ist so zu gestalten, dass:
- ein neuer Administrator innerhalb von maximal einer Stunde mit den grundlegenden Funktionen vertraut gemacht werden kann

- der Wehrleiter und der Jugendwart für die Erstellung und den Export der Dienstpläne in das CMS nicht mehr als eine Stunde zusätzlichen Zeitaufwand im Vergleich zu den bisherigen Prozessen benötigen,
- die Korrektur eines fehlerhaften Eintrags im CMS innerhalb von 15 Minuten möglich ist.

#linebreak()

Die Benutzeroberfläche soll intuitiv, klar strukturiert und ohne besondere technische Vorkenntnisse bedienbar sein.


=== Hardwareschnittstellen

Die Website muss auf unterschiedlichen Endgeräten nutzbar sein. Die Bedienung erfolgt über die jeweils gerätespezifischen Eingabemethoden, insbesondere Maus und Tastatur bei Desktop- und Laptop-Geräten sowie Touchscreen-Eingaben bei Smartphones und Tablets.

#linebreak()

Die Benutzeroberfläche ist so zu gestalten, dass sie sowohl im Hoch- als auch im Querformat auf mobilen Endgeräten vollständig funktional bleibt. Inhalte, Navigationselemente und Formulare müssen in beiden Darstellungsmodi korrekt angezeigt und bedienbar sein.

#linebreak()

Die Nutzung darf nicht durch gerätespezifische Einschränkungen behindert werden.


=== Softwareschnittstellen

Die Website benötigt einen HTTP Client, um Requests an die REST-API des CMS zu senden. Die Antworten in JSON sollten dann auf der Website mittels eines Frameworks oder Plain Javascript in einem jeweils geeigneten HTML-Element dargestellt werden. Mit CSS kann die korrekte Darstellung beim Besucher der Seite garantiert werden.

#image("../images/SequenzCMS.png")

=== Kommunikationsschnittellen

Die Kommunikation zwischen Client (Webbrowser) und Server erfolgt über das HTTP-Protokoll auf Basis von TCP/IP. TCP stellt dabei eine zuverlässige und fehlerfreie Übertragung der Datenpakete sicher.

#linebreak()

Der gesamte Datenverkehr zwischen Client und Server muss verschlüsselt erfolgen. Hierfür ist die Verwendung von HTTPS unter Einsatz eines gültigen TLS-Zertifikats (mindestens TLS 1.2 oder höher) erforderlich. Eine unverschlüsselte Übertragung von Daten ist nicht zulässig.

#linebreak()

Die verschlüsselte Kommunikation dient dem Schutz der übertragenen Inhalte vor unbefugtem Zugriff, Manipulation sowie Abhören durch Dritte.

#linebreak()

Zusätzlich müssen sicherheitsrelevante HTTP-Header (z. B. HSTS) unterstützt werden, um die Integrität und Sicherheit der Verbindung weiter zu erhöhen.

== Speicherlimitierung

Bei primären Speicher sind keine Limitierungen notwendig. Die Daten, die die Seite beinhaltet, beschränken sich auf Bilder und Texte für Artikel sowie Einträge für die Dienstpläne. Beim sekundären Speicher muss darauf geachtet werden, dass es nicht beim Client zu viel Arbeitsspeicher benötigt, da sonst die Seite auf mobilen Geräten stocken könnte.

== Betrieb

Die Website wird im regulären Dauerbetrieb ausgeführt und benötigt keine unterschiedlichen Betriebsmodi für den Normalbetrieb. Änderungen an Inhalten erfolgen über das angebundene Content-Management-System (CMS) und werden ohne Neustart oder Betriebsunterbrechung übernommen.

#linebreak()

Die Anwendung wird bei einem externen Hosting-Anbieter betrieben. Die Hosting-Umgebung muss die technischen Voraussetzungen für den stabilen Betrieb der Website erfüllen, einschließlich ausreichender Rechenleistung, Speicherressourcen sowie Unterstützung für HTTPS-Verbindungen.

#linebreak()

Eine regelmäßige Sicherung der zugrunde liegenden Datenbank ist erforderlich. Es muss gewährleistet sein, dass die Datenbank im Fehlerfall auf einen konsistenten und funktionsfähigen Zustand zurückgesetzt werden kann (Rollback-Verfahren).

#linebreak()

Die Wiederherstellung der Daten darf die grundlegende Funktionsfähigkeit der Website nicht dauerhaft beeinträchtigen.

== Standortspezifische Anpassungsanforderungen

Die Hosting Umgebung muss gewisse Kriterien erfüllen. Sie sollte mindestens 4 GB Arbeitsspeicher und 20 GB Massenspeicher haben. Eine HTTPS-Unterstützung von TLS 1.2 oder höher wäre sinnvoll. Es wird eine Domain benötigt, die auf den externen Server verweist. Der Server könnte eine CDN‑Integration wie beispielsweise Cloudflare besitzen. Ebenfalls sollte man auf das CMS zugreifen können. Dafür muss ein Admin Account initial durch den Betreiber hinterlegt werden.

== Produktfunktion

Um besser die Funktionen zu verstehen, ist es sinnvoll, diese anhand der Rolle eines Besuchers und der des Administrators zu betrachten.

#image( "../images/UserCase.jpeg")

=== Dienstpläne

Die Website stellt die aktuellen Dienstpläne der Jugendfeuerwehr sowie der aktiven Einsatzabteilung zur Verfügung.
Es müssen alle Dienstpläne ab dem Jahr 2026 archiviert und abrufbar sein.

Die Dienstpläne sind:
- als PDF-Datei herunterladbar
- zusätzlich direkt auf der Website in tabellarischer bzw. Grid-basierter Darstellung einsehbar.

Die Darstellung muss übersichtlich und benutzerfreundlich erfolgen.

=== Kalender

Die Website stellt einen Kalender zur Anzeige aktueller Termine der Feuerwehr bereit.

Der Kalender enthält:
- Dienste der aktiven Einsatzabteilung
- Dienste der Jugendfeuerwehr
- Veranstaltungen (z. B. Winterfeuer)
- Vereinstreffen des Fördervereins

#linebreak()

Es müssen folgende Ansichten bereitgestellt werden:
- Monatsübersicht
- Wochenübersicht

#linebreak()

Beim Anklicken eines Termins wird eine Detailansicht geöffnet, welche sämtliche gespeicherten Informationen des Termins enthält.

Der Kalender muss eine Filterfunktion bereitstellen.
 
 Dabei gelten folgende Anforderungen:
- Initial werden ausschließlich Veranstaltungen angezeigt.
- Dienste und Vereinstreffen können über Checkboxen ein- oder ausgeblendet werden.


Zusätzlich muss der Kalender als .ics-Datei exportierbar sein.

=== Satzung und Mitgliedsantrag

Die Website stellt die Vereinssatzung und Mitgliedsantrag des Fördervereins bereit.


Die Satzung muss:
- als PDF-Datei herunterladbar sein
- innerhalb der Website in einer scrollbaren Ansicht dargestellt werden können.
Der Mitgliedsbeitrag muss:
- als PDF-Datei herunterladbar sein
- Eingabefelder innerhalb der PDF

=== Homepage

Die Startseite dient der Präsentation der Freiwilligen Feuerwehr Belgershain.
Sie enthält:
- eine Vorstellung der Feuerwehr
- eine Beschreibung der verschiedenen Bereiche (aktive Einsatzabteilung, Jugendfeuerwehr, Förderverein)
- eine Auflistung der Sponsoren des Fördervereins
Die Inhalte sollen informativ und übersichtlich strukturiert dargestellt werden und über das CMS angepasst werden können.

=== Artikel und Informationsseiten

Auf der Website sollen mehrere Artikel angelegt werden können zu jeweils unterschiedlichen Themen, beispielsweise Projekte des Fördervereins. Es soll aber auch Seiten geben, die unter anderem Kontaktdaten enthalten. 
Diese sollen enthalten:
- Text, der auch gegliedert werden kann
- Bilddateien 
Dabei sollen diese nicht statisch auf der Website angelegt sein, sondern mittels dem CMS angepasst werden können.

== Benutzermerkmale

Die primäre Zielgruppe der Website sind die Einwohnerinnen und Einwohner der Gemeinde Belgershain. Diese stellen die Hauptinteressenten für Veranstaltungen der Feuerwehr dar und kommen zudem am ehesten als Vereinsmitglieder oder als aktive Mitglieder der Freiwilligen Feuerwehr Belgershain in Betracht.

#linebreak()

Die Website richtet sich nicht an eine spezifische Altersgruppe oder an Nutzer mit besonderen schulischen oder technischen Vorkenntnissen. Sie ist daher so zu gestalten, dass sie für eine breite Öffentlichkeit verständlich und leicht bedienbar ist.

#linebreak()

Die Inhalte und die Benutzeroberfläche müssen allgemein zugänglich, klar strukturiert und intuitiv nutzbar sein.

== Annahmen und Abhängigkeiten

Die Umsetzung und Pflege der Dienstpläne ist abhängig von der Mitwirkung des Wehrleiters sowie des Jugendwartes, da diese für die inhaltliche Erstellung der Dienstpläne verantwortlich sind. Es wird angenommen, dass die erforderlichen Informationen rechtzeitig und vollständig zur Verfügung gestellt werden.


Der Umfang und die Aktualität der Inhalte der Website hängen maßgeblich vom Engagement des Fördervereins bzw. des zuständigen Administrators ab. Die regelmäßige Pflege und Aktualisierung der Inhalte setzt eine kontinuierliche Bereitstellung relevanter Informationen voraus.

Darüber hinaus existiert bereits ein Online-Auftritt der Feuerwehr in sozialen Netzwerken. Es wird angenommen, dass Inhalte nicht redundant gepflegt werden sollen. Die Website sollte daher so gestaltet sein, dass sie den bestehenden Kommunikationskanal sinnvoll ergänzt und keine doppelte Erfassung identischer Inhalte erforderlich ist.


#pagebreak()
