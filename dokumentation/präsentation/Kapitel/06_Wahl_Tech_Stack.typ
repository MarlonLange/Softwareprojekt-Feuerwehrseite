= Wahl Tech Stack

== Frontend

- TypeScript als Script-Sprache
  - bessere Typsicherheit als JavaScript
  - native Unterstützung in genutzten Bibliotheken

- Entscheidung für Vue JS
  - bestehende Erfahrungen
  - simpler Aufbau
  - Element Plus 


#pagebreak()


== Backend/CMS

Wahl des Content Management Systems (CMS):
- ursprünglich in Verbindung mit Java Spring Boot geplant
- Datei-basiertes CMS #sym.arrow.r keine fertigen Lösungen für Spring Boot
#sym.arrow.r.curve Spring Content Filesystem 

#sym.arrow.r.curve kein CMS, aber mögliche Basis für eigenes Datei-basiertes CMS

#sym.arrow.r.curve Verhältnismäßig hoher Aufwand
- Datenbank-basiertes CMS #sym.arrow.r CMS Spring Boot
#sym.arrow.r.curve nur 2 Maintainer auf GitHub, zuletzt vor 8 Monaten aktualisiert


#pagebreak()


Weitere Kandidaten:
- Strapi #sym.arrow.r CMS auf Basis von TypeScript
- Grav #sym.arrow.r Datei-basiertes PHP-CMS
#sym.arrow.r.curve Entscheidung für Strapi, da Frontend bereits auf TS basiert
- Server-seitige Verarbeitung kann auch über CMS stattfinden
- Java-Backend damit obsolet

#linebreak()

- Entscheidung für SQLite als Datenbank
  - simpler als vergleichbare Datenbanksysteme
  - ausreichend für den Anwendungszweck


#pagebreak()

== Semantic Versioning

#image("../Bilder/Versioning.png")

#pagebreak()
