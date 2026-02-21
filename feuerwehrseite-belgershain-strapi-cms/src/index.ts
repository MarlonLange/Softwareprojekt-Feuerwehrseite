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

    const datenschutzerklaerungs_api = "api::datenschutzerklaerung.datenschutzerklaerung";
    const datenschutzerklaerungs =
    {
      Seitentitel: [{
        Text: "Informationen gemäß Art. 13 DSGVO",
        Titel: "Datenschutzerklärung",
      }],
      Textabschnitt: [
        {
          Titel: "Verantwortliche Stelle",
          Text: "Freiwillige Feuerwehr Belgershain\nOberdorf 18A\n04683 Belgershain\nDeutschland\nE-Mail: ffwbelgershain@web.de",
        },
        {
          Titel: "Hosting",
          Text: "Diese Website wird bei einem externen Hosting-Dienstleister betrieben. Personenbezogene Daten werden im Rahmen der technischen Erforderlichkeit verarbeitet.",
        },
        {
          Titel: "Server-Logfiles",
          Text: "Beim Aufruf dieser Website werden automatisch Informationen erfasst (z.B. IP-Adresse, Datum und Uhrzeit des Zugriffs, Browsertyp und Betriebssystem).",
        },
        {
          Titel: "Benutzerkonten & CMS",
          Text: "Für interne Zwecke existieren passwortgeschützte Benutzerkonten. Eine öffentliche Registrierung findet nicht statt.",
        },
        {
          Titel: "Verarbeitung personenbezogener Daten",
          Text: "Im Rahmen der Nutzung des internen Bereichs werden personenbezogene Daten verarbeitet. Diese werden ausschließlich verschlüsselt gespeichert.",
        },
        {
          Titel: "Rechtsgrundlagen",
          Text: "Die Verarbeitung erfolgt auf Grundlage von Art. 6 DSGVO (z.B. Einwilligung, Vertragserfüllung oder berechtigtes Interesse an einer sicheren und funktionalen Website).",
        },
        {
          Titel: "Speicherdauer",
          Text: "Personenbezogene Daten werden nur so lange gespeichert, wie dies für den jeweiligen Zweck erforderlich ist oder gesetzliche Aufbewahrungspflichten bestehen.",
        },
        {
          Titel: "Weitergabe von Daten",
          Text: "Eine Weitergabe personenbezogener Daten an Dritte erfolgt grundsätzlich nicht, sofern keine gesetzliche Verpflichtung besteht.",
        },
        {
          Titel: "Rechte der betroffenen Personen",
          Text: "Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung sowie auf Widerspruch gegen die Verarbeitung Ihrer personenbezogenen Daten.",
        },
        {
          Titel: "Beschwerderecht bei der Aufsichtsbehörde",
          Text: "Betroffene Personen haben das Recht, sich bei einer Datenschutzaufsichtsbehörde zu beschweren.",
        },
      ],
      publishedAt: new Date(),
    };

    const existing2 = (await strapi.db.query(datenschutzerklaerungs_api).count()) > 0;
    if (!existing2) {
      console.log("INFO: Datenschutzerklärung geladen");
      const doc = await strapi.documents(datenschutzerklaerungs_api).create({ 
        data: datenschutzerklaerungs,
      });
      await strapi.documents(datenschutzerklaerungs_api).publish({
        documentId: doc.documentId
      });
    }

    const satzung_api = "api::satzung.satzung";
    const satzung =
    {
      Seitentitel: [{
        Titel: "Satzung und Mitgliedsantrag",
      }],
      Textabschnitt: [
        {
        },
      ],
      publishedAt: new Date(),
    };

    const existing3 = (await strapi.db.query(satzung_api).count()) > 0;
    if (!existing3) {
      console.log("INFO: Satzung geladen");
      const doc = await strapi.documents(satzung_api).create({ 
        data: satzung,
      });
      await strapi.documents(satzung_api).publish({
        documentId: doc.documentId
      });
    }
  },
};
