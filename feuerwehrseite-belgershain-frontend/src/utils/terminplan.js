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
 * Veranstaltungen) werden nur einmal geliefert.
 */
export function alleTermine(terminplan) {
    const gesehen = new Set();
    const out = [];
    for (const bereich of [...BEREICHE_MIT_KOPFDATEN, "Veranstaltungen"]) {
        for (const eintrag of termineAusBereich(terminplan, bereich)) {
            const key = dedupeSchluessel(eintrag);
            if (gesehen.has(key)) continue;
            gesehen.add(key);
            out.push({ ...eintrag, Bereich: bereich });
        }
    }
    return out;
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
