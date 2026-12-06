import * as React from 'react';
import { Field, Flex, SingleSelect, SingleSelectOption, Typography } from '@strapi/design-system';
import { useFetchClient, useField } from '@strapi/strapi/admin';
import {
  auswahlAusTermin,
  findeTermin,
  formatiereDatum,
  parseAuswahl,
  veranstaltungsSchluessel,
  type VeranstaltungAuswahlWert,
} from '../utils/veranstaltungAuswahl';

const TERMINPLAN_PFAD = '/content-manager/collection-types/api::terminplan.terminplan';

interface Terminplan {
  documentId: string;
  Jahr?: string | null;
}

interface Termin {
  id?: number;
  Datum?: string | null;
  Thema?: string | null;
  Von?: string | null;
}

interface TerminplanAntwort {
  data?: Terminplan & { Veranstaltungen?: Termin[] };
}

interface Props {
  name: string;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  labelAction?: React.ReactNode;
  required?: boolean;
  disabled?: boolean;
}

/**
 * Custom Field "Veranstaltung aus Terminplan": erst Terminplan (Jahr) wählen,
 * dann einen Eintrag aus dessen Liste "Veranstaltungen".
 */
export const VeranstaltungAuswahl = React.forwardRef<HTMLDivElement, Props>(
  ({ name, label, hint, labelAction, required, disabled }, ref) => {
    const field = useField<VeranstaltungAuswahlWert | string | null>(name);
    const { get } = useFetchClient();

    const auswahl = parseAuswahl(field.value);

    const [plaene, setPlaene] = React.useState<Terminplan[]>([]);
    const [terminplanId, setTerminplanId] = React.useState<string>(auswahl?.terminplanId ?? '');
    const [termine, setTermine] = React.useState<Termin[]>([]);
    const [nurEntwurf, setNurEntwurf] = React.useState(false);
    const [fehler, setFehler] = React.useState('');
    const [laedt, setLaedt] = React.useState(false);

    // Alle Terminpläne (für die erste Auswahl)
    React.useEffect(() => {
      let abgebrochen = false;
      get<{ results?: Terminplan[] }>(`${TERMINPLAN_PFAD}?page=1&pageSize=100&sort=Jahr:DESC`)
        .then(({ data }) => {
          if (!abgebrochen) setPlaene(data?.results ?? []);
        })
        .catch(() => !abgebrochen && setFehler('Terminpläne konnten nicht geladen werden.'));
      return () => {
        abgebrochen = true;
      };
    }, [get]);

    // Veranstaltungen des gewählten Terminplans – bevorzugt die veröffentlichte Version,
    // da die Website nur veröffentlichte Daten anzeigt.
    React.useEffect(() => {
      if (!terminplanId) {
        setTermine([]);
        return;
      }
      let abgebrochen = false;
      setLaedt(true);
      setFehler('');

      const laden = async () => {
        const pfad = `${TERMINPLAN_PFAD}/${terminplanId}`;
        try {
          const { data } = await get<TerminplanAntwort>(`${pfad}?status=published`);
          if (data?.data) return { doc: data.data, entwurf: false };
        } catch {
          // nicht veröffentlicht → Entwurf versuchen
        }
        const { data } = await get<TerminplanAntwort>(`${pfad}?status=draft`);
        return { doc: data?.data, entwurf: true };
      };

      laden()
        .then(({ doc, entwurf }) => {
          if (abgebrochen) return;
          const liste: Termin[] = Array.isArray(doc?.Veranstaltungen) ? doc.Veranstaltungen : [];
          liste.sort(
            (a, b) =>
              String(a.Datum ?? '').localeCompare(String(b.Datum ?? '')) ||
              String(a.Von ?? '').localeCompare(String(b.Von ?? ''))
          );
          setTermine(liste);
          setNurEntwurf(entwurf);
        })
        .catch(() => !abgebrochen && setFehler('Veranstaltungen konnten nicht geladen werden.'))
        .finally(() => !abgebrochen && setLaedt(false));

      return () => {
        abgebrochen = true;
      };
    }, [get, terminplanId]);

    const gewaehlterPlan = plaene.find((p) => p.documentId === terminplanId);
    const gewaehlterTermin = auswahl?.terminplanId === terminplanId ? findeTermin(termine, auswahl) : null;
    const verwaist = !!auswahl && auswahl.terminplanId === terminplanId && !laedt && termine.length > 0 && !gewaehlterTermin;

    function terminplanWaehlen(wert: string | number) {
      const id = String(wert);
      setTerminplanId(id);
      if (auswahl && auswahl.terminplanId !== id) field.onChange(name, null);
    }

    function terminWaehlen(wert: string | number) {
      const termin = termine.find((t) => veranstaltungsSchluessel(t.Datum, t.Thema) === String(wert));
      if (!termin || !gewaehlterPlan) return;
      field.onChange(name, auswahlAusTermin(gewaehlterPlan, termin));
    }

    return (
      <Field.Root name={name} id={name} error={field.error} hint={hint} required={required} ref={ref}>
        <Flex direction="column" alignItems="stretch" gap={2}>
          <Field.Label action={labelAction}>{label}</Field.Label>

          <SingleSelect
            aria-label="Terminplan"
            placeholder="Terminplan (Jahr) wählen"
            value={terminplanId || undefined}
            onChange={terminplanWaehlen}
            disabled={disabled}
          >
            {plaene.map((p) => (
              <SingleSelectOption key={p.documentId} value={p.documentId}>
                {`Terminplan ${p.Jahr ?? p.documentId}`}
              </SingleSelectOption>
            ))}
          </SingleSelect>

          <SingleSelect
            aria-label="Veranstaltung"
            placeholder={
              !terminplanId
                ? 'Zuerst einen Terminplan wählen'
                : laedt
                  ? 'Lade Veranstaltungen…'
                  : termine.length
                    ? 'Veranstaltung wählen'
                    : 'Dieser Terminplan enthält keine Veranstaltungen'
            }
            value={gewaehlterTermin ? veranstaltungsSchluessel(gewaehlterTermin.Datum, gewaehlterTermin.Thema) : undefined}
            onChange={terminWaehlen}
            disabled={disabled || !terminplanId || laedt || !termine.length}
          >
            {termine.map((t) => {
              const key = veranstaltungsSchluessel(t.Datum, t.Thema);
              return (
                <SingleSelectOption key={key} value={key}>
                  {`${formatiereDatum(t.Datum)} – ${t.Thema ?? ''}`}
                </SingleSelectOption>
              );
            })}
          </SingleSelect>

          {nurEntwurf && terminplanId && !laedt && (
            <Typography variant="pi" textColor="warning600">
              Dieser Terminplan ist noch nicht veröffentlicht – die Veranstaltung erscheint erst nach dem
              Veröffentlichen auf der Website.
            </Typography>
          )}
          {verwaist && auswahl && (
            <Typography variant="pi" textColor="danger600">
              Die gespeicherte Veranstaltung „{auswahl.thema}" am {formatiereDatum(auswahl.datum)} gibt es im
              Terminplan nicht mehr (Datum oder Thema geändert?). Bitte neu auswählen.
            </Typography>
          )}
          {fehler && (
            <Typography variant="pi" textColor="danger600">
              {fehler}
            </Typography>
          )}

          <Field.Hint />
          <Field.Error />
        </Flex>
      </Field.Root>
    );
  }
);
