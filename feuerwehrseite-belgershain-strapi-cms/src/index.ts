import type { Core } from '@strapi/strapi';
import type { UID } from '@strapi/types';
import { Input } from '@strapi/types/dist/modules/documents/params/data';

/* ------- Die Funktion funktioniert so nicht, die muss sich Roland nochmal anschauen

export async function single_type_fixture_laden<T extends UID.ContentType>(api_endpunkt: T, objekt: Input<T>) {
async function single_type_fixture_laden<T extends UID.ContentType>(
  api_endpunkt: T,
  objekt: Input<T>
) {
  const existing = (await strapi.db.query(api_endpunkt).count()) > 0;
  if (!existing) {
    console.log('INFO: ' + api_endpunkt + ' geladen.');
    const doc_service = strapi.documents(api_endpunkt);
    const doc = await doc_service.create({
      data: objekt,
    });
    if ('publish' in doc_service) {
      await (
        doc_service as typeof doc_service & {
          publish: (params: { documentId: string }) => Promise<any>;
        }
      ).publish({
        documentId: doc.documentId,
      });
    }
  }
}
*/
async function single_type_fixture_laden<T extends UID.ContentType>(
  api_endpunkt: T,
  objekt: Input<T>
) {
  const existing = (await strapi.db.query(api_endpunkt).count()) > 0;
  if (!existing) {
    console.log('INFO: ' + api_endpunkt + ' geladen.');
    const doc_service = strapi.documents(api_endpunkt);
    const doc = await doc_service.create({
      data: objekt,
    });
    if ('publish' in doc_service) {
      await (
        doc_service as typeof doc_service & {
          publish: (params: { documentId: string }) => Promise<any>;
        }
      ).publish({
        documentId: doc.documentId,
      });
    }
  }
}

// Die Funktionen von Strapi selbst werden beim Testen ignoriert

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
    await single_type_fixture_laden('api::impressum.impressum', {
      Seitentitel: {
        Text: 'Angaben gemäß § 5 TMG',
        Titel: 'Impressum',
      },
      Textabschnitt: [
        {
          Text: 'Oberdorf 18A\n04683 Belgershain\nDeutschland',
          Titel: 'Freiwillige Feuerwehr Belgershain',
        },
        {
          Text: 'Stadtwehrleiter: Sven Weisbrich\nOrtswehrleiter: Michael Freitag\nStellv. Ortswehrleiter: Philipp Geyer\nStellv. Ortswehrleiter: Marco Hanickel',
          Titel: 'Leitung',
        },
        {
          Text: 'Jugendwart: Torsten Lehmann\nStellv. Jugendwart: Adrian Wiesner',
          Titel: 'Jugendfeuerwehr',
        },
        {
          Text: 'Telefon: 034347 / 81637\nE-Mail: ffwbelgershain@web.de',
          Titel: 'Kontakt',
        },
        {
          Text: 'Gegründet im Jahr 1927',
          Titel: 'Gründung',
        },
      ],
    });

    await single_type_fixture_laden(
      'api::datenschutzerklaerung.datenschutzerklaerung',
      {
        Seitentitel: [
          {
            Text: 'Informationen gemäß Art. 13 DSGVO',
            Titel: 'Datenschutzerklärung',
          },
        ],
        Textabschnitt: [
          {
            Titel: 'Verantwortliche Stelle',
            Text: 'Freiwillige Feuerwehr Belgershain\nOberdorf 18A\n04683 Belgershain\nDeutschland\nE-Mail: ffwbelgershain@web.de',
          },
          {
            Titel: 'Hosting',
            Text: 'Diese Website wird bei einem externen Hosting-Dienstleister betrieben. Personenbezogene Daten werden im Rahmen der technischen Erforderlichkeit verarbeitet.',
          },
          {
            Titel: 'Server-Logfiles',
            Text: 'Beim Aufruf dieser Website werden automatisch Informationen erfasst (z.B. IP-Adresse, Datum und Uhrzeit des Zugriffs, Browsertyp und Betriebssystem).',
          },
          {
            Titel: 'Benutzerkonten & CMS',
            Text: 'Für interne Zwecke existieren passwortgeschützte Benutzerkonten. Eine öffentliche Registrierung findet nicht statt.',
          },
          {
            Titel: 'Verarbeitung personenbezogener Daten',
            Text: 'Im Rahmen der Nutzung des internen Bereichs werden personenbezogene Daten verarbeitet. Diese werden ausschließlich verschlüsselt gespeichert.',
          },
          {
            Titel: 'Rechtsgrundlagen',
            Text: 'Die Verarbeitung erfolgt auf Grundlage von Art. 6 DSGVO (z.B. Einwilligung, Vertragserfüllung oder berechtigtes Interesse an einer sicheren und funktionalen Website).',
          },
          {
            Titel: 'Speicherdauer',
            Text: 'Personenbezogene Daten werden nur so lange gespeichert, wie dies für den jeweiligen Zweck erforderlich ist oder gesetzliche Aufbewahrungspflichten bestehen.',
          },
          {
            Titel: 'Weitergabe von Daten',
            Text: 'Eine Weitergabe personenbezogener Daten an Dritte erfolgt grundsätzlich nicht, sofern keine gesetzliche Verpflichtung besteht.',
          },
          {
            Titel: 'Rechte der betroffenen Personen',
            Text: 'Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung sowie auf Widerspruch gegen die Verarbeitung Ihrer personenbezogenen Daten.',
          },
          {
            Titel: 'Beschwerderecht bei der Aufsichtsbehörde',
            Text: 'Betroffene Personen haben das Recht, sich bei einer Datenschutzaufsichtsbehörde zu beschweren.',
          },
        ],
      }
    );

    await single_type_fixture_laden('api::satzung.satzung', {
      Seitentitel: [
        {
          Titel: 'Satzung und Mitgliedsantrag',
        },
      ],
      Textabschnitt: [{}],
    });

    await single_type_fixture_laden(
      'api::ueber-uns-einsatzabteilung.ueber-uns-einsatzabteilung',
      {
        Titel: 'Über uns – Einsatzabteilung',
        Textabschnitt:
          'Hier kannst du den Text zur Einsatzabteilung eintragen.\n\n(Beispieltext – bitte im CMS ersetzen.)',
      }
    );

    await single_type_fixture_laden(
      'api::ueber-uns-jugendfeuerwehr.ueber-uns-jugendfeuerwehr',
      {
        Titel: 'Über uns – Jugendfeuerwehr',
        Textabschnitt:
          'Hier kannst du den Text zur Jugendfeuerwehr eintragen.\n\n(Beispieltext – bitte im CMS ersetzen.)',
      }
    );

    await single_type_fixture_laden(
      'api::ueber-uns-foerderverein.ueber-uns-foerderverein',
      {
        Titel: 'Über uns – Förderverein',
        Textabschnitt:
          'Hier kannst du den Text zum Förderverein eintragen.\n\n(Beispieltext – bitte im CMS ersetzen.)',
      }
    );

    await single_type_fixture_laden("api::historie.historie", {
      Titel: "Aus der Geschichte der Freiwilligen Feuerwehr Belgershain",

      Textabschnitt_1: "Die Freiwillige Feuerwehr Belgershain wurde am 27. August 1927 in der Bahnhofs-Gaststätte gegründet. Bereits am Gründungstag traten 18 Mitglieder ein. Auf Vorschlag des Bürgermeisters wurde der Bäckermeister Richard Thiergen zum Hauptmann gewählt.",

      Textabschnitt_2: "In den Anfangsjahren war die Wehr auf Spenden und Beiträge angewiesen. Aktive Mitglieder zahlten 20 Pfennige pro Monat, passive Mitglieder 5 Mark pro Jahr. Zusätzlich flossen Strafgelder in die Kasse.",

      Textabschnitt_3: "Am 15.01.1928 wurde das Spritzenhaus in der Hauptstraße 34 eingeweiht. Der Standort blieb bis 1951 bestehen.",

      Textabschnitt_4: "Der Spielmannszug erhielt in den 1930er-Jahren neue Querflöten und Marschliederbücher.",

      Textabschnitt_5: "1939 wurde die Wehr als 'Freiwilliger Löschzug' neu organisiert. Viele Kameraden wurden eingezogen.",

      Textabschnitt_6: "Nach dem Bombenangriff auf Leipzig am 04.12.1943 war auch die Belgershainer Feuerwehr im Einsatz.",

      Textabschnitt_7: "1951 entstand im Rittergutsgebäude durch viele freiwillige Arbeitsstunden ein neuer Standort.",

      Textabschnitt_8: "Anfang der 1960er-Jahre bildete sich eine Frauengruppe innerhalb der Feuerwehr.",

      Textabschnitt_9: "1962 wurde ein Phäno aus NVA-Beständen beschafft.",

      Textabschnitt_10: "1967 wurde der 40. Jahrestag mit Umzug und Vorführungen gefeiert.",

      Textabschnitt_11: "1972 erhielt die Feuerwehr das Löschfahrzeug Robur LO-LF8.",

      Textabschnitt_12: "1990 wurde die Feuerwehr in den Deutschen Feuerwehrverband aufgenommen.",

      Textabschnitt_13: "1995 gründete sich eine Jugendgruppe.",

      Textabschnitt_14: "1999 erfolgte die Grundsteinlegung für ein neues Gerätehaus.",

      Textabschnitt_15: "2001 wurde das neue Gerätehaus übergeben.",

      Textabschnitt_16: "2005 wurde das 10-jährige Bestehen der Jugendgruppe gefeiert.",

      Textabschnitt_17: "2008 wurde das neue LF 10/6 in Dienst gestellt.",

      Textabschnitt_18: "Eine Delegation reiste nach Giengen an der Brenz zur Fahrzeugübernahme.",

      Textabschnitt_19: "2009 fand erstmals ein Tag der offenen Tür statt.",

      Textabschnitt_20: "2010 wurde das 15-jährige Jubiläum der Jugendfeuerwehr gefeiert.",

      Textabschnitt_21: "2012 wurde der Hof hinter dem Gerätehaus neu gestaltet.",

      Textabschnitt_22: "Das 85-jährige Jubiläum wurde mit der ganzen Gemeinde gefeiert."
    });
  },
}; 
