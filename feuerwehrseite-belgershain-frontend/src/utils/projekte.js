import { datumAusIso, roh } from "./terminplan";

export const PROJEKTE_PFAD = "/foerderverein/unsere-projekte";

/** Reihenfolge entspricht der Sortierung in der Übersicht. */
export const PROJEKT_STATUS = [
    { key: "Aktiv", label: "Aktiv" },
    { key: "Geplant", label: "Geplant" },
    { key: "Abgeschlossen", label: "Abgeschlossen" },
];

/** Vereinheitlicht Groß-/Kleinschreibung; unbekannte Werte gelten als "Aktiv". */
export function normalisiereStatus(status) {
    const wert = String(status ?? "").trim().toLowerCase();
    return PROJEKT_STATUS.find((s) => s.key.toLowerCase() === wert)?.key ?? "Aktiv";
}

export function statusKlasse(status) {
    return `status-${normalisiereStatus(status).toLowerCase()}`;
}

export function projektPfad(projekt) {
    return `${PROJEKTE_PFAD}/${encodeURIComponent(projekt?.Slug || projekt?.documentId || projekt?.id)}`;
}

export function formatiereDatum(iso) {
    const datum = datumAusIso(iso);
    return datum
        ? datum.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" })
        : "";
}

/** Bild-URL als absolute URL; `format` wählt eine verkleinerte Variante, falls vorhanden. */
export function bildUrl(media, format) {
    const bild = roh(media?.data ?? media);
    const url = (format && bild?.formats?.[format]?.url) || bild?.url || null;
    if (!url) return null;
    if (/^https?:\/\//i.test(url)) return url;
    const base = (import.meta.env.VITE_STRAPI_URL || "").trim().replace(/\/+$/, "");
    return `${base}${url}`;
}

export function bildAlt(media, fallback) {
    return roh(media?.data ?? media)?.alternativeText || fallback;
}

/** Nur http(s)-Links ausgeben, damit kein `javascript:` o. Ä. im href landet. */
export function sichererLink(url) {
    const wert = String(url ?? "").trim();
    return /^https?:\/\/\S+$/i.test(wert) ? wert : null;
}

/**
 * Zeitraum-Text für ein Projekt, z. B. "seit 01.03.2026", "ab 01.05.2026"
 * oder "01.03.2026 – 30.09.2026".
 */
export function zeitraum(projekt) {
    const start = formatiereDatum(projekt?.Startdatum);
    const ende = formatiereDatum(projekt?.Abschlussdatum);
    const status = normalisiereStatus(projekt?.Projektstatus);

    if (start && ende) return `${start} – ${ende}`;
    if (ende) return `bis ${ende}`;
    if (!start) return "";
    if (status === "Geplant") return `ab ${start}`;
    if (status === "Aktiv") return `seit ${start}`;
    return start;
}

function zeitwert(iso) {
    return datumAusIso(iso)?.getTime() ?? null;
}

/**
 * Sortierung: aktive vor geplanten vor abgeschlossenen Projekten.
 * Innerhalb: aktive neueste zuerst, geplante nächste zuerst,
 * abgeschlossene zuletzt beendete zuerst. Ohne Datum ans Ende.
 */
export function sortiereProjekte(projekte) {
    const rang = (p) => PROJEKT_STATUS.findIndex((s) => s.key === normalisiereStatus(p.Projektstatus));
    const vergleich = (a, b, absteigend) => {
        if (a === b) return 0;
        if (a === null) return 1;
        if (b === null) return -1;
        return absteigend ? b - a : a - b;
    };

    return [...projekte].sort((a, b) => {
        const diff = rang(a) - rang(b);
        if (diff !== 0) return diff;

        switch (normalisiereStatus(a.Projektstatus)) {
            case "Geplant":
                return vergleich(zeitwert(a.Startdatum), zeitwert(b.Startdatum), false);
            case "Abgeschlossen":
                return vergleich(
                    zeitwert(a.Abschlussdatum) ?? zeitwert(a.Startdatum),
                    zeitwert(b.Abschlussdatum) ?? zeitwert(b.Startdatum),
                    true,
                );
            default:
                return vergleich(zeitwert(a.Startdatum), zeitwert(b.Startdatum), true);
        }
    });
}
