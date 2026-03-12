<script>
import axios from "axios";
import { strapi } from "@strapi/client"
import { ref, onMounted, onUnmounted, computed } from "vue";
import { jsPDF } from "jspdf";
import { applyPlugin } from 'jspdf-autotable'

export default {
    setup() {
        const dienstplaene = ref([]);

        const attribute = [
            { field: "Tag",              label: "Tag"              },
            { field: "Datum",            label: "Datum"            },
            { field: "Thema",            label: "Thema"            },
            { field: "Gruppe",           label: "Gruppe"           },
            { field: "Verantwortlicher", label: "Verantwortlicher" },
        ];

        const client = setupStrapiClient();
        const istMobil = ref(false);
        const farbschema = ref(null);

        const checkScreen = () => {
            istMobil.value = window.innerWidth <= 768; // Breakpoint
        };
        
        const ausgewaehlterTitel = ref(null);

        onMounted(async () => {
            checkScreen();
            window.addEventListener("resize", checkScreen);

            const res = await client.collection("dienstplans").find({
                populate: "*",
            });

            const dienstplaeneCms = Array.isArray(res?.data) ? res.data : [];
            
            dienstplaene.value = [];

            for (const dp of dienstplaeneCms) {
                const dpRaw = dp?.attributes ?? dp;

                // Attempt to locate entries across common Strapi shapes
                const entriesCandidate =
                    dpRaw?.Dienstplaneintrag ??
                    dpRaw?.dienstplaneintrag ??
                    dpRaw?.Dienstplaneintrags ??
                    dpRaw?.dienstplaneintrags ??
                    dpRaw?.entries ??
                    [];

                const titel = dpRaw?.Titel;
                const hinweistext = dpRaw?.Hinweistext;

                const eintraege = extractArray(entriesCandidate);

                dienstplaene.value.push({
                    titel,
                    hinweistext,
                    eintraege: eintraege.map(eintrag => ({
                        ...eintrag,
                        Datum: new Date(eintrag.Datum).toLocaleDateString("de-DE", { dateStyle: "medium" })
                    })).sort((a, b) => b.Datum.localeCompare(a.Datum))
                });
            }
        
            farbschema.value = (await client.collection("dienstplanfarbschema").find({
                populate: "*",
            })).data.Farbschema.reduce((acc, { Termintyp, Farbe }) => {
                acc[Termintyp] = Farbe;
                return acc;
            }, {});

            // Ersten Dienstplan als Standard auswählen
            ausgewaehlterTitel.value = dienstplaene.value[0]?.titel ?? null;
        });

        onUnmounted(() => {
            window.removeEventListener("resize", checkScreen);
        })

        const ausgewaehlterDienstplan = computed(() =>
            dienstplaene.value.find(s => s.titel === ausgewaehlterTitel.value)
        );

        return {
            dienstplaene,
            attribute,
            client,
            istMobil,
            ausgewaehlterTitel,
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

        pdfExport() {
            applyPlugin(jsPDF);

            const doc = new jsPDF();

            if (!this.ausgewaehlterDienstplan) return;

            const head = [
                ['Nr.', ...this.attribute.map(a => a.label)]
            ];

            const body = this.ausgewaehlterDienstplan.eintraege.map((eintrag, index) => {
                return [
                    index + 1,
                    ...this.attribute.map(a => eintrag[a.field] ?? '')
                ];
            });

            doc.setFontSize(16);

            doc.text(`${this.ausgewaehlterTitel}`, 14, 15);

            doc.autoTable({
                head,
                body,
                startY: 20,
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
            
            doc.save("Dienstplan.pdf");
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
            v-model="ausgewaehlterTitel"
            placeholder="auswählen"
            style="width: 150px;margin-right:30px;">
            <el-option
                v-for="dienstplan in dienstplaene"
                :key="dienstplan.titel"
                :label="dienstplan.titel"
                :value="dienstplan.titel"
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
            <div v-for="attribut in attribute" :key="attribut.field" class="row">
            <strong>{{ attribut.label }}</strong> {{ eintrag[attribut.field] }}
            </div>
        </div>
        </div>

        <p>
            {{ ausgewaehlterDienstplan.hinweistext }}
        </p>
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
</style>