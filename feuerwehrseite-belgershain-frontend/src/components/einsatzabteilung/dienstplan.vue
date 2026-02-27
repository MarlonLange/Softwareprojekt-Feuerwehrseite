<script>
import axios from "axios";
import { strapi } from "@strapi/client"
import { ref, onMounted, onUnmounted, computed } from "vue";

export default {
    setup() {
        const dienstplaene = ref([]);

        const attribute = [
            { field: "Tag",              label: "Tag"              },
            { field: "Datum",            label: "Datum"            },
            { field: "Thema",            label: "Thema"            },
            { field: "Gruppe",           label: "Datum"            },
            { field: "Verantwortlicher", label: "Verantwortlicher" },
        ];

        const client = setupStrapiClient();/* strapi({
            baseURL: `${import.meta.env.VITE_STRAPI_URL}/api`,
            auth: `${import.meta.env.VITE_STRAPI_API_TOKEN}`,
        }); */

        const istMobil = ref(false);

        const checkScreen = () => {
            istMobil.value = window.innerWidth <= 768; // Breakpoint
        };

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

                // console.log(dpRaw);
                const titel = dpRaw?.Titel;

                const eintraege = extractArray(entriesCandidate);

                console.log(eintraege)

                dienstplaene.value.push({
                    titel,
                    eintraege: eintraege.map(eintrag => ({
                        ...eintrag,
                        Datum: new Date(eintrag.Datum).toLocaleDateString("de-DE", { dateStyle: "medium" })
                    }))
                });
            }
        });

        onUnmounted(() => {
            window.removeEventListener("resize", checkScreen);
        })

        const ausgewaehlterTitel = ref('')

        const ausgewaehlterDienstplan = computed(() =>
            dienstplaene.value.find(s => s.titel === ausgewaehlterTitel.value)
        )
        
        return {
            dienstplaene,
            attribute,
            client,
            istMobil,
            ausgewaehlterTitel,
            ausgewaehlterDienstplan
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
    },
};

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

function normalizeISODate(value) {
    if (!value) return null;
    const s = String(value).trim();
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

function normalizeHHMM(value) {
    if (!value) return "";
    const s = String(value).trim().replace(".", ":");
    const parts = s.split(":");
    if (parts.length < 2) return "";
    const h = Number(parts[0]);
    const m = Number(parts[1]);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return "";
    const hh = String(Math.max(0, Math.min(23, h))).padStart(2, "0");
    const mm = String(Math.max(0, Math.min(59, m))).padStart(2, "0");
    return `${hh}:${mm}`;
}

function extractArray(candidate) {
    if (Array.isArray(candidate)) return candidate;
    if (Array.isArray(candidate?.data)) return candidate.data;
    if (Array.isArray(candidate?.results)) return candidate.results;
    return [];
}

const colorScheme = {
    Dienst: "#e53935",
    Arbeitseinsatz: "#1e88e5",
    Weiterbildung: "#1e88e5",
    Veranstaltung: "#1e88e5",
    "wichtiger Dienst/Sicherheitsbelehrung": "#1e88e5",
};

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
        <el-button @click="downloadFile">
            <el-icon :size="15">
                <Download/>
            </el-icon>
            herunterladen
        </el-button>
    </div>
    <!-- <img src="../Docs/Dienstplan.png" alt="Dienstplan"
    style="width: 300px;margin-top:20px"> -->
    
    <div v-if="ausgewaehlterDienstplan">
        <table v-if="!istMobil" class="desktop-table">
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
            <tr v-for="(eintrag, index) in ausgewaehlterDienstplan.eintraege" :key="eintrag.id">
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
        <div v-for="eintrag in ausgewaehlterDienstplan.eintraege" :key="eintrag.id" class="card">
            <div v-for="attribut in attribute" :key="attribut.field" class="row">
            <strong>{{ attribut.label }}</strong> {{ eintrag[attribut.field] }}
            </div>
        </div>
        </div>
    </div>
</template>
