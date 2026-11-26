<script>
import axios from "axios";
import { strapi } from "@strapi/client"
import { ref, onMounted, onUnmounted, computed } from "vue";
import { jsPDF } from "jspdf";
import { applyPlugin } from 'jspdf-autotable';
import { svg2pdf } from "svg2pdf.js";
import logoUrl from "@/components/icons/logo_FW-belgershain-vektor.svg";
import logo2Url from "@/components/icons/feuerwehr-loschen-bergen-retten.svg";

export default {
    setup() {
        const dienstplaene = ref([]);

        const attribute = [
            { field: "Tag",              label: "Tag"              },
            { field: "Datum",            label: "Datum"            },
            { field: "Thema",            label: "Thema"            },
            { field: "Verantwortlicher", label: "Verantwortlicher" },
        ];

        const client = setupStrapiClient();
        const istMobil = ref(false);
        const farbschema = ref(null);

        const checkScreen = () => {
            istMobil.value = window.innerWidth <= 768; // Breakpoint
        };
        
        const ausgewaehlteId = ref(null);

        onMounted(async () => {
            checkScreen();
            window.addEventListener("resize", checkScreen);

            const res = await client.collection("terminplans").find({
                populate: {
                    Dienstplaene_Aktive: { populate: "*" },
                    Veranstaltungen: { populate: "*" },
                },
                sort: "Jahr:desc",
            });

            const terminplaene = Array.isArray(res?.data) ? res.data : [];

            dienstplaene.value = [];

            for (const tp of terminplaene) {
                const tpRaw = tp?.attributes ?? tp;

                // Veranstaltungen gelten für den gesamten Terminplan und werden
                // jedem Dienstplan der Aktiven im jeweiligen Zeitraum zugeordnet
                const veranstaltungen = extractArray(tpRaw?.Veranstaltungen)
                    .flatMap(v => extractArray(v?.Eintraege));

                const aktive = extractArray(tpRaw?.Dienstplaene_Aktive)
                    .sort((a, b) => String(a.Gueltig_von ?? "").localeCompare(String(b.Gueltig_von ?? "")));

                for (const dp of aktive) {
                    const imZeitraum = (eintrag) =>
                        (!dp.Gueltig_von || eintrag.Datum >= dp.Gueltig_von) &&
                        (!dp.Gueltig_bis || eintrag.Datum <= dp.Gueltig_bis);

                    const eintraege = [
                        ...extractArray(dp.Eintraege),
                        ...veranstaltungen.filter(imZeitraum),
                    ];

                    dienstplaene.value.push({
                        id: dp.documentId,
                        jahr: tpRaw?.Jahr,
                        bezeichnung: dp.Bezeichnung ?? tpRaw?.Jahr,
                        hinweistext: dp.Hinweistext,
                        wehrleiter: dp.Wehrleiter,
                        gemeindewehrleiter: dp.Gemeindewehrleiter,
                        bürgermeister: dp.Bürgermeister,
                        eintraege: eintraege
                            .map(eintrag => ({
                                ...eintrag,
                                rawDatum: eintrag.Datum ? new Date(eintrag.Datum) : null
                            }))
                            .sort((a, b) => (a.rawDatum && b.rawDatum ? a.rawDatum - b.rawDatum : 0))
                            .map(eintrag => ({
                                ...eintrag,
                                Datum: eintrag.rawDatum ? eintrag.rawDatum.toLocaleDateString("de-DE", { dateStyle: "medium" }) : ""
                            })),
                        gueltigVon: dp.Gueltig_von,
                        gueltigBis: dp.Gueltig_bis,
                    });
                }
            }

            // Farbschema einmalig nach der Schleife laden
            const schemaRes = await client.collection("terminplanfarbschema").find({
                populate: "*",
            });

            farbschema.value = schemaRes.data.Farbschema.reduce((acc, { Termintyp, Farbe }) => {
                acc[Termintyp] = Farbe;
                return acc;
            }, {});

            // Aktuell gültigen Dienstplan als Standard auswählen, sonst den ersten
            const heute = new Date().toISOString().slice(0, 10);
            const aktuell = dienstplaene.value.find(dp =>
                (dp.gueltigVon ?? dp.jahr + "-01-01") <= heute && heute <= (dp.gueltigBis ?? dp.jahr + "-12-31")
            );
            ausgewaehlteId.value = (aktuell ?? dienstplaene.value[0])?.id ?? null;
        });

        onUnmounted(() => {
            window.removeEventListener("resize", checkScreen);
        })

        const ausgewaehlterDienstplan = computed(() =>
            dienstplaene.value.find(s => s.id === ausgewaehlteId.value)
        );

        return {
            dienstplaene,
            attribute,
            client,
            istMobil,
            ausgewaehlteId,
            ausgewaehlterDienstplan,
            farbschema
        }
    },
    methods: {
        async downloadFile() {
            try {
                // Fetch the file as a blob
                const response = await axios.get("https://localhost:5173/src/components/Docs/Dienstplan.png", {
                    responseType: "blob",
                });

                // Create a Blob object and a temporary link
                const blob = new Blob([response.data], { type: "image/png" });
                const link = document.createElement("a");
                link.href = URL.createObjectURL(blob);
                link.download = "Dienstplan.png"; // Specify the file name
                link.click();

                // Clean up the URL object
                URL.revokeObjectURL(link.href);
            } catch (error) {
                console.error("Error downloading the file:", error);
            }
        },

        async pdfExport() {
            if (!this.ausgewaehlterDienstplan) return;
            
            applyPlugin(jsPDF);

            const doc = new jsPDF();
            const pageWidth = doc.internal.pageSize.width || doc.internal.pageSize.getWidth();

            const head = [
                ['Nr.', ...this.attribute.map(a => a.label)]
            ];

            const body = this.ausgewaehlterDienstplan.eintraege.map((eintrag, index) => {
                return [
                    index + 1,
                    ...this.attribute.map(a => eintrag[a.field] ?? '')
                ];
            });

            const parser = new DOMParser();

            const svgText = await fetch(logoUrl).then(r => r.text());
            const svgElement = parser.parseFromString(svgText, "image/svg+xml").documentElement;

            await svg2pdf(svgElement, doc, {
                x: 10,
                y: 10,
                width: 30,
                height: 30
            });

            const svgText2 = await fetch(logo2Url).then(r => r.text());
            const svgElement2 = parser.parseFromString(svgText2, "image/svg+xml").documentElement;

            await svg2pdf(svgElement2, doc, {
                x: pageWidth - 10 - 30,
                y: 10,
                width: 30,
                height: 30
            });

            doc.setFontSize(16);

            doc.text('Freiwillige Feuerwehr Belgershain', pageWidth / 2, 30, 'center');
            doc.text(`${this.ausgewaehlterDienstplan.bezeichnung}`, pageWidth / 2, 40, 'center');

            doc.autoTable({
                head,
                body,
                startY: 45,
                headStyles: {
                    fillColor: [176, 0, 0],
                    textColor: [255, 255, 255],
                    lineWidth: 0.2,
                    lineColor: [0, 0, 0],
                },
                bodyStyles: {
                    textColor: [0, 0, 0],
                    lineWidth: 0.2,
                    lineColor: [0, 0, 0],
                },

                didParseCell: (data) => {
                    if (data.section === "body" && data.column.index === 0) {
                        const rowIndex = data.row.index;
                        const eintrag = this.ausgewaehlterDienstplan.eintraege[rowIndex];
                        const hexColor = this.farbschema[eintrag.Termintyp];

                        if (hexColor) {
                            const rgb = hexToRgb(hexColor);
                            Object.values(data.row.cells).forEach(cell => {
                                cell.styles.fillColor = rgb;
                            });
                        }
                    }
                }
            });

            doc.setFontSize(10);
            doc.text(this.ausgewaehlterDienstplan.hinweistext ?? '', 20, doc.lastAutoTable.finalY + 10, { maxWidth: pageWidth - 40 });
    
            console.log(this.ausgewaehlterDienstplan);

            doc.autoTable({
                 theme: 'plain',
                body: [
                    [this.ausgewaehlterDienstplan.wehrleiter, this.ausgewaehlterDienstplan.gemeindewehrleiter, this.ausgewaehlterDienstplan.bürgermeister],
                    ['Wehrleiter FFw Belgershain', 'komm. Gemeindewehrleiter', 'Bürgermeister Gem. Belgershain'],
                ],
                startY: doc.lastAutoTable.finalY + 60,
            });

            doc.save( "Dienstplan_" + this.ausgewaehlterDienstplan.bezeichnung.replace(/\W+/g, "_") + ".pdf");
        },

        rowStyle(zeile) {
            return { backgroundColor: this.farbschema[zeile.Termintyp] }
        }
    },
};

function hexToRgb(hex) {
    const bigint = parseInt(hex.replace("#", ""), 16);
    return [
        (bigint >> 16) & 255,
        (bigint >> 8) & 255,
        bigint & 255
    ];
}

function setupStrapiClient() {
    const base = import.meta.env.VITE_STRAPI_URL.trim();
    const token = import.meta.env.VITE_STRAPI_API_TOKEN.trim();

    const baseURL = `${base}/api`;
    try {
        return strapi({
            baseURL,
            auth: token || undefined,
        });
    } catch (e) {
        console.error(e);
    }
}

function extractArray(candidate) {
    if (Array.isArray(candidate)) return candidate;
    if (Array.isArray(candidate?.data)) return candidate.data;
    if (Array.isArray(candidate?.results)) return candidate.results;
    return [];
}

</script>

<template>
    <h1>Dienstplan</h1>
    <div>
        <el-select
            v-model="ausgewaehlteId"
            placeholder="auswählen"
            style="width: 200px;margin-right:30px;">
            <el-option
                v-for="dienstplan in dienstplaene"
                :key="dienstplan.id"
                :label="dienstplan.bezeichnung"
                :value="dienstplan.id"
            />
        </el-select>
        <el-button @click="pdfExport">
            <el-icon :size="15">
                <Download/>
            </el-icon>
            herunterladen
        </el-button>
    </div>
    
    <div v-if="ausgewaehlterDienstplan">
        <table v-if="!istMobil" class="desktop-table" id="dienstplan-tabelle">
        <thead>
            <tr>
            <th>
                Nr.
            </th>
            <th v-for="attribut in attribute" :key="attribut.field">
                {{ attribut.label }}
            </th>
            </tr>
        </thead>
        <tbody>
            <tr v-for="(eintrag, index) in ausgewaehlterDienstplan.eintraege" :key="eintrag.id" :style="rowStyle(eintrag)">
            <td>
                {{ index + 1 }}
            </td>
            <td v-for="attribut in attribute" :key="attribut.field">
                {{ eintrag[attribut.field] }}
            </td>
            </tr>
        </tbody>
        </table>
        
        <div v-else class="card-list">
            <div v-for="eintrag in ausgewaehlterDienstplan.eintraege" :key="eintrag.id" class="card" :style="rowStyle(eintrag)">
                <div class="card-content">
                    <div v-for="attribut in attribute" :key="attribut.field" class="row">
                        <strong>{{ attribut.label }}</strong> {{ eintrag[attribut.field] }}
                    </div>
                    <div class="row">
                        <strong>Termintyp</strong> {{ eintrag["Termintyp"] }}
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<style>
.desktop-table {
    border-collapse: collapse;
    width: 100%;
}

.desktop-table thead {
    color: white;
    background-color: rgb(176, 0, 0);
}

.desktop-table th,
.desktop-table td {
    border: 1px solid black;
    padding: 8px 12px;
    text-align: left;
}
.card {
    margin: 5px;
    padding-top: 6px !important;
    padding-bottom: 6px !important;
}
table {
    margin-top: 10px;
}
</style>