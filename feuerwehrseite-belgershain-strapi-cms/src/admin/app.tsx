import type * as React from 'react';
import type { StrapiApp } from '@strapi/strapi/admin';

export default {
  config: {
    locales: [
      // 'ar',
      // 'fr',
      // 'cs',
      'de',
      // 'dk',
      // 'es',
      // 'he',
      // 'id',
      // 'it',
      // 'ja',
      // 'ko',
      // 'ms',
      // 'nl',
      // 'no',
      // 'pl',
      // 'pt-BR',
      // 'pt',
      // 'ru',
      // 'sk',
      // 'sv',
      // 'th',
      // 'tr',
      // 'uk',
      // 'vi',
      // 'zh-Hans',
      // 'zh',
    ],
  },
  register(app: StrapiApp) {
    // Gegenstück zur Server-Registrierung in src/index.ts → UID "global::veranstaltung-auswahl"
    app.customFields.register({
      name: 'veranstaltung-auswahl',
      type: 'json',
      intlLabel: {
        id: 'veranstaltung-auswahl.label',
        defaultMessage: 'Veranstaltung aus Terminplan',
      },
      intlDescription: {
        id: 'veranstaltung-auswahl.description',
        defaultMessage: 'Einen Eintrag aus "Veranstaltungen" eines Terminplans auswählen',
      },
      components: {
        Input: async () =>
          import('./components/VeranstaltungAuswahl').then((m) => ({
            default: m.VeranstaltungAuswahl as unknown as React.ComponentType,
          })),
      },
    });
  },
  bootstrap(app: StrapiApp) {
    console.log(app);
  },
};
