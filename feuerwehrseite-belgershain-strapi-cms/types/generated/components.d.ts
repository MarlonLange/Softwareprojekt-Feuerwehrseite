import type { Schema, Struct } from '@strapi/strapi';

export interface KomponentenDienstplanAktive extends Struct.ComponentSchema {
  collectionName: 'components_komponenten_dienstplan_aktives';
  info: {
    description: 'Dienstplan der aktiven Einsatzabteilung f\u00FCr ein ganzes Jahr';
    displayName: 'Dienstplan Aktive';
  };
  attributes: {
    Bürgermeister: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'Mai, G.'>;
    Gemeindewehrleiter: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'Reuter-Maneck, M.'>;
    Hinweistext: Schema.Attribute.Text &
      Schema.Attribute.DefaultTo<'- Die Dienste und Arbeitseins\u00E4tze beginnen generell 18:30 Uhr und enden 20:45 Uhr!\n- Verhinderungen sind dem Durchf\u00FChrenden bzw. Wehrleiter rechtzeitig bekannt zu geben!\n- Auf Grundlage der FwDV2 und des S\u00E4chsBRKG muss jeder j\u00E4hrlich an mind. 40 Ausbildungsstunden (mind. 14 Dienste) am Standort teilnehmen!\n- Der Dienstf\u00FChrende hat das Dienstbuch (FWportal) zu f\u00FChren und f\u00FCr Sauberkeit und Ordnung im Ger\u00E4tehaus zu sorgen!'>;
    Termineintrag: Schema.Attribute.Component<
      'komponenten.termineintrag',
      true
    >;
    Wehrleiter: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'Freitag, M.'>;
  };
}

export interface KomponentenDienstplanJugend extends Struct.ComponentSchema {
  collectionName: 'components_komponenten_dienstplan_jugends';
  info: {
    description: 'Dienstplan der Jugendfeuerwehr f\u00FCr ein Halbjahr';
    displayName: 'Dienstplan Jugend';
  };
  attributes: {
    Beginn: Schema.Attribute.Time &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'16:00:00.000'>;
    Bürgermeister: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'Guido Mai'>;
    E_Mail: Schema.Attribute.Email &
      Schema.Attribute.DefaultTo<'jfwbelgershain@gmail.com'>;
    Hinweistext: Schema.Attribute.Text &
      Schema.Attribute.DefaultTo<'Damit wir euch nicht vermissen, gebt uns bitte rechtzeitig Bescheid, falls ihr nicht am Dienst teilnehmen k\u00F6nnt! Eine Nachricht in der WhatsApp-Gruppe reicht aus.'>;
    Jugendwart: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'Anja Heuschkel'>;
    JugendwartFunktion: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'Jugendfeuerwehrwartin'>;
    JugendwartTelefon: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'0176 84 32 50 78'>;
    Schlusstext: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'Wir freuen uns auf euch!!'>;
    Termineintrag: Schema.Attribute.Component<
      'komponenten.termineintrag',
      true
    >;
    Treffpunkt: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'Ger\u00E4tehaus der FFW Belgershain'>;
    Wehrleiter: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'Michael Freitag'>;
  };
}

export interface KomponentenDokument extends Struct.ComponentSchema {
  collectionName: 'components_komponenten_dokumente';
  info: {
    description: 'Ein herunterladbares Dokument mit Titel, Beschreibung und Datum';
    displayName: 'Dokument';
  };
  attributes: {
    Beschreibung: Schema.Attribute.Text;
    Datei: Schema.Attribute.Media<'files' | 'images'> &
      Schema.Attribute.Required;
    Datum: Schema.Attribute.Date;
    Titel: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface KomponentenEinsatzfahrzeug extends Struct.ComponentSchema {
  collectionName: 'components_komponenten_einsatzfahrzeuge';
  info: {
    description: 'Bei einem Einsatz eingesetztes Fahrzeug, z. B. "LF 10"';
    displayName: 'Einsatzfahrzeug';
  };
  attributes: {
    Bezeichnung: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 40;
      }>;
  };
}

export interface KomponentenFarbschema extends Struct.ComponentSchema {
  collectionName: 'components_komponenten_farbschemas';
  info: {
    displayName: 'Farbschema';
  };
  attributes: {
    Farbe: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.CustomField<'plugin::color-picker.color'>;
    Termintyp: Schema.Attribute.Enumeration<
      [
        'Dienst',
        'Arbeitseinsatz',
        'Weiterbildung',
        'Veranstaltung',
        'wichtiger Dienst/Sicherheitsbelehrung',
        'Vereinstreffen',
      ]
    > &
      Schema.Attribute.Required;
  };
}

export interface KomponentenKontaktperson extends Struct.ComponentSchema {
  collectionName: 'components_komponenten_kontaktpeople';
  info: {
    displayName: 'Kontaktperson';
  };
  attributes: {
    Name: Schema.Attribute.String;
    role: Schema.Attribute.String;
  };
}

export interface KomponentenNurTextabschnitte extends Struct.ComponentSchema {
  collectionName: 'components_komponenten_nur_textabschnittes';
  info: {
    displayName: 'nur_Textabschnitte';
  };
  attributes: {
    nur_Textabschnitte: Schema.Attribute.Text;
  };
}

export interface KomponentenProjektabschnitt extends Struct.ComponentSchema {
  collectionName: 'components_komponenten_projektabschnitte';
  info: {
    description: 'Abschnitt bzw. Zwischenstand innerhalb eines Projekts';
    displayName: 'Projektabschnitt';
  };
  attributes: {
    Bilder: Schema.Attribute.Media<'images', true>;
    Datum: Schema.Attribute.Date;
    Status: Schema.Attribute.Enumeration<['Geplant', 'Aktiv', 'Abgeschlossen']>;
    Text: Schema.Attribute.Text;
    Titel: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface KomponentenSharedSpecRow extends Struct.ComponentSchema {
  collectionName: 'components_komponenten_shared_spec_rows';
  info: {
    displayName: 'shared.spec_row';
  };
  attributes: {
    Label: Schema.Attribute.String;
    Wert: Schema.Attribute.Text;
  };
}

export interface KomponentenSharedSpecTable extends Struct.ComponentSchema {
  collectionName: 'components_komponenten_shared_spec_tables';
  info: {
    displayName: 'shared.spec_table';
  };
  attributes: {
    Titel: Schema.Attribute.String;
    Zeilen: Schema.Attribute.Component<'komponenten.shared-spec-row', true>;
  };
}

export interface KomponentenSharedSponsor extends Struct.ComponentSchema {
  collectionName: 'components_komponenten_shared_sponsors';
  info: {
    displayName: 'shared.sponsor';
  };
  attributes: {
    description: Schema.Attribute.Text;
    Logo: Schema.Attribute.Media<'images' | 'files' | 'videos' | 'audios'>;
    Name: Schema.Attribute.String;
    url: Schema.Attribute.String;
  };
}

export interface KomponentenSocialLinks extends Struct.ComponentSchema {
  collectionName: 'components_komponenten_social_links';
  info: {
    displayName: 'socialLinks';
  };
  attributes: {
    platform: Schema.Attribute.String;
    url: Schema.Attribute.String;
  };
}

export interface KomponentenSpender extends Struct.ComponentSchema {
  collectionName: 'components_komponenten_spenders';
  info: {
    displayName: 'Spender';
  };
  attributes: {
    Hinweis: Schema.Attribute.String;
    Name: Schema.Attribute.String;
  };
}

export interface KomponentenTermineFoerderverein
  extends Struct.ComponentSchema {
  collectionName: 'components_komponenten_termine_foerdervereins';
  info: {
    description: 'Termine des F\u00F6rdervereins f\u00FCr ein Halbjahr';
    displayName: 'Termine F\u00F6rderverein';
  };
  attributes: {
    E_Mail: Schema.Attribute.Email &
      Schema.Attribute.DefaultTo<'fwv.belgershain@gmail.com'>;
    Hinweistext: Schema.Attribute.Text &
      Schema.Attribute.DefaultTo<'Zu \u00C4nderungen kann es kommen, wir informieren euch \u00FCber unsere WhatsApp Gruppe.\nVereinstreffen finden ab 18:00 Uhr im Ger\u00E4tehaus der FFW Belgershain statt.'>;
    Termineintrag: Schema.Attribute.Component<
      'komponenten.termineintrag',
      true
    >;
  };
}

export interface KomponentenTermineintrag extends Struct.ComponentSchema {
  collectionName: 'components_komponenten_termineintraege';
  info: {
    displayName: 'Termineintrag';
  };
  attributes: {
    Bis: Schema.Attribute.Time &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'20:45:00.000'>;
    Datum: Schema.Attribute.Date & Schema.Attribute.Required;
    Intern: Schema.Attribute.Boolean &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<false>;
    Ort: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'Freiwillige Feuerwehr Belgershain'>;
    Tag: Schema.Attribute.Enumeration<
      [
        'Montag',
        'Dienstag',
        'Mittwoch',
        'Donnerstag',
        'Freitag',
        'Samstag',
        'Sonntag',
      ]
    > &
      Schema.Attribute.DefaultTo<'Freitag'>;
    Termintyp: Schema.Attribute.Enumeration<
      [
        'Dienst',
        'Arbeitseinsatz',
        'Weiterbildung',
        'Veranstaltung',
        'wichtiger Dienst/Sicherheitsbelehrung',
        'Vereinstreffen',
      ]
    > &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'Dienst'>;
    Thema: Schema.Attribute.String & Schema.Attribute.Required;
    Verantwortlicher: Schema.Attribute.String;
    Von: Schema.Attribute.Time &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'18:30:00.000'>;
  };
}

export interface KomponentenTextabschnitt extends Struct.ComponentSchema {
  collectionName: 'components_komponenten_textabschnitts';
  info: {
    displayName: 'Textabschnitt';
  };
  attributes: {
    Text: Schema.Attribute.Text;
    Titel: Schema.Attribute.String;
  };
}

export interface KomponentenTitelMitText extends Struct.ComponentSchema {
  collectionName: 'components_komponenten_titel_mit_texts';
  info: {
    displayName: 'Titel-mit-Text';
  };
  attributes: {
    Text: Schema.Attribute.Text;
    Titel: Schema.Attribute.String;
  };
}

export interface KomponentenVeranstaltung extends Struct.ComponentSchema {
  collectionName: 'components_komponenten_veranstaltungen';
  info: {
    description: 'Verweis auf eine Veranstaltung aus einem Terminplan, erg\u00E4nzt um Bild und Beschreibung';
    displayName: 'Veranstaltung';
  };
  attributes: {
    Beschreibung: Schema.Attribute.Text;
    Bild: Schema.Attribute.Media<'images'>;
    Termin: Schema.Attribute.JSON &
      Schema.Attribute.Required &
      Schema.Attribute.CustomField<'global::veranstaltung-auswahl'>;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'komponenten.dienstplan-aktive': KomponentenDienstplanAktive;
      'komponenten.dienstplan-jugend': KomponentenDienstplanJugend;
      'komponenten.dokument': KomponentenDokument;
      'komponenten.einsatzfahrzeug': KomponentenEinsatzfahrzeug;
      'komponenten.farbschema': KomponentenFarbschema;
      'komponenten.kontaktperson': KomponentenKontaktperson;
      'komponenten.nur-textabschnitte': KomponentenNurTextabschnitte;
      'komponenten.projektabschnitt': KomponentenProjektabschnitt;
      'komponenten.shared-spec-row': KomponentenSharedSpecRow;
      'komponenten.shared-spec-table': KomponentenSharedSpecTable;
      'komponenten.shared-sponsor': KomponentenSharedSponsor;
      'komponenten.social-links': KomponentenSocialLinks;
      'komponenten.spender': KomponentenSpender;
      'komponenten.termine-foerderverein': KomponentenTermineFoerderverein;
      'komponenten.termineintrag': KomponentenTermineintrag;
      'komponenten.textabschnitt': KomponentenTextabschnitt;
      'komponenten.titel-mit-text': KomponentenTitelMitText;
      'komponenten.veranstaltung': KomponentenVeranstaltung;
    }
  }
}
