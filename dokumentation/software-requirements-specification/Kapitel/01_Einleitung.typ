= Einleitung

== Zweck

Diese Software Requirements Specification soll die Anforderungen für die Webseite der FFW Belgershain beschreiben. Mit dem Dokument sollen mögliche Probleme und Einschränkungen für das Projekt geklärt werden, um auf die Entwicklung der Lösung zu achten.

#linebreak()

Die SRS ist hauptsächlich an die Entwickler der Website gerichtet und soll den Entwicklungsprozess fördern. Des Weiteren richtet es sich an den Auftraggeber,  die Feuerwehr Belgershain und die Duale Hochschule Sachsen.

== Geltungsbereich

Die Website ist als “FFW Belgershain” im Internet auffindbar. Intern wird sie als “Website Feuerwehr Belgershain” bezeichnet. 

#linebreak()

Die Website soll über die aktive Einsatzabteilung, Jugendfeuerwehr, Förderverein sowie Events informieren.

#linebreak()

Durch die Bereitstellung relevanter Informationen auf der Website können zusätzliche Besucher für Veranstaltungen wie das Winterfeuer oder das Feuerwehrjubiläum gewonnen werden. Darüber hinaus trägt die Website dazu bei, potenzielle neue Mitglieder für die Feuerwehr anzusprechen.

#pagebreak()

== Definitionen, Abkürzungen und Akronyme

#table(
  columns: 2,
  [API],      [Application Programming Interface],
  [CDN],      [Content Delivery Network],
  [CMS],      [Content Management System],
  [CSS],      [Cascading Style Sheets],
  [FFW],      [Freiwillige Feuerwehr],
  [HSTS],     [HTTP Strict Transport Security],
  [HTTP(S)],  [Hypertext Transfer Protocol (Secure)],
  [JSON],     [JavaScript Object Notation],
  [REST],     [Representational State Transfer],
  [SRS],      [Software Requirements Specification],
  [TCP],      [Transfer Control Protocol],
  [TLS],      [Transport Layer Security],
  [WCAG],     [Web Content Accessibility Guidelines],
)

== Referenzen

- IEEE Std 830-1998, IEEE Recommended Practice for Software Requirements Specifications.
- W3C Recommendation, Web Content Accessibility Guidelines (WCAG) 2.2
- Digitale-Dienste-Gesetz (DDG) § 5 Allgemeine Informationspflichten
- Art. 13 DSGVO Informationspflicht bei Erhebung von personenbezogenen Daten bei der betroffenen Person

#pagebreak()

== Überblick
Es werden Schnittstellen, Einschränkungen, Zielgruppen und Abhängigkeiten der Website geklärt. Die wichtigsten Funktionen werden dann nochmal genauer beschrieben. Dabei sollen die Eingaben, Verarbeitung und die letztlichen Ausgaben erklärt werden. Dabei muss auch geklärt werden, welche Anforderungen es zur Performance gibt und auch zu den Attributen  der Software wie zum Beispiel Sicherheit und Wartbarkeit.

#linebreak()

Im zweiten Abschnitt geht es darum, welche Schnittstellen die Website nutzt und welche Abhängigkeiten es besitzt. Hier werden auch die Bedingungen genannt, die für das Betreiben der Website wichtig sind. Im dritten Abschnitt werden dann die Anforderungen und Funktionen gestellt, um daraus die Umsetzung zu planen.

#pagebreak()