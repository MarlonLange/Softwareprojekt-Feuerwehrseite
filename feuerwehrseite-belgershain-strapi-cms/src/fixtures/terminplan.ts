/**
 * Default-Daten für den Terminplan (ein Eintrag pro Jahr) und das Terminplan-Farbschema.
 *
 * Ein Terminplan besteht aus:
 *  - Dienstplan Aktive (ganzes Jahr)
 *  - Dienstplan Jugend (1. und 2. Halbjahr)
 *  - Termine Förderverein (1. und 2. Halbjahr)
 *  - Veranstaltungen (ganzes Jahr)
 */

export type Wochentag =
  | 'Montag'
  | 'Dienstag'
  | 'Mittwoch'
  | 'Donnerstag'
  | 'Freitag'
  | 'Samstag'
  | 'Sonntag';

export type Termintyp =
  | 'Dienst'
  | 'Arbeitseinsatz'
  | 'Weiterbildung'
  | 'Veranstaltung'
  | 'wichtiger Dienst/Sicherheitsbelehrung'
  | 'Vereinstreffen';

export interface Termineintrag {
  Tag: Wochentag;
  Datum: string;
  Thema: string;
  Verantwortlicher?: string;
  Von: string;
  Bis: string;
  Termintyp: Termintyp;
  Intern: boolean;
  Ort?: string;
}

export interface DienstplanAktive {
  Wehrleiter: string;
  Gemeindewehrleiter: string;
  Bürgermeister: string;
  Hinweistext: string;
  Termineintrag: Termineintrag[];
}

export interface DienstplanJugend {
  Jugendwart: string;
  JugendwartFunktion: string;
  JugendwartTelefon: string;
  Wehrleiter: string;
  Bürgermeister: string;
  Beginn: string;
  Treffpunkt: string;
  Hinweistext: string;
  Schlusstext: string;
  E_Mail: string;
  Termineintrag: Termineintrag[];
}

export interface TermineFoerderverein {
  Hinweistext: string;
  E_Mail: string;
  Termineintrag: Termineintrag[];
}

export interface Terminplan {
  Jahr: string;
  DienstplanAktive: DienstplanAktive;
  DienstplanJugendHalbjahr1: DienstplanJugend;
  DienstplanJugendHalbjahr2: DienstplanJugend;
  FoerdervereinHalbjahr1: TermineFoerderverein;
  FoerdervereinHalbjahr2: TermineFoerderverein;
  Veranstaltungen: Termineintrag[];
}

const ORT_GERAETEHAUS = 'Gerätehaus der FFW Belgershain';

// ---------------------------------------------------------------------------
// Dienstplan Aktive
// ---------------------------------------------------------------------------

/** Ein regulärer Dienst der Aktiven (18:30 – 20:45 Uhr, intern). */
function aktiv(
  Tag: Wochentag,
  Datum: string,
  Thema: string,
  Verantwortlicher: string,
  Termintyp: Termintyp = 'Weiterbildung',
  Von = '18:30:00.000',
  Bis = '20:45:00.000'
): Termineintrag {
  return { Tag, Datum, Thema, Verantwortlicher, Von, Bis, Termintyp, Intern: true };
}

export const dienstplanAktiveDefault: DienstplanAktive = {
  Wehrleiter: 'Freitag, M.',
  Gemeindewehrleiter: 'Reuter-Maneck, M.',
  Bürgermeister: 'Mai, G.',
  Hinweistext: `- Die Termine und Arbeitseinsätze beginnen generell 18:30 Uhr und enden 20:45 Uhr!
- Verhinderungen sind dem Durchführenden bzw. Wehrleiter rechtzeitig bekannt zu geben.
- Auf Grundlage der FwDV2 und des SächsBRKG muss jeder jährlich an mind. 40 Ausbildungsstunden (mind. 14 Dienste) teilnehmen.
- Der Dienstführende hat das Dienstbuch (FWportal) zu führen und für Sauberkeit und Ordnung im Gerätehaus zu sorgen.
- Änderungen werden rechtzeitig bekannt gegeben.
- Dienstsport: jeden Samstag von 14:30 – 16:30 Uhr in der Turnhalle.
- Der Termin für die Feuerwehrbusfahrt wird separat bekannt gegeben.`,
  Termineintrag: [
    aktiv('Freitag', '2026-01-09', 'Eisrettung / Knotenkunde', 'Ausbilder A'),
    aktiv('Freitag', '2026-01-23', 'Gefahren an der Einsatzstelle / Lageerkundung', 'Ausbilder B'),

    aktiv('Freitag', '2026-02-06', 'FwDV3 Theorie – Einheiten im Lösch- und TH-Einsatz', 'Ausbilder C'),
    aktiv('Freitag', '2026-02-20', 'OTS / Brandmeldeanlage', 'Ausbilder D'),
    aktiv('Samstag', '2026-02-21', 'Kettensägenausbildung / Greifzug', 'Ausbilder E', 'Weiterbildung', '09:00:00.000', '15:00:00.000'),

    aktiv('Freitag', '2026-03-06', 'Funkausbildung / Fahrzeugkunde', 'Ausbilder F'),
    aktiv('Freitag', '2026-03-20', 'Sicherheitsbelehrung', 'Ausbilder G', 'wichtiger Dienst/Sicherheitsbelehrung'),
    aktiv('Freitag', '2026-03-27', 'Arbeitseinsatz', 'Team', 'Arbeitseinsatz'),

    aktiv('Mittwoch', '2026-04-01', 'Grundtätigkeiten Schlauch- / Knotenkunde', 'Ausbilder H'),
    aktiv('Samstag', '2026-04-04', 'Atemschutzunterweisung', 'Team'),
    aktiv('Freitag', '2026-04-17', 'Bahneinsätze', 'Externer Dozent'),
    aktiv('Donnerstag', '2026-04-30', 'Gefährliche Stoffe / Ölschadensbekämpfung', 'Ausbilder I'),

    aktiv('Freitag', '2026-05-15', 'FwDV3 Routine – Löscheinsatz', 'Ausbilder J'),
    aktiv('Freitag', '2026-05-29', 'Feuerwehrrallye Ausbildung', 'Ausbilder K'),

    aktiv('Freitag', '2026-06-05', 'Arbeitseinsatz', 'Team', 'Arbeitseinsatz'),
    aktiv('Freitag', '2026-06-12', 'Lange Wegstrecke', 'Ausbilder L'),
    aktiv('Freitag', '2026-06-26', 'Vegetationsbrandbekämpfung', 'Ausbilder M'),

    aktiv('Freitag', '2026-07-10', 'FwDV10 Leitern / Rettung Höhe-Tiefe', 'Ausbilder N'),
    aktiv('Freitag', '2026-07-24', 'FwDV3 Löscheinsatz', 'Ausbilder O'),

    aktiv('Freitag', '2026-08-07', 'FwDV3 TH-Einsatz', 'Ausbilder P'),
    aktiv('Freitag', '2026-08-21', 'Retten / Selbstretten / Knoten', 'Ausbilder Q'),
    aktiv('Freitag', '2026-08-28', 'Arbeitseinsatz', 'Team', 'Arbeitseinsatz'),

    aktiv('Freitag', '2026-09-04', 'Ventilation / Strahlrohrtraining', 'Ausbilder R'),
    aktiv('Freitag', '2026-09-18', 'Wasserführende Armaturen', 'Ausbilder S'),

    aktiv('Freitag', '2026-10-02', 'Objektkunde', 'Ausbilder T'),
    aktiv('Freitag', '2026-10-16', 'FwDV7 Atemschutz', 'Ausbilder U'),
    aktiv('Freitag', '2026-10-30', 'Notöffnen Türen / Fenster', 'Ausbilder V'),

    aktiv('Freitag', '2026-11-06', 'Arbeitseinsatz', 'Team', 'Arbeitseinsatz'),
    aktiv('Freitag', '2026-11-27', 'Ausleuchten der Einsatzstelle', 'Ausbilder W'),

    aktiv('Freitag', '2026-12-11', 'Erste Hilfe', 'Ausbilder X'),
    aktiv('Montag', '2026-12-28', 'Pflege PSA / Gerätehaus', 'Ausbilder Y', 'Dienst'),
  ],
};

// ---------------------------------------------------------------------------
// Veranstaltungen (ganzes Jahr, öffentlich)
// ---------------------------------------------------------------------------

function veranstaltung(
  Tag: Wochentag,
  Datum: string,
  Thema: string,
  Von = '18:30:00.000',
  Bis = '20:45:00.000'
): Termineintrag {
  return { Tag, Datum, Thema, Verantwortlicher: 'Team', Von, Bis, Termintyp: 'Veranstaltung', Intern: false };
}

export const veranstaltungenDefault: Termineintrag[] = [
  veranstaltung('Samstag', '2026-01-17', 'Weihnachtsbaumverbrennen'),
  veranstaltung('Samstag', '2026-02-28', 'Jahreshauptversammlung'),
  veranstaltung('Samstag', '2026-04-04', 'Osterfeuer'),
  veranstaltung('Samstag', '2026-06-06', 'Tag der offenen Tür', '10:00:00.000', '16:00:00.000'),
  veranstaltung('Freitag', '2026-11-13', 'Martinsumzug'),
  veranstaltung('Samstag', '2026-12-12', 'Weihnachtsfeier', '18:30:00.000', '22:00:00.000'),
];

// ---------------------------------------------------------------------------
// Dienstplan Jugend (Halbjahre)
// ---------------------------------------------------------------------------

/** Kopfdaten eines Jugend-Dienstplans (entspricht den Defaults der Komponente). */
const jugendKopf: Omit<DienstplanJugend, 'Termineintrag'> = {
  Jugendwart: 'Anja Heuschkel',
  JugendwartFunktion: 'Jugendfeuerwehrwartin',
  JugendwartTelefon: '0176 84 32 50 78',
  Wehrleiter: 'Michael Freitag',
  Bürgermeister: 'Guido Mai',
  Beginn: '16:00:00.000',
  Treffpunkt: ORT_GERAETEHAUS,
  Hinweistext:
    'Damit wir euch nicht vermissen, gebt uns bitte rechtzeitig Bescheid, falls ihr nicht am Dienst teilnehmen könnt! Eine Nachricht in der WhatsApp-Gruppe reicht aus.',
  Schlusstext: 'Wir freuen uns auf euch!!',
  E_Mail: 'jfwbelgershain@gmail.com',
};

/** Ein Dienst der Jugendfeuerwehr (16:00 – 18:00 Uhr im Gerätehaus). */
function jugend(Tag: Wochentag, Datum: string, Thema: string, Termintyp: Termintyp = 'Dienst'): Termineintrag {
  return {
    Tag,
    Datum,
    Thema,
    Verantwortlicher: 'Jugendfeuerwehrwart',
    Von: '16:00:00.000',
    Bis: '18:00:00.000',
    Termintyp,
    Intern: false,
    Ort: ORT_GERAETEHAUS,
  };
}

export const dienstplanJugendHalbjahr1Default: DienstplanJugend = {
  ...jugendKopf,
  Termineintrag: [],
};

export const dienstplanJugendHalbjahr2Default: DienstplanJugend = {
  ...jugendKopf,
  Termineintrag: [
    jugend('Freitag', '2026-08-21', 'Einkleidung / FwDV 3 Wasserabgabe (Wasserspiele)'),
    jugend('Freitag', '2026-09-11', 'FwDV 3 Löschangriff', 'Weiterbildung'),
    jugend('Freitag', '2026-09-18', 'FwDV 3 Löschangriff'),
    jugend('Freitag', '2026-10-02', 'Feuerwehrsport'),
    jugend('Freitag', '2026-10-16', 'Besuch Drohnenstaffel', 'Weiterbildung'),
    jugend('Freitag', '2026-10-30', 'Brennen und Löschen, Kleinlöschgeräte'),
    jugend('Freitag', '2026-11-13', 'Martinsumzug', 'Veranstaltung'),
    jugend('Freitag', '2026-11-27', 'Technische Hilfe'),
    jugend('Freitag', '2026-12-11', 'Jahresabschluss'),
    jugend('Freitag', '2027-01-08', 'Sicherheitsbelehrung / Erste Hilfe', 'wichtiger Dienst/Sicherheitsbelehrung'),
  ],
};

// ---------------------------------------------------------------------------
// Termine Förderverein (Halbjahre)
// ---------------------------------------------------------------------------

const foerdervereinKopf: Omit<TermineFoerderverein, 'Termineintrag'> = {
  Hinweistext:
    'Zu Änderungen kann es kommen, wir informieren euch über unsere WhatsApp Gruppe.\nVereinstreffen finden ab 18:00 Uhr im Gerätehaus der FFW Belgershain statt.',
  E_Mail: 'fwv.belgershain@gmail.com',
};

function vereinstreffen(Tag: Wochentag, Datum: string): Termineintrag {
  return {
    Tag,
    Datum,
    Thema: 'Vereinstreffen',
    Verantwortlicher: 'Förderverein',
    Von: '18:00:00.000',
    Bis: '20:00:00.000',
    Termintyp: 'Vereinstreffen',
    Intern: false,
    Ort: ORT_GERAETEHAUS,
  };
}

function foerdervereinVeranstaltung(Tag: Wochentag, Datum: string, Thema: string): Termineintrag {
  return { ...veranstaltung(Tag, Datum, Thema), Verantwortlicher: 'Förderverein' };
}

export const foerdervereinHalbjahr1Default: TermineFoerderverein = {
  ...foerdervereinKopf,
  Termineintrag: [
    foerdervereinVeranstaltung('Samstag', '2026-01-17', 'Weihnachtsbaumverbrennen'),
    vereinstreffen('Donnerstag', '2026-01-29'),
    vereinstreffen('Donnerstag', '2026-02-26'),
    vereinstreffen('Donnerstag', '2026-03-26'),
    foerdervereinVeranstaltung('Samstag', '2026-04-04', 'Osterfeuer'),
    vereinstreffen('Donnerstag', '2026-05-28'),
    vereinstreffen('Donnerstag', '2026-06-25'),
    vereinstreffen('Donnerstag', '2026-07-23'),
  ],
};

export const foerdervereinHalbjahr2Default: TermineFoerderverein = {
  ...foerdervereinKopf,
  Termineintrag: [],
};

// ---------------------------------------------------------------------------
// Terminplan + Farbschema
// ---------------------------------------------------------------------------

export const terminplanDefault: Terminplan = {
  Jahr: '2026',
  DienstplanAktive: dienstplanAktiveDefault,
  DienstplanJugendHalbjahr1: dienstplanJugendHalbjahr1Default,
  DienstplanJugendHalbjahr2: dienstplanJugendHalbjahr2Default,
  FoerdervereinHalbjahr1: foerdervereinHalbjahr1Default,
  FoerdervereinHalbjahr2: foerdervereinHalbjahr2Default,
  Veranstaltungen: veranstaltungenDefault,
};

export const terminplanFarbschemaDefault: { Farbschema: { Termintyp: Termintyp; Farbe: string }[] } = {
  Farbschema: [
    { Termintyp: 'Dienst', Farbe: '#d9e8ff' },
    { Termintyp: 'Arbeitseinsatz', Farbe: '#ffe4b5' },
    { Termintyp: 'Weiterbildung', Farbe: '#e6f7ff' },
    { Termintyp: 'Veranstaltung', Farbe: '#edf700' },
    { Termintyp: 'wichtiger Dienst/Sicherheitsbelehrung', Farbe: '#ffd6d6' },
    { Termintyp: 'Vereinstreffen', Farbe: '#e2f0d9' },
  ],
};
