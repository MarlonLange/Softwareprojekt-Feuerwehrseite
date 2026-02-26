import type { Schema, Struct } from '@strapi/strapi';

export interface KomponentenDienstplaneintrag extends Struct.ComponentSchema {
  collectionName: 'components_komponenten_dienstplaneintrags';
  info: {
    displayName: 'Dienstplaneintrag';
  };
  attributes: {
    Bis: Schema.Attribute.Time &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'20:45:00.000'>;
    Datum: Schema.Attribute.Date & Schema.Attribute.Required;
    Gruppe: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'Alle'>;
    Intern: Schema.Attribute.Boolean &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<false>;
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

export interface KomponentenTextabschnitt extends Struct.ComponentSchema {
  collectionName: 'components_komponenten_textabschnitts';
  info: {
    displayName: 'Textabschnitt';
  };
  attributes: {
    Plattform: Schema.Attribute.String;
    URL: Schema.Attribute.Text;
  };
}

export interface KomponentenTitelMitText extends Struct.ComponentSchema {
  collectionName: 'components_komponenten_titel_mit_texts';
  info: {
    displayName: 'Titel-mit-Text';
  };
  attributes: {
    Adresse: Schema.Attribute.Text;
    E_Mail: Schema.Attribute.String;
    Freier_Hinweis: Schema.Attribute.Text;
    Karte: Schema.Attribute.Text;
    Kontaktpersonen: Schema.Attribute.String;
    Oeffnungszeiten: Schema.Attribute.Text;
    Social_Links: Schema.Attribute.Component<'komponenten.textabschnitt', true>;
    Telefon: Schema.Attribute.String;
    Text: Schema.Attribute.Text;
    Titel: Schema.Attribute.String;
  };
}

declare module '@strapi/strapi' {
  export module Public {
    export interface ComponentSchemas {
      'komponenten.dienstplaneintrag': KomponentenDienstplaneintrag;
      'komponenten.shared-sponsor': KomponentenSharedSponsor;
      'komponenten.spender': KomponentenSpender;
      'komponenten.textabschnitt': KomponentenTextabschnitt;
      'komponenten.titel-mit-text': KomponentenTitelMitText;
    }
  }
}
