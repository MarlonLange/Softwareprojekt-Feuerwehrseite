import type { Schema, Struct } from '@strapi/strapi';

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
    Gruppe: Schema.Attribute.Enumeration<
      ['Aktive', 'Jugend', 'Veranstaltung', 'F\u00F6rderverein']
    > &
      Schema.Attribute.Required;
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

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'komponenten.farbschema': KomponentenFarbschema;
      'komponenten.kontaktperson': KomponentenKontaktperson;
      'komponenten.nur-textabschnitte': KomponentenNurTextabschnitte;
      'komponenten.shared-spec-row': KomponentenSharedSpecRow;
      'komponenten.shared-spec-table': KomponentenSharedSpecTable;
      'komponenten.shared-sponsor': KomponentenSharedSponsor;
      'komponenten.social-links': KomponentenSocialLinks;
      'komponenten.spender': KomponentenSpender;
      'komponenten.termineintrag': KomponentenTermineintrag;
      'komponenten.textabschnitt': KomponentenTextabschnitt;
      'komponenten.titel-mit-text': KomponentenTitelMitText;
    }
  }
}
