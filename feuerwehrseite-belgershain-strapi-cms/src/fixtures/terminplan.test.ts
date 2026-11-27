import { describe, it, expect } from 'vitest';
import termineintragSchema from '../components/komponenten/termineintrag.json';
import farbschemaSchema from '../components/komponenten/farbschema.json';
import {
  terminplanDefault,
  terminplanFarbschemaDefault,
  type Termineintrag,
} from './terminplan';

const WOCHENTAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

function wochentagVon(isoDatum: string): string {
  const [y, m, d] = isoDatum.split('-').map(Number);
  return WOCHENTAGE[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

const bereiche: Record<string, Termineintrag[]> = {
  DienstplanAktive: terminplanDefault.DienstplanAktive.Termineintrag,
  DienstplanJugendHalbjahr1: terminplanDefault.DienstplanJugendHalbjahr1.Termineintrag,
  DienstplanJugendHalbjahr2: terminplanDefault.DienstplanJugendHalbjahr2.Termineintrag,
  FoerdervereinHalbjahr1: terminplanDefault.FoerdervereinHalbjahr1.Termineintrag,
  FoerdervereinHalbjahr2: terminplanDefault.FoerdervereinHalbjahr2.Termineintrag,
  Veranstaltungen: terminplanDefault.Veranstaltungen,
};

const alleEintraege = Object.values(bereiche).flat();

describe('Terminplan Default-Daten', () => {
  it('gilt für ein Jahr und enthält alle vier Bereiche (Jugend und Förderverein je Halbjahr).', () => {
    expect(terminplanDefault.Jahr).toBe('2026');
    expect(Object.keys(terminplanDefault).sort()).toEqual(
      [
        'Jahr',
        'DienstplanAktive',
        'DienstplanJugendHalbjahr1',
        'DienstplanJugendHalbjahr2',
        'FoerdervereinHalbjahr1',
        'FoerdervereinHalbjahr2',
        'Veranstaltungen',
      ].sort()
    );
  });

  it('Dienstplan Aktive enthält Leitung, Hinweistext und Dienste über das ganze Jahr.', () => {
    const aktive = terminplanDefault.DienstplanAktive;
    expect(aktive.Wehrleiter).toBe('Freitag, M.');
    expect(aktive.Gemeindewehrleiter).toBe('Reuter-Maneck, M.');
    expect(aktive.Bürgermeister).toBe('Mai, G.');
    expect(aktive.Hinweistext).toContain('18:30 Uhr');

    const monate = new Set(aktive.Termineintrag.map((e) => e.Datum.slice(0, 7)));
    expect(monate.size).toBe(12);
    expect(aktive.Termineintrag.every((e) => e.Datum.startsWith('2026-'))).toBe(true);
    expect(aktive.Termineintrag.some((e) => e.Termintyp === 'Veranstaltung')).toBe(false);
  });

  it('Veranstaltungen sind öffentliche Termine vom Typ Veranstaltung.', () => {
    const v = terminplanDefault.Veranstaltungen;
    expect(v.map((e) => e.Thema)).toEqual([
      'Weihnachtsbaumverbrennen',
      'Jahreshauptversammlung',
      'Osterfeuer',
      'Tag der offenen Tür',
      'Martinsumzug',
      'Weihnachtsfeier',
    ]);
    expect(v.every((e) => e.Termintyp === 'Veranstaltung' && e.Intern === false)).toBe(true);
  });

  it('Dienstplan Jugend 2. Halbjahr entspricht dem Aushang der Jugendfeuerwehr.', () => {
    const jugend = terminplanDefault.DienstplanJugendHalbjahr2;
    expect(jugend).toMatchObject({
      Jugendwart: 'Anja Heuschkel',
      JugendwartFunktion: 'Jugendfeuerwehrwartin',
      JugendwartTelefon: '0176 84 32 50 78',
      Wehrleiter: 'Michael Freitag',
      Bürgermeister: 'Guido Mai',
      Beginn: '16:00:00.000',
      Treffpunkt: 'Gerätehaus der FFW Belgershain',
      E_Mail: 'jfwbelgershain@gmail.com',
    });
    expect(jugend.Termineintrag.map((e) => [e.Datum, e.Thema])).toEqual([
      ['2026-08-21', 'Einkleidung / FwDV 3 Wasserabgabe (Wasserspiele)'],
      ['2026-09-11', 'FwDV 3 Löschangriff'],
      ['2026-09-18', 'FwDV 3 Löschangriff'],
      ['2026-10-02', 'Feuerwehrsport'],
      ['2026-10-16', 'Besuch Drohnenstaffel'],
      ['2026-10-30', 'Brennen und Löschen, Kleinlöschgeräte'],
      ['2026-11-13', 'Martinsumzug'],
      ['2026-11-27', 'Technische Hilfe'],
      ['2026-12-11', 'Jahresabschluss'],
      ['2027-01-08', 'Sicherheitsbelehrung / Erste Hilfe'],
    ]);
    expect(jugend.Termineintrag.every((e) => e.Von === jugend.Beginn)).toBe(true);
  });

  it('Dienstplan Jugend 1. Halbjahr hat die Kopfdaten, aber noch keine Termine.', () => {
    const jugend = terminplanDefault.DienstplanJugendHalbjahr1;
    expect(jugend.Jugendwart).toBe('Anja Heuschkel');
    expect(jugend.Beginn).toBe('16:00:00.000');
    expect(jugend.Termineintrag).toEqual([]);
  });

  it('Termine Förderverein 1. Halbjahr entsprechen dem Terminplan des Fördervereins.', () => {
    const fv = terminplanDefault.FoerdervereinHalbjahr1;
    expect(fv.E_Mail).toBe('fwv.belgershain@gmail.com');
    expect(fv.Hinweistext).toContain('Vereinstreffen finden ab 18:00 Uhr');
    expect(fv.Termineintrag.map((e) => [e.Datum, e.Thema])).toEqual([
      ['2026-01-17', 'Weihnachtsbaumverbrennen'],
      ['2026-01-29', 'Vereinstreffen'],
      ['2026-02-26', 'Vereinstreffen'],
      ['2026-03-26', 'Vereinstreffen'],
      ['2026-04-04', 'Osterfeuer'],
      ['2026-05-28', 'Vereinstreffen'],
      ['2026-06-25', 'Vereinstreffen'],
      ['2026-07-23', 'Vereinstreffen'],
    ]);
    const treffen = fv.Termineintrag.filter((e) => e.Thema === 'Vereinstreffen');
    expect(treffen.every((e) => e.Von === '18:00:00.000' && e.Termintyp === 'Vereinstreffen')).toBe(true);
  });

  it('Termine Förderverein 2. Halbjahr hat die Kopfdaten, aber noch keine Termine.', () => {
    expect(terminplanDefault.FoerdervereinHalbjahr2.E_Mail).toBe('fwv.belgershain@gmail.com');
    expect(terminplanDefault.FoerdervereinHalbjahr2.Termineintrag).toEqual([]);
  });

  it('Halbjahres-Termine liegen im richtigen Halbjahr.', () => {
    const monat = (e: Termineintrag) => Number(e.Datum.slice(5, 7));
    const jahr = (e: Termineintrag) => e.Datum.slice(0, 4);

    for (const e of [
      ...terminplanDefault.DienstplanJugendHalbjahr1.Termineintrag,
      ...terminplanDefault.FoerdervereinHalbjahr1.Termineintrag,
    ]) {
      expect(jahr(e)).toBe('2026');
      expect(monat(e)).toBeLessThanOrEqual(7);
    }

    // 2. Halbjahr: ab August bis einschließlich Januar des Folgejahres
    for (const e of [
      ...terminplanDefault.DienstplanJugendHalbjahr2.Termineintrag,
      ...terminplanDefault.FoerdervereinHalbjahr2.Termineintrag,
    ]) {
      const ok = (jahr(e) === '2026' && monat(e) >= 7) || (jahr(e) === '2027' && monat(e) === 1);
      expect(ok, `${e.Datum} ${e.Thema}`).toBe(true);
    }
  });

  it.each(Object.entries(bereiche))('%s ist nach Datum sortiert.', (_name, eintraege) => {
    const daten = eintraege.map((e) => e.Datum);
    expect(daten).toEqual([...daten].sort());
  });

  it('Der Wochentag passt bei allen Einträgen zum Datum.', () => {
    for (const e of alleEintraege) {
      expect(e.Tag, `${e.Datum} ${e.Thema}`).toBe(wochentagVon(e.Datum));
    }
  });

  it('Kein Eintrag nutzt noch das entfernte Feld "Gruppe".', () => {
    for (const e of alleEintraege) {
      expect(e).not.toHaveProperty('Gruppe');
    }
  });

  it('Alle Pflichtfelder des Termineintrags sind gesetzt und Von liegt vor Bis.', () => {
    for (const e of alleEintraege) {
      expect(e.Datum).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(e.Thema.trim()).not.toBe('');
      expect(e.Von).toMatch(/^\d{2}:\d{2}:\d{2}\.\d{3}$/);
      expect(e.Bis).toMatch(/^\d{2}:\d{2}:\d{2}\.\d{3}$/);
      expect(e.Von < e.Bis, `${e.Datum} ${e.Thema}`).toBe(true);
      expect(typeof e.Intern).toBe('boolean');
    }
  });

  it('Jeder verwendete Termintyp ist im Schema erlaubt und hat eine Farbe.', () => {
    const erlaubt = termineintragSchema.attributes.Termintyp.enum;
    const farben = new Map(terminplanFarbschemaDefault.Farbschema.map((f) => [f.Termintyp, f.Farbe]));

    for (const e of alleEintraege) {
      expect(erlaubt).toContain(e.Termintyp);
      expect(farben.get(e.Termintyp), e.Termintyp).toBeDefined();
    }
  });
});

describe('Terminplan-Farbschema Default-Daten', () => {
  it('hat für jeden Termintyp genau eine gültige Farbe.', () => {
    const typen = terminplanFarbschemaDefault.Farbschema.map((f) => f.Termintyp);
    expect([...typen].sort()).toEqual([...termineintragSchema.attributes.Termintyp.enum].sort());
    expect(new Set(typen).size).toBe(typen.length);

    const regex = new RegExp(farbschemaSchema.attributes.Farbe.regex);
    for (const f of terminplanFarbschemaDefault.Farbschema) {
      expect(f.Farbe).toMatch(regex);
    }
  });

  it('Termintyp-Enums von Termineintrag und Farbschema sind identisch.', () => {
    expect(farbschemaSchema.attributes.Termintyp.enum).toEqual(termineintragSchema.attributes.Termintyp.enum);
  });
});
