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
  export module Public {
    export interface ComponentSchemas {
      'komponenten.dienstplaneintrag': KomponentenDienstplaneintrag;
      'komponenten.farbschema': KomponentenFarbschema;
      'komponenten.textabschnitt': KomponentenTextabschnitt;
      'komponenten.titel-mit-text': KomponentenTitelMitText;
    }
  }
}
