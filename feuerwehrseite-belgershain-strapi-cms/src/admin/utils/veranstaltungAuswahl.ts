/**
 * Verweis auf einen Eintrag aus der Liste "Veranstaltungen" eines Terminplans.
 *
 * Komponenten-IDs sind in Strapi 5 nicht stabil (Draft und veröffentlichte
 * Version haben eigene IDs, jedes Veröffentlichen erzeugt neue). Deshalb wird
 * der Termin über Terminplan (documentId) + Datum + Thema referenziert –
 * derselbe Schlüssel, mit dem das Frontend Termine dedupliziert.
 */
export interface VeranstaltungAuswahlWert {
  terminplanId: string;
  jahr: string;
  datum: string;
  thema: string;
}

export interface TerminLike {
  Datum?: string | null;
  Thema?: string | null;
}

export function veranstaltungsSchluessel(datum: unknown, thema: unknown): string {
  return `${String(datum ?? '').slice(0, 10)}|${String(thema ?? '').trim().toLowerCase()}`;
}

/** Liest den gespeicherten Wert (Objekt oder JSON-String); ungültig → null. */
export function parseAuswahl(wert: unknown): VeranstaltungAuswahlWert | null {
  let obj: unknown = wert;
  if (typeof wert === 'string') {
    try {
      obj = JSON.parse(wert);
    } catch {
      return null;
    }
  }
  if (!obj || typeof obj !== 'object') return null;
  const o = obj as Record<string, unknown>;
  if (typeof o.terminplanId !== 'string' || !o.terminplanId) return null;
  if (typeof o.datum !== 'string' || typeof o.thema !== 'string') return null;
  return {
    terminplanId: o.terminplanId,
    jahr: typeof o.jahr === 'string' ? o.jahr : '',
    datum: o.datum,
    thema: o.thema,
  };
}

export function auswahlAusTermin(
  terminplan: { documentId: string; Jahr?: string | null },
  termin: TerminLike
): VeranstaltungAuswahlWert {
  return {
    terminplanId: terminplan.documentId,
    jahr: String(terminplan.Jahr ?? ''),
    datum: String(termin.Datum ?? '').slice(0, 10),
    thema: String(termin.Thema ?? ''),
  };
}

export function findeTermin<T extends TerminLike>(
  termine: T[],
  auswahl: VeranstaltungAuswahlWert | null
): T | null {
  if (!auswahl) return null;
  const gesucht = veranstaltungsSchluessel(auswahl.datum, auswahl.thema);
  return termine.find((t) => veranstaltungsSchluessel(t.Datum, t.Thema) === gesucht) ?? null;
}

/** "2026-08-21" → "21.08.2026" */
export function formatiereDatum(iso: unknown): string {
  const m = String(iso ?? '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : '';
}
