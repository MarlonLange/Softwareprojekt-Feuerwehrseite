#import "../Preamble.typ"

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

#sym.arrow.r.curve kein CMS, aber mögliche Basis für eigenes Datei-basiertes CMS @spring-content-filesystem

#sym.arrow.r.curve verhältnismäßig hoher Aufwand
- Datenbank-basiertes CMS #sym.arrow.r CMS Spring Boot
#sym.arrow.r.curve nur 2 Maintainer auf GitHub, zuletzt vor 8 Monaten aktualisiert @spring-boot-cms


#pagebreak()


Weitere Kandidaten:
- Strapi #sym.arrow.r CMS auf Basis von TypeScript @strapi
- Grav #sym.arrow.r Datei-basiertes PHP-CMS @grav
#sym.arrow.r.curve Entscheidung für Strapi, da Frontend bereits auf TS basiert
- Server-seitige Verarbeitung kann auch über CMS stattfinden
- Java-Backend damit obsolet

#linebreak()

- Entscheidung für SQLite als Datenbank
  - simpler als vergleichbare Datenbanksysteme
  - ausreichend für den Anwendungszweck @sqlite

#pagebreak()

== Versionierungsstrategie

- Versionierung aktuell manuell nach Semantic Versioning @semantic-versioning
- Versionierung könnte künftig über Conventional Commits @conventional-commits und die CI-Pipeline teilautomatisiert werden

#figure(
  image("../Bilder/Versioning.png", width: 60%),
  caption: [
    What is Semantic Versioning? @bild-versionierung
  ],
)

#pagebreak()
