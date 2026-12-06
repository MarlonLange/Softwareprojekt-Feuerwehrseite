import { strapi } from "@strapi/client";

/**
 * Bereiche eines Terminplans (ein Terminplan gilt für ein Jahr).
 * Die Halbjahres-Bereiche und der Aktiven-Dienstplan sind Komponenten mit
 * einer verschachtelten Termineintrag-Liste, Veranstaltungen ist direkt eine Liste.
 */
export const BEREICHE_MIT_KOPFDATEN = [
    "DienstplanAktive",
    "DienstplanJugendHalbjahr1",
    "DienstplanJugendHalbjahr2",
    "FoerdervereinHalbjahr1",
    "FoerdervereinHalbjahr2",
];

/**
 * Filter im Kalender: fasst die Bereiche eines Terminplans zu den
 * auswählbaren Gruppen zusammen (Halbjahre gehören zur selben Gruppe).
 */
export const KALENDER_FILTER = [
    { key: "aktive", label: "Aktive", bereiche: ["DienstplanAktive"] },
    { key: "jugend", label: "Jugend", bereiche: ["DienstplanJugendHalbjahr1", "DienstplanJugendHalbjahr2"] },
    { key: "foerderverein", label: "Förderverein", bereiche: ["FoerdervereinHalbjahr1", "FoerdervereinHalbjahr2"] },
    { key: "veranstaltungen", label: "Veranstaltungen", bereiche: ["Veranstaltungen"] },
];

/** Standardmäßig im Kalender sichtbare Filter. */
export const KALENDER_FILTER_STANDARD = ["aktive", "veranstaltungen"];

const FILTER_STORAGE_KEY = "kalender.bereichsfilter";

/**
 * Gespeicherte Filterauswahl aus dem localStorage. Unbekannte Keys werden
 * verworfen; fehlt eine gültige Auswahl, gilt der Standard.
 */
export function ladeFilterAuswahl() {
    try {
        const gespeichert = JSON.parse(localStorage.getItem(FILTER_STORAGE_KEY));
        if (Array.isArray(gespeichert)) {
            const gueltig = gespeichert.filter((k) => KALENDER_FILTER.some((f) => f.key === k));
            if (gueltig.length) return gueltig;
        }
    } catch {
        // localStorage nicht verfügbar oder Inhalt ungültig
    }
    return [...KALENDER_FILTER_STANDARD];
}

export function speichereFilterAuswahl(auswahl) {
    try {
        localStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(auswahl));
    } catch {
        // z. B. privater Modus ohne Speicher – Auswahl gilt dann nur für die Sitzung
    }
}

/** Bereich (z. B. "FoerdervereinHalbjahr2") → Filter-Key (z. B. "foerderverein"). */
export function filterFuerBereich(bereich) {
    return KALENDER_FILTER.find((f) => f.bereiche.includes(bereich))?.key ?? null;
}

/**
 * `populate: "*"` lädt nur eine Ebene – die Termineinträge innerhalb der
 * Bereichs-Komponenten müssen explizit mitgeladen werden.
 */
export const TERMINPLAN_POPULATE = {
    ...Object.fromEntries(BEREICHE_MIT_KOPFDATEN.map((b) => [b, { populate: "*" }])),
    Veranstaltungen: true,
};

export function setupStrapiClient() {
    const base = (import.meta.env.VITE_STRAPI_URL || "").trim();
    const token = (import.meta.env.VITE_STRAPI_API_TOKEN || "").trim();

    if (!base) {
        console.error("Strapi URL fehlt (VITE_STRAPI_URL).");
        return null;
    }

    try {
        return strapi({
            baseURL: `${base.replace(/\/+$/, "")}/api`,
            auth: token || undefined,
        });
    } catch (e) {
        console.error(e);
        return null;
    }
}

export function extractArray(candidate) {
    if (Array.isArray(candidate)) return candidate;
    if (Array.isArray(candidate?.data)) return candidate.data;
    if (Array.isArray(candidate?.results)) return candidate.results;
    return [];
}

/** Entpackt ggf. `attributes` (Strapi v4-Format). */
export function roh(objekt) {
    return objekt?.attributes ?? objekt ?? null;
}

/** Lädt alle Terminpläne inkl. aller Bereiche und Termineinträge. */
export async function ladeTerminplaene(client) {
    if (!client) return [];
    const res = await client.collection("terminplans").find({
        populate: TERMINPLAN_POPULATE,
    });
    return extractArray(res).map(roh).filter(Boolean);
}

/** Termineinträge eines Bereichs (z. B. "DienstplanAktive" oder "Veranstaltungen"). */
export function termineAusBereich(terminplan, bereich) {
    const wert = roh(terminplan)?.[bereich];
    if (bereich === "Veranstaltungen") return extractArray(wert).map(roh);
    return extractArray(roh(wert)?.Termineintrag).map(roh);
}

function dedupeSchluessel(eintrag) {
    const datum = String(eintrag?.Datum ?? "").slice(0, 10);
    const thema = String(eintrag?.Thema ?? "").trim().toLowerCase();
    return `${datum}|${thema}`;
}

/**
 * Alle Termineinträge eines Terminplans aus allen Bereichen.
 * Termine mit gleichem Datum und Thema (z. B. Martinsumzug bei Jugend und
 * Veranstaltungen) werden nur einmal geliefert. `Bereich` ist der erste
 * Bereich, `Bereiche` enthält alle Bereiche, in denen der Termin vorkommt.
 */
export function alleTermine(terminplan) {
    const gesehen = new Map();
    const out = [];
    for (const bereich of [...BEREICHE_MIT_KOPFDATEN, "Veranstaltungen"]) {
        for (const eintrag of termineAusBereich(terminplan, bereich)) {
            const key = dedupeSchluessel(eintrag);
            const vorhanden = gesehen.get(key);
            if (vorhanden) {
                if (!vorhanden.Bereiche.includes(bereich)) vorhanden.Bereiche.push(bereich);
                continue;
            }
            const neu = { ...eintrag, Bereich: bereich, Bereiche: [bereich] };
            gesehen.set(key, neu);
            out.push(neu);
        }
    }
    return out;
}

/**
 * Löst eine im CMS getroffene Auswahl "Veranstaltung aus Terminplan"
 * ({ terminplanId, jahr, datum, thema }) zum aktuellen Termineintrag auf.
 * Terminplan über documentId (Fallback: Jahr), Termin über Datum + Thema.
 * Gibt null zurück, wenn der Termin nicht (mehr) existiert.
 */
export function findeVeranstaltung(terminplaene, auswahl) {
    if (!auswahl?.datum || !auswahl?.thema) return null;
    const plan =
        terminplaene.find((p) => p?.documentId && p.documentId === auswahl.terminplanId) ??
        terminplaene.find((p) => auswahl.jahr && String(p?.Jahr) === String(auswahl.jahr));
    if (!plan) return null;
    const gesucht = dedupeSchluessel({ Datum: auswahl.datum, Thema: auswahl.thema });
    return termineAusBereich(plan, "Veranstaltungen").find((t) => dedupeSchluessel(t) === gesucht) ?? null;
}

/** "2026-08-21" → Date in lokaler Zeit (ohne UTC-Verschiebung). */
export function datumAusIso(iso) {
    const m = String(iso ?? "").match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}

/**
 * Sortiert Einträge nach Datum und Uhrzeit und ergänzt `rawDatum` (Date).
 * `Datum` wird mit `formatiere(date)` formatiert (Standard: "21.08.2026").
 */
export function sortiereUndFormatiere(eintraege, formatiere = (d) => d.toLocaleDateString("de-DE", { dateStyle: "medium" })) {
    return eintraege
        .map((eintrag) => ({ ...eintrag, rawDatum: datumAusIso(eintrag.Datum) }))
        .sort((a, b) => {
            const diff = (a.rawDatum?.getTime() ?? 0) - (b.rawDatum?.getTime() ?? 0);
            return diff !== 0 ? diff : String(a.Von ?? "").localeCompare(String(b.Von ?? ""));
        })
        .map((eintrag) => ({
            ...eintrag,
            Datum: eintrag.rawDatum ? formatiere(eintrag.rawDatum) : "",
        }));
}

/** "16:00:00.000" → "16.00" bzw. mit eigenem Trennzeichen. */
export function formatiereUhrzeit(wert, trenner = ":") {
    const m = String(wert ?? "").match(/^(\d{1,2})[:.](\d{2})/);
    return m ? `${m[1].padStart(2, "0")}${trenner}${m[2]}` : "";
}

/** Farbschema als Map Termintyp → Farbe. */
export async function ladeFarbschema(client) {
    if (!client) return {};
    try {
        const res = await client.collection("terminplanfarbschema").find({ populate: "*" });
        const arr = res?.data?.Farbschema ?? [];
        return arr.reduce((acc, item) => {
            const typ = String(item?.Termintyp ?? "").trim();
            const farbe = String(item?.Farbe ?? "").trim();
            if (typ && farbe) acc[typ] = farbe;
            return acc;
        }, {});
    } catch (e) {
        console.error("Farbschema konnte nicht geladen werden:", e);
        return {};
    }
}

export function hexToRgb(hex) {
    const bigint = parseInt(String(hex).replace("#", ""), 16);
    return [(bigint >> 16) & 255, (bigint >> 8) & 255, bigint & 255];
}
