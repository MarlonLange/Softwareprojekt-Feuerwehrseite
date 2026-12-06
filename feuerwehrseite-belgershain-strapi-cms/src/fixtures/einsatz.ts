/**
 * Beispiel-Einsatz für eine leere Datenbank, damit die Einsatzchronik
 * direkt etwas anzeigt. Bewusst ohne personenbezogene Daten.
 */
export const einsatzBeispiel = {
  Einsatznummer: '2026-001',
  Slug: '2026-001',
  Datum: '2026-01-14',
  Alarmierungszeit: '18:42:00.000',
  EinsatzdauerMinuten: 95,
  Einsatzart: 'Technische Hilfeleistung',
  Stichwort: 'THL 1',
  Einsatzort: 'Belgershain, Ortsverbindungsstraße',
  Fahrzeuge: [{ Bezeichnung: 'LF 10' }],
  Kurzbeschreibung: 'Beispieleinsatz: Umgestürzter Baum blockiert Fahrbahn',
  Bericht:
    'Ein umgestürzter Baum blockierte nach einem Sturm die Fahrbahn. Die Einsatzstelle wurde abgesichert, der Baum mit der Motorkettensäge zerkleinert und die Fahrbahn geräumt.\n\n(Beispieltext – bitte im CMS ersetzen.)',
};
