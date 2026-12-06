import { describe, it, expect } from 'vitest';
import {
  auswahlAusTermin,
  findeTermin,
  formatiereDatum,
  parseAuswahl,
  veranstaltungsSchluessel,
} from './veranstaltungAuswahl';

const termine = [
  { Datum: '2026-05-01', Thema: 'Maibaumsetzen' },
  { Datum: '2026-11-11', Thema: 'Martinsumzug' },
];

describe('veranstaltungAuswahl', () => {
  it('Schlüssel ignoriert Groß-/Kleinschreibung, Leerzeichen und Uhrzeitanteil.', () => {
    expect(veranstaltungsSchluessel('2026-11-11T00:00:00.000Z', ' Martinsumzug ')).toBe(
      veranstaltungsSchluessel('2026-11-11', 'martinsumzug')
    );
  });

  it('baut den Wert aus Terminplan und Termin.', () => {
    expect(auswahlAusTermin({ documentId: 'abc', Jahr: '2026' }, termine[1])).toEqual({
      terminplanId: 'abc',
      jahr: '2026',
      datum: '2026-11-11',
      thema: 'Martinsumzug',
    });
  });

  it('parst Objekte und JSON-Strings, verwirft ungültige Werte.', () => {
    const wert = { terminplanId: 'abc', jahr: '2026', datum: '2026-11-11', thema: 'Martinsumzug' };
    expect(parseAuswahl(wert)).toEqual(wert);
    expect(parseAuswahl(JSON.stringify(wert))).toEqual(wert);
    expect(parseAuswahl(null)).toBeNull();
    expect(parseAuswahl('kein json')).toBeNull();
    expect(parseAuswahl({ datum: '2026-11-11', thema: 'x' })).toBeNull();
  });

  it('findet den gewählten Termin, sonst null.', () => {
    const auswahl = parseAuswahl({ terminplanId: 'abc', jahr: '2026', datum: '2026-11-11', thema: 'martinsumzug' });
    expect(findeTermin(termine, auswahl)).toBe(termine[1]);
    expect(findeTermin(termine, { ...auswahl!, datum: '2026-11-12' })).toBeNull();
    expect(findeTermin(termine, null)).toBeNull();
  });

  it('formatiert ISO-Datum deutsch.', () => {
    expect(formatiereDatum('2026-08-21')).toBe('21.08.2026');
    expect(formatiereDatum(undefined)).toBe('');
  });
});
