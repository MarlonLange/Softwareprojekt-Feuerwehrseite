= QA

== GitHub Flow

- Auf dem Main Branch werden Änderungen nicht direkt hochgeladen
- kurzlebiger Feature Branch wird erstellt
- Entwicklung und Testen geschehen auf diesen isoliert
- Eine Pull Request wird geöffnet
- Nach Auswertung dieser werden Änderungen in den main Branch eingefügt

#sym.arrow.curve Änderungen werden erst geprüft und dann  hochgeladen



#grid(
  columns: (1fr, 2fr),
  [
    == Unittest

    - Vitetest innerhalb CMS

    == Auslastungstest

    - Kapazität der Besucher
  ],
  [
    #image("../Bilder/k6-load-test-lightmode.png", width: 100%)
  ]
)
#pagebreak()