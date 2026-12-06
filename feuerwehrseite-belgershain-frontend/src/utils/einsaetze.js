import { datumAusIso, extractArray, formatiereUhrzeit, roh } from "./terminplan";

export const EINSATZCHRONIK_PFAD = "/einsatzabteilung/einsatzchronik";

/**
 * Einsatzarten in der Reihenfolge der Filterleiste. `key` entspricht dem
 * Enum-Wert in Strapi, `param` dem Wert im URL-Query (?art=thl).
 */
export const EINSATZARTEN = [
    {
        key: "Brandeinsatz",
        label: "Brandeinsatz",
        kurz: "Brand",
        param: "brand",
        symbol: "🔥",
        klasse: "art-brand",
    },
    {
        key: "Technische Hilfeleistung",
        label: "Technische Hilfeleistung",
        kurz: "THL",
        param: "thl",
        symbol: "🔧",
        klasse: "art-thl",
    },
    {
        key: "ABC-Einsatz",
        label: "ABC-Einsatz",
        kurz: "ABC",
        param: "abc",
        symbol: "☢️",
        klasse: "art-abc",
    },
];

const SONSTIGE_ART = {
    key: "Sonstiges",
    label: "Sonstiger Einsatz",
    kurz: "Sonstiges",
    param: "sonstiges",
    symbol: "🚒",
    klasse: "art-sonstige",
};

/** Einsatzart zu einem Strapi-Wert (Groß-/Kleinschreibung egal, auch "THL"/"Brand"). */
export function einsatzart(wert) {
    const w = String(wert ?? "").trim().toLowerCase();
    return (
        EINSATZARTEN.find((a) => [a.key, a.kurz, a.param].some((v) => v.toLowerCase() === w)) ??
        SONSTIGE_ART
    );
}

/** Einsatzart zum URL-Parameter (?art=…); unbekannte Werte → null (= alle). */
export function einsatzartAusParam(param) {
    const w = String(param ?? "").trim().toLowerCase();
    return EINSATZARTEN.find((a) => a.param === w) ?? null;
}

export function einsatzPfad(einsatz) {
    return `${EINSATZCHRONIK_PFAD}/${encodeURIComponent(einsatz?.Slug || einsatz?.documentId || einsatz?.id)}`;
}

export function einsatzJahr(einsatz) {
    return datumAusIso(einsatz?.Datum)?.getFullYear() ?? null;
}

/** "14:32:00.000" → "14:32 Uhr" */
export function alarmzeit(einsatz) {
    const zeit = formatiereUhrzeit(einsatz?.Alarmierungszeit);
    return zeit ? `${zeit} Uhr` : "";
}

/** 45 → "45 min", 60 → "1 h", 135 → "2 h 15 min" */
export function formatiereDauer(minuten) {
    const m = Math.round(Number(minuten));
    if (!Number.isFinite(m) || m <= 0) return "";
    const h = Math.floor(m / 60);
    const rest = m % 60;
    if (!h) return `${rest} min`;
    return rest ? `${h} h ${rest} min` : `${h} h`;
}

/** Bezeichnungen der eingesetzten Fahrzeuge, z. B. ["LF 10", "MTW"]. */
export function fahrzeuge(einsatz) {
    return extractArray(einsatz?.Fahrzeuge)
        .map(roh)
        .map((f) => String(f?.Bezeichnung ?? "").trim())
        .filter(Boolean);
}

function zeitstempel(einsatz) {
    const datum = datumAusIso(einsatz?.Datum);
    if (!datum) return null;
    const m = String(einsatz?.Alarmierungszeit ?? "").match(/^(\d{1,2})[:.](\d{2})/);
    if (m) datum.setHours(Number(m[1]), Number(m[2]));
    return datum.getTime();
}

/** Neueste Einsätze zuerst (Datum + Alarmierungszeit); ohne Datum ans Ende. */
export function sortiereEinsaetze(einsaetze) {
    return [...einsaetze].sort((a, b) => {
        const ta = zeitstempel(a);
        const tb = zeitstempel(b);
        if (ta !== tb) {
            if (ta === null) return 1;
            if (tb === null) return -1;
            return tb - ta;
        }
        return String(b?.Einsatznummer ?? "").localeCompare(String(a?.Einsatznummer ?? ""), "de", {
            numeric: true,
        });
    });
}

/** Alle Jahre mit Einsätzen, neuestes zuerst. */
export function verfuegbareJahre(einsaetze) {
    return [...new Set(einsaetze.map(einsatzJahr).filter((j) => j !== null))].sort((a, b) => b - a);
}

/** `art`: Einsatzart-Key oder null, `jahr`: Zahl oder null – null heißt "alle". */
export function filtereEinsaetze(einsaetze, { art = null, jahr = null } = {}) {
    return einsaetze.filter(
        (e) => (!art || einsatzart(e.Einsatzart).key === art) && (!jahr || einsatzJahr(e) === jahr),
    );
}

/** Gruppiert (bereits sortierte) Einsätze nach Jahr: [{ jahr, einsaetze }]. */
export function gruppiereNachJahr(einsaetze) {
    const gruppen = [];
    for (const einsatz of einsaetze) {
        const jahr = einsatzJahr(einsatz);
        const letzte = gruppen[gruppen.length - 1];
        if (letzte && letzte.jahr === jahr) letzte.einsaetze.push(einsatz);
        else gruppen.push({ jahr, einsaetze: [einsatz] });
    }
    return gruppen;
}

export function anzahlText(anzahl) {
    return `${anzahl} ${anzahl === 1 ? "Einsatz" : "Einsätze"}`;
}

/**
 * Lädt alle veröffentlichten Einsätze (Strapi liefert max. 100 pro Seite).
 * Für die Übersicht werden Bericht und Bilder nicht mitgeladen.
 */
export async function ladeAlleEinsaetze(client) {
    const einsaetze = [];
    const MAX_SEITEN = 50;

    for (let seite = 1; seite <= MAX_SEITEN; seite++) {
        const res = await client.collection("einsaetze").find({
            fields: [
                "Einsatznummer",
                "Slug",
                "Datum",
                "Alarmierungszeit",
                "EinsatzdauerMinuten",
                "Einsatzart",
                "Stichwort",
                "Einsatzort",
                "Kurzbeschreibung",
            ],
            populate: { Fahrzeuge: true },
            sort: ["Datum:desc", "Alarmierungszeit:desc"],
            pagination: { page: seite, pageSize: 100 },
        });

        einsaetze.push(...extractArray(res).map(roh).filter(Boolean));

        const seitenGesamt = res?.meta?.pagination?.pageCount ?? 1;
        if (seite >= seitenGesamt) break;
    }

    return einsaetze;
}
