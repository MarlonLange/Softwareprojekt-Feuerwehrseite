import type { Schema, Struct } from '@strapi/strapi';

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
      'komponenten.titel-mit-text': KomponentenTitelMitText;
    }
  }
}
