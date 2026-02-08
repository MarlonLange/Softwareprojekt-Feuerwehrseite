import type { Core } from '@strapi/strapi';

export default {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    const impressum_api = "api::impressum.impressum";
    const impressum =
    {
      Seitentitel: {
        Text: "Angaben gemäß § 5 TMG",
        Titel: "Impressum",
      },
      Textabschnitt: [
        {
          Text: "Oberdorf 18A\n04683 Belgershain\nDeutschland",
          Titel: "Freiwillige Feuerwehr Belgershain",
        },
        {
          Text: "Stadtwehrleiter: Sven Weisbrich\nOrtswehrleiter: Michael Freitag\nStellv. Ortswehrleiter: Philipp Geyer\nStellv. Ortswehrleiter: Marco Hanickel",
          Titel: "Leitung",
        },
        {
          Text: "Jugendwart: Torsten Lehmann\nStellv. Jugendwart: Adrian Wiesner",
          Titel: "Jugendfeuerwehr",
        },
        {
          Text: "Telefon: 034347 / 81637\nE-Mail: ffwbelgershain@web.de",
          Titel: "Kontakt",
        },
        {
          Text: "Gegründet im Jahr 1927",
          Titel: "Gründung",
        },
      ],
      publishedAt: new Date(),
    };

    const existing = (await strapi.db.query(impressum_api).count()) > 0;
    if (!existing) {
      console.log("INFO: Impressum geladen");
      const doc = await strapi.documents(impressum_api).create({ 
        data: impressum,
      });
      await strapi.documents(impressum_api).publish({
        documentId: doc.documentId
      });
    }
  },
};
