= QA

== Unittest

- Vitest als Testinfrastruktur im Backend/CMS
- Komponententests als Absicherung gegen Regressionen
- Überprüfung der Testabdeckung in CI-Pipeline, um Qualität neuer Funktionen zu sichern
- Ziel perspektivisch die Testabdeckung auf Frontend-Code auszuweiten

#grid(
  columns: (1fr, 1.65fr),
  [
    == Auslastungstest

    - Nutzung von Grafana k6
    - Möglichkeit zur Überprüfung der im SRS enthaltenen\ Leistungsanforderungen
    - Bsp.: 1000 Virtuelle Nutzer greifen gleichzeitig auf die Startseite zu
  ],
  [
    #image("../Bilder/k6-load-test-lightmode.png", width: 100%)
  ]
)
#pagebreak()