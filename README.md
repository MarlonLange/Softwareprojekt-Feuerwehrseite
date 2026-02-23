# Feuerwehrseite Belgershain

## Ausführung

### Front-end

Abhängigkeiten installieren:
```bash
npm install
```

Entwicklungs-Server starten:
```bash
npm run dev
```

### Strapi CMS

`.env.example`-Datei im CMS-Ordner duplizieren als `.env` im selben Verzeichnis.

`.env`-Datei im Frontend-Ordner duplizieren als `.env.local` im selben Verzeichnis.

`.env.local` (**wichtig**: nicht `.env`!) ausfüllen, damit sensible Informationen nicht mit versioniert werden:
- `VITE_STRAPI_URL=http://localhost:1337` (lokal)
- `VITE_STRAPI_API_TOKEN` findet sich im CMS unter `Einstellungen > API-Tokens > Read-Only > View Token`, ggf. vorher neu generieren.

Sonst gleich wie beim Front-end.

### Back-end

TODO

## Konventionen

- Variablennamen, Kommentare usw. werden soweit möglich in Deutsch geschrieben.
- Funktionalität im Back-end wird mit Unit-Tests getestet.
- Änderungen werden auf einem separatem git-Branch gemacht.
    - Neuen Branch erstellen und auswählen:y
      ```bash
      git checkout -b "feature/xyz"
      ```
    - Änderungen vornehmen.
    - Änderungen committen (ggf. Warnungen für ignorierte Dateien ausschalten) und hochladen:
      ```bash
      git add *
      (git config advice.addIgnoredFile false)
      git commit -am "Commitnachricht"
      git push
      ```
    - Branch zurück auf Main wechseln
      ```bash
      git checkout main
      ```
    - Neue Änderungen von GitHub herunterladen
      ```bash
      git pull
      ```
- Branches durchlaufen ein PR-Review auf GitHub bevor diese in `main` gemerged werden.

## Software

|Komponente|Verwendungszweck|
|-|-|
|Apache Maven|Back-end Paketverwaltung/Buildsystem|
|Spring Boot|Back-end Framework|
|JUnit|Back-end Testing Framework|
|Lombok|Automatische Getter und Setter in Java|
|npm|Front-end Paketverwaltung|
|Vite|Front-end Buildsystem/Entwicklungs-Server|
|Vue|Front-end Framework|
|Strapi|Content Management System (CMS)|