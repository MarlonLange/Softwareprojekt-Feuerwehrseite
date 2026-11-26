import type { Core } from '@strapi/strapi';
import type { UID } from '@strapi/types';
import { Input } from '@strapi/types/dist/modules/documents/params/data';

export async function dokument_anlegen<T extends UID.ContentType>(
  api_endpunkt: T,
  objekt: Input<T>
): Promise<string> {
  const doc_service = strapi.documents(api_endpunkt) as ReturnType<typeof strapi.documents<T>> & {
    publish?: (params: { documentId: string }) => Promise<any>;
  };
  const doc = await doc_service.create({
    data: objekt,
  });
  // Ohne Draft & Publish ist publish vorhanden, aber undefined
  if (typeof doc_service.publish === 'function') {
    await doc_service.publish({
      documentId: doc.documentId,
    });
  }
  return doc.documentId;
}

export async function single_type_fixture_laden<T extends UID.ContentType>(
  api_endpunkt: T,
  objekt: Input<T>
) {
  const existing = (await strapi.db.query(api_endpunkt).count()) > 0;
  if (!existing) {
    console.log('INFO: ' + api_endpunkt + ' geladen.');
    await dokument_anlegen(api_endpunkt, objekt);
  }
}

export async function collection_fixture_laden<T extends UID.ContentType>(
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
/* v8 ignore start */  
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
        Seitentitel: 
          {
            Text: 'Informationen gemäß Art. 13 DSGVO',
            Titel: 'Datenschutzerklärung',
          },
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
      Seitentitel: 
        {
          Titel: 'Satzung und Mitgliedsantrag',
        },
      Textabschnitt: {},
    });

    await collection_fixture_laden('api::projekt.projekt', {
      Titel: 'Neues Gerätehaus für den Förderverein',
      Kurzbeschreibung: 'Ein aktuelles Projekt zur Unterstützung der Feuerwehr Belgershain mit modernem Equipment und einem neuen sozialen Treffpunkt.',
      Status: 'Aktiv',
      Slug: 'neues-geraetehaus-fuer-den-foerderverein',
      Artikel: '<h2>Projektziel</h2><p>Mit diesem Projekt möchten wir die Ausstattung der Feuerwehr und den sozialen Austausch in der Gemeinschaft stärken.</p><p>Die Umsetzung erfolgt in enger Zusammenarbeit mit der Gemeinde und dem Förderverein.</p>',
    });

    await single_type_fixture_laden("api::ueber-uns-einsatzabteilung.ueber-uns-einsatzabteilung", {
        Seitentitel: {
          Titel: "Über uns – Aktive Einsatzabteilung",
        },

        FahrzeugTabelle: {
          Titel: "Fahrzeugbeschreibung LF10",
          Zeilen: [
            { Label: "Fahrzeugtyp", Wert: "Mercedes Benz Atego schwer" },
            { Label: "zul. Gesamtgewicht", Wert: "11 t" },
            { Label: "Motorleistung", Wert: "220 PS" },
            { Label: "Drehmoment", Wert: "1000 Nm" },
            { Label: "Hubraum", Wert: "4200 ccm" },
            { Label: "Getriebe", Wert: "6-Gang Schaltgetriebe" },
            {
              Label: "Antriebsart",
              Wert:
                "permanenter Allradantrieb\n" +
                "Geländeuntersetzung\n" +
                "Differenzialsperren vorn/hinten/längs",
            },
            {
              Label: "Sonderausstattung",
              Wert:
                "Standheizung\n" +
                "verstärkte Lichtmaschine und Fahrzeugbatterie\n" +
                "Anhängerkupplung\n" +
                "Singlebereifung\n" +
                "Rückfahrkamera",
            },
          ],
        },

        Textabschnitt: [
          {
            Text:
              "Hier kannst du den Text zur Aktiven Einsatzabteilung eintragen.\n\n" +
              "(Beispieltext – bitte im CMS ersetzen.)",
          },
        ],
      }
    )

    await single_type_fixture_laden('api::ueber-uns-jugendfeuerwehr.ueber-uns-jugendfeuerwehr', {
        Seitentitel:
        {    
          Titel: 'Über uns – Jugendfeuerwehr',
        },
        Textabschnitt: 
        [{
          Text: 'Hier kannst du den Text zur Jugendfeuerwehr eintragen.\n\n(Beispieltext – bitte im CMS ersetzen.)'
        }],
    });

    await single_type_fixture_laden('api::ueber-uns-foerderverein.ueber-uns-foerderverein', {
        Seitentitel:
        {
          Titel: 'Über uns – Förderverein',
        },
        Textabschnitt: 
        [{
          Text: 'Hier kannst du den Text zum Förderverein eintragen.\n\n(Beispieltext – bitte im CMS ersetzen.)'
        }],
    });

    await single_type_fixture_laden("api::historie.historie", {
      Titel: "Die Geschichte der Freiwilligen Feuerwehr Belgershain",

      Textabschnitte: [
        { nur_Textabschnitte: "Die Freiwillige Feuerwehr Belgershain wurde am 27. August 1927 in der Bahnhofs-Gaststätte gegründet. Bereits am Gründungstag traten 18 Mitglieder ein. Auf Vorschlag des Bürgermeisters wurde der Bäckermeister Richard Thiergen zum Hauptmann gewählt." },

        { nur_Textabschnitte: "In den Anfangsjahren war die Wehr auf Spenden und Beiträge angewiesen. Aktive Mitglieder zahlten 20 Pfennige pro Monat, passive Mitglieder 5 Mark pro Jahr. Zusätzlich flossen Strafgelder in die Kasse." },

        { nur_Textabschnitte: "Am 15.01.1928 wurde das Spritzenhaus in der Hauptstraße 34 eingeweiht. Der Standort blieb bis 1951 bestehen." },

        { nur_Textabschnitte: "Der Spielmannszug erhielt in den 1930er-Jahren neue Querflöten und Marschliederbücher." },

        { nur_Textabschnitte: "1939 wurde die Wehr als 'Freiwilliger Löschzug' neu organisiert. Viele Kameraden wurden eingezogen." },

        { nur_Textabschnitte: "Nach dem Bombenangriff auf Leipzig am 04.12.1943 war auch die Belgershainer Feuerwehr im Einsatz." },

        { nur_Textabschnitte: "1951 entstand im Rittergutsgebäude durch viele freiwillige Arbeitsstunden ein neuer Standort." },

        { nur_Textabschnitte: "Anfang der 1960er-Jahre bildete sich eine Frauengruppe innerhalb der Feuerwehr." },

        { nur_Textabschnitte: "1962 wurde ein Phäno aus NVA-Beständen beschafft." },

        { nur_Textabschnitte: "1967 wurde der 40. Jahrestag mit Umzug und Vorführungen gefeiert." },

        { nur_Textabschnitte: "1972 erhielt die Feuerwehr das Löschfahrzeug Robur LO-LF8." },

        { nur_Textabschnitte: "1990 wurde die Feuerwehr in den Deutschen Feuerwehrverband aufgenommen." },

        { nur_Textabschnitte: "1995 gründete sich eine Jugendgruppe." },

        { nur_Textabschnitte: "1999 erfolgte die Grundsteinlegung für ein neues Gerätehaus." },

        { nur_Textabschnitte: "2001 wurde das neue Gerätehaus übergeben." },

        { nur_Textabschnitte: "2005 wurde das 10-jährige Bestehen der Jugendgruppe gefeiert." },

        { nur_Textabschnitte: "2008 wurde das neue LF 10/6 in Dienst gestellt." },

        { nur_Textabschnitte: "Eine Delegation reiste nach Giengen an der Brenz zur Fahrzeugübernahme." },

        { nur_Textabschnitte: "2009 fand erstmals ein Tag der offenen Tür statt." },

        { nur_Textabschnitte: "2010 wurde das 15-jährige Jubiläum der Jugendfeuerwehr gefeiert." },

        { nur_Textabschnitte: "2012 wurde der Hof hinter dem Gerätehaus neu gestaltet." },

        { nur_Textabschnitte: "Das 85-jährige Jubiläum wurde mit der ganzen Gemeinde gefeiert." }
      ]
    });

    await single_type_fixture_laden('api::kontakt.kontakt', {
      Name: 'Freiwillige Feuerwehr Belgershain',
      Telefon: '034347 / 81637',
      E_Mail: 'ffwbelgershain@web.de',

      Adresse: `Freiwillige Feuerwehr Belgershain
                Oberdorf 18A
                04683 Belgershain
                Deutschland`,

      Oeffnungszeiten: 'Mo–Fr: 18:00–20:00 Uhr',

      Kontaktpersonen: [
        { Name: 'Sven Weisbrich', role: 'Gemeindewehrleiter' },
        { Name: 'Michael Freitag', role: 'Ortswehrleiter' },
        { Name: 'John-Philipp Geyer', role: 'Stellv. Ortswehrleiter' },
        { Name: 'Marco Hanickel', role: 'Stellv. Ortswehrleiter' },

        { Name: 'Torsten Lehmann', role: 'Jugendwart' },
        { Name: 'Adrian Wiesner', role: 'Stellv. Jugendwart' },
      ],

      socialLinks: [
        { platform: 'Facebook', url: 'https://www.facebook.com/pages/Feuerwehr%20Belgershain/136902116967799/' },
        { platform: 'Instagram', url: 'https://www.instagram.com/feuerwehr_belgershain/' },
      ],

      mapEmbed:
        '<iframe src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d2497.996306907943!2d12.5537623!3d51.2375629!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47a6fd8a50bd3e37%3A0x80da18d5701be59e!2sFeuerwehr%20Belgershain!5e0!3m2!1sde!2sde!4v1772144719422!5m2!1sde!2sde" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>',

      note: '<p>Termine nach Vereinbarung.</p>',
    })

    await single_type_fixture_laden("api::homepage.homepage", {
      headline: "Herzlich Willkommen",
      intro:
        "Wir sind rund um die Uhr einsatzbereit – für Sicherheit, Hilfe und Zusammenhalt in unserer Gemeinde. Ob Brand, Unfall oder Unwetter: Unsere Einsatzkräfte sind schnell vor Ort. Informiere dich über unsere Einsätze, Veranstaltungen und wie du uns unterstützen kannst.",

      aboutTitle: "Über die Feuerwehr Belgershain",
      aboutText:
        "Die Freiwillige Feuerwehr Belgershain ist ein wichtiger Teil des Gemeindelebens. Unsere aktiven Kameradinnen und Kameraden leisten ehrenamtlich Hilfe in Notlagen – professionell ausgebildet und mit moderner Technik. Neben dem Einsatzdienst engagieren wir uns in der Ausbildung, Jugendarbeit und im Katastrophenschutz.",
      aboutText_2:
        "Gemeinschaft wird bei uns großgeschrieben: Wir trainieren regelmäßig, pflegen die Kameradschaft und sind bei Veranstaltungen im Ort präsent. Du möchtest mitmachen? Ob aktiv, Jugendfeuerwehr oder als Unterstützerverein – wir freuen uns über jede helfende Hand.",

      jubilaeumTermin: "2027-08-27T10:00:00.000Z",

      countdownTitel: "Countdown zum 100 Jährigen Jubiläum",
      countdownText:
        "Wir feiern bald ein ganz besonderes Jubiläum: 100 Jahre Freiwillige Feuerwehr Belgershain! Der Countdown läuft – wir freuen uns darauf, diesen Meilenstein gemeinsam zu feiern. Veranstaltung Infos zu Programm, Zeiten und Highlights veröffentlichen wir rechtzeitig hier auf der Website und über unsere Kanäle.",
      countdownTodayText:
        "Heute feiern wir 100 Jahre Freiwillige Feuerwehr Belgershain! Danke an alle Kameradinnen und Kameraden – früher und heute – sowie an unsere Familien, Unterstützer, Sponsoren und die Gemeinde. Kommt vorbei, feiert mit uns und erlebt einen Tag voller Gemeinschaft, Dankbarkeit und Feuerwehr zum Anfassen.",

      historyTitle: "Ein kurzer Blick in unsere Geschichte",
      historyText:
        "Seit vielen Jahrzehnten ist die Freiwillige Feuerwehr Belgershain für die Sicherheit der Bevölkerung im Einsatz. Aus kleinen Anfängen hat sich eine moderne Wehr entwickelt – getragen vom Ehrenamt, der Ausbildung und dem starken Zusammenhalt im Ort. Tradition und Fortschritt gehören bei uns zusammen: Wir bewahren Bewährtes und entwickeln uns stetig weiter.",

      supportTitle: "möglicher Support Titel",
      supportText: "möglicher Support Text",

      donationTitle: "Spenden",
      donationText:
        "Du möchtest unsere Arbeit unterstützen? Jeder Beitrag hilft – z. B. für Ausbildungsmaterial, Jugendarbeit oder zusätzliche Ausrüstung. Spenden geht ganz einfach per QR Code oder über den Förderverein. Vielen Dank für deine Unterstützung!",
      donationUrl: "https://www.paypal.com/paypalme/LeonMauersberger",

      sponsorCarouselAutoplay: true,
      sponsorCarouselInterval: 5000,

      // Wiederholbare Komponente "Sponsoren"
      Sponsoren: [
        {
          Name: "Sponsor A",
          url: "meine-webseite.de",
          description: "Wir sind der größte Spender.",
        },
        {
          Name: "Sponsor B",
          url: "deine-webseite.de",
          description: "kleine Hilfe für die Feuerwehr",
        },
      ],

      // Wiederholbare Komponente "Spender"
      Spender: [
        { Name: "Spender A", Hinweis: "anonym" },
        { Name: "Spender B", Hinweis: "Gemeinde Belgershain" },
        { Name: "Spender C", Hinweis: "Eine Spende für die Entwickler." },
        { Name: "Spender D", Hinweis: "Eine Spende für die 100 Jahre Feier." },
      ],
    })

    // Terminplan 2026 mit halbjährigen Dienstplänen der Aktiven und den Veranstaltungen
    if ((await strapi.db.query('api::terminplan.terminplan').count()) === 0) {
      console.log('INFO: api::terminplan.terminplan geladen.');
      const terminplan = await dokument_anlegen('api::terminplan.terminplan', { Jahr: '2026' });

      const hinweistext_aktive = `- Die Termine und Arbeitseinsätze beginnen generell 18:30 Uhr und enden 20:45 Uhr!
- Verhinderungen sind dem Durchführenden bzw. Wehrleiter rechtzeitig bekannt zu geben.
- Auf Grundlage der FwDV2 und des SächsBRKG muss jeder jährlich an mind. 40 Ausbildungsstunden (mind. 14 Dienste) teilnehmen.
- Der Dienstführende hat das Dienstbuch (FWportal) zu führen und für Sauberkeit und Ordnung im Gerätehaus zu sorgen.
- Änderungen werden rechtzeitig bekannt gegeben.
- Dienstsport: jeden Samstag von 14:30 – 16:30 Uhr in der Turnhalle.
- Der Termin für die Feuerwehrbusfahrt wird separat bekannt gegeben.`;

      await dokument_anlegen('api::dienstplan-aktive.dienstplan-aktive', {
        Bezeichnung: '1. Halbjahr 2026',
        Gueltig_von: '2026-01-01',
        Gueltig_bis: '2026-06-30',
        Hinweistext: hinweistext_aktive,
        Wehrleiter: 'Freitag, M.',
        Gemeindewehrleiter: 'Reuter-Maneck, M.',
        Bürgermeister: 'Mai, G.',
        Terminplan: terminplan,
        Eintraege: [
          { Tag:'Freitag', Datum:'2026-01-09', Thema:'Eisrettung / Knotenkunde', Verantwortlicher:'Ausbilder A', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Freitag', Datum:'2026-01-23', Thema:'Gefahren an der Einsatzstelle / Lageerkundung', Verantwortlicher:'Ausbilder B', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Freitag', Datum:'2026-02-06', Thema:'FwDV3 Theorie – Einheiten im Lösch- und TH-Einsatz', Verantwortlicher:'Ausbilder C', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Freitag', Datum:'2026-02-20', Thema:'OTS / Brandmeldeanlage', Verantwortlicher:'Ausbilder D', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Samstag', Datum:'2026-02-21', Thema:'Kettensägenausbildung / Greifzug', Verantwortlicher:'Ausbilder E', Von:'09:00:00.000', Bis:'15:00:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Freitag', Datum:'2026-03-06', Thema:'Funkausbildung / Fahrzeugkunde', Verantwortlicher:'Ausbilder F', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Freitag', Datum:'2026-03-20', Thema:'Sicherheitsbelehrung', Verantwortlicher:'Ausbilder G', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'wichtiger Dienst/Sicherheitsbelehrung', Intern:true },
          { Tag:'Freitag', Datum:'2026-03-27', Thema:'Arbeitseinsatz', Verantwortlicher:'Team', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Arbeitseinsatz', Intern:true },
          { Tag:'Mittwoch', Datum:'2026-04-01', Thema:'Grundtätigkeiten Schlauch- / Knotenkunde', Verantwortlicher:'Ausbilder H', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Freitag', Datum:'2026-04-17', Thema:'Bahneinsätze', Verantwortlicher:'Externer Dozent', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Freitag', Datum:'2026-04-30', Thema:'Gefährliche Stoffe / Ölschadensbekämpfung', Verantwortlicher:'Ausbilder I', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Freitag', Datum:'2026-05-15', Thema:'FwDV3 Routine – Löscheinsatz', Verantwortlicher:'Ausbilder J', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Freitag', Datum:'2026-05-29', Thema:'Feuerwehrrallye Ausbildung', Verantwortlicher:'Ausbilder K', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Freitag', Datum:'2026-06-05', Thema:'Arbeitseinsatz', Verantwortlicher:'Team', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Arbeitseinsatz', Intern:true },
          { Tag:'Freitag', Datum:'2026-06-12', Thema:'Lange Wegstrecke', Verantwortlicher:'Ausbilder L', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Freitag', Datum:'2026-06-26', Thema:'Vegetationsbrandbekämpfung', Verantwortlicher:'Ausbilder M', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true }
        ],
      });

      await dokument_anlegen('api::dienstplan-aktive.dienstplan-aktive', {
        Bezeichnung: '2. Halbjahr 2026',
        Gueltig_von: '2026-07-01',
        Gueltig_bis: '2026-12-31',
        Hinweistext: hinweistext_aktive,
        Wehrleiter: 'Freitag, M.',
        Gemeindewehrleiter: 'Reuter-Maneck, M.',
        Bürgermeister: 'Mai, G.',
        Terminplan: terminplan,
        Eintraege: [
          { Tag:'Freitag', Datum:'2026-07-10', Thema:'FwDV10 Leitern / Rettung Höhe-Tiefe', Verantwortlicher:'Ausbilder N', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Freitag', Datum:'2026-07-24', Thema:'FwDV3 Löscheinsatz', Verantwortlicher:'Ausbilder O', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Freitag', Datum:'2026-08-07', Thema:'FwDV3 TH-Einsatz', Verantwortlicher:'Ausbilder P', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Freitag', Datum:'2026-08-21', Thema:'Retten / Selbstretten / Knoten', Verantwortlicher:'Ausbilder Q', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Freitag', Datum:'2026-08-28', Thema:'Arbeitseinsatz', Verantwortlicher:'Team', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Arbeitseinsatz', Intern:true },
          { Tag:'Freitag', Datum:'2026-09-04', Thema:'Ventilation / Strahlrohrtraining', Verantwortlicher:'Ausbilder R', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Freitag', Datum:'2026-09-18', Thema:'Wasserführende Armaturen', Verantwortlicher:'Ausbilder S', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Freitag', Datum:'2026-10-02', Thema:'Objektkunde', Verantwortlicher:'Ausbilder T', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Freitag', Datum:'2026-10-16', Thema:'FwDV7 Atemschutz', Verantwortlicher:'Ausbilder U', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Freitag', Datum:'2026-10-30', Thema:'Notöffnen Türen / Fenster', Verantwortlicher:'Ausbilder V', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Freitag', Datum:'2026-11-06', Thema:'Arbeitseinsatz', Verantwortlicher:'Team', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Arbeitseinsatz', Intern:true },
          { Tag:'Freitag', Datum:'2026-11-27', Thema:'Ausleuchten der Einsatzstelle', Verantwortlicher:'Ausbilder W', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Freitag', Datum:'2026-12-11', Thema:'Erste Hilfe', Verantwortlicher:'Ausbilder X', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Weiterbildung', Intern:true },
          { Tag:'Montag', Datum:'2026-12-28', Thema:'Pflege PSA / Gerätehaus', Verantwortlicher:'Ausbilder Y', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Dienst', Intern:true }
        ],
      });

      await dokument_anlegen('api::veranstaltung.veranstaltung', {
        Bezeichnung: 'Veranstaltungen 2026',
        Terminplan: terminplan,
        Eintraege: [
          { Tag:'Samstag', Datum:'2026-01-17', Thema:'Winterfeuer', Verantwortlicher:'Team', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Veranstaltung', Intern:false },
          { Tag:'Samstag', Datum:'2026-02-28', Thema:'Jahreshauptversammlung', Verantwortlicher:'Team', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Veranstaltung', Intern:false },
          { Tag:'Samstag', Datum:'2026-04-04', Thema:'Atemschutzunterweisung & Osterspaziergang / Osterfeuer', Verantwortlicher:'Team', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Veranstaltung', Intern:false },
          { Tag:'Samstag', Datum:'2026-06-06', Thema:'Tag der offenen Tür', Verantwortlicher:'Team', Von:'10:00:00.000', Bis:'16:00:00.000', Termintyp:'Veranstaltung', Intern:false },
          { Tag:'Freitag', Datum:'2026-11-13', Thema:'Martinsumzug', Verantwortlicher:'Team', Von:'18:30:00.000', Bis:'20:45:00.000', Termintyp:'Veranstaltung', Intern:false },
          { Tag:'Samstag', Datum:'2026-12-12', Thema:'Weihnachtsfeier', Verantwortlicher:'Team', Von:'18:30:00.000', Bis:'22:00:00.000', Termintyp:'Veranstaltung', Intern:false }
        ],
      });
    }

    await single_type_fixture_laden('api::terminplanfarbschema.terminplanfarbschema', {
      Farbschema: [
        {
          Termintyp: 'Dienst',
          Farbe: '#d9e8ff'
        },
        {
          Termintyp: 'Arbeitseinsatz',
          Farbe: '#ffe4b5'
        },
        {
          Termintyp: 'Weiterbildung',
          Farbe: '#e6f7ff'
        },
        {
          Termintyp: 'Veranstaltung',
          Farbe: '#edf700'
        },
        {
          Termintyp: 'wichtiger Dienst/Sicherheitsbelehrung',
          Farbe: '#ffd6d6'
        }
      ]
    });
  },
}; 
/* v8 ignore stop */