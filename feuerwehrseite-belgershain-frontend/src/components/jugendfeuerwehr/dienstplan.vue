<script>
import { ref, onMounted, onUnmounted, computed, watch } from "vue";
import { jsPDF } from "jspdf";
import { applyPlugin } from "jspdf-autotable";
import { svg2pdf } from "svg2pdf.js";
import logoUrl from "@/components/icons/logo_FW-belgershain-vektor.svg";
import logo2Url from "@/components/icons/feuerwehr-loschen-bergen-retten.svg";
import {
    setupStrapiClient,
    ladeTerminplaene,
    ladeFarbschema,
    termineAusBereich,
    sortiereUndFormatiere,
    formatiereUhrzeit,
    hexToRgb,
    roh,
} from "@/utils/terminplan";

const HALBJAHRE = [
    { wert: 1, label: "1. Halbjahr", bereich: "DienstplanJugendHalbjahr1" },
    { wert: 2, label: "2. Halbjahr", bereich: "DienstplanJugendHalbjahr2" },
];

const WOCHENTAGE_KURZ = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

/** Date → "Fr. 21.08.2026" (wie auf dem Aushang der Jugendfeuerwehr). */
function formatiereJugendDatum(d) {
    const tt = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return `${WOCHENTAGE_KURZ[d.getDay()]}. ${tt}.${mm}.${d.getFullYear()}`;
}

const ORANGE = [255, 140, 0];

export default {
    setup() {
        const client = setupStrapiClient();
        const terminplaene = ref([]);
        const farbschema = ref({});
        const istMobil = ref(false);
        const ladeFehler = ref(null);
        const ausgewaehlterJahr = ref(null);
        const ausgewaehltesHalbjahr = ref(1);

        const checkScreen = () => {
            istMobil.value = window.innerWidth <= 768;
        };

        /** Alle Jugend-Dienstpläne, gruppiert nach Jahr und Halbjahr. */
        const jugendplaene = computed(() =>
            terminplaene.value
                .map((terminplan) => ({
                    jahr: terminplan.Jahr,
                    halbjahre: Object.fromEntries(
                        HALBJAHRE.map(({ wert, bereich }) => {
                            const kopf = roh(terminplan[bereich]);
                            return [
                                wert,
                                kopf
                                    ? {
                                          ...kopf,
                                          eintraege: sortiereUndFormatiere(
                                              termineAusBereich(terminplan, bereich),
                                              formatiereJugendDatum
                                          ),
                                      }
                                    : null,
                            ];
                        })
                    ),
                }))
                .sort((a, b) => String(b.jahr).localeCompare(String(a.jahr)))
        );

        const ausgewaehlterPlan = computed(() => {
            const jahr = jugendplaene.value.find((p) => p.jahr === ausgewaehlterJahr.value);
            return jahr?.halbjahre?.[ausgewaehltesHalbjahr.value] ?? null;
        });

        const halbjahrLabel = computed(
            () => HALBJAHRE.find((h) => h.wert === ausgewaehltesHalbjahr.value)?.label ?? ""
        );

        const beginn = computed(() => formatiereUhrzeit(ausgewaehlterPlan.value?.Beginn, "."));

        /** Standard: Halbjahr, in dem heute liegt – sonst das erste mit Terminen. */
        function standardHalbjahr(jahr) {
            const plan = jugendplaene.value.find((p) => p.jahr === jahr);
            if (!plan) return 1;
            const heute = new Date();
            if (String(heute.getFullYear()) === String(jahr)) {
                return heute.getMonth() < 6 ? 1 : 2;
            }
            const mitTerminen = HALBJAHRE.find((h) => plan.halbjahre[h.wert]?.eintraege?.length);
            return mitTerminen?.wert ?? 1;
        }

        watch(ausgewaehlterJahr, (jahr) => {
            if (jahr) ausgewaehltesHalbjahr.value = standardHalbjahr(jahr);
        });

        onMounted(async () => {
            checkScreen();
            window.addEventListener("resize", checkScreen);

            try {
                terminplaene.value = await ladeTerminplaene(client);
                farbschema.value = await ladeFarbschema(client);
            } catch (e) {
                console.error(e);
                ladeFehler.value = "Der Dienstplan konnte nicht geladen werden.";
            }

            const aktuellesJahr = String(new Date().getFullYear());
            ausgewaehlterJahr.value =
                jugendplaene.value.find((p) => p.jahr === aktuellesJahr)?.jahr ??
                jugendplaene.value[0]?.jahr ??
                null;
        });

        onUnmounted(() => {
            window.removeEventListener("resize", checkScreen);
        });

        return {
            halbjahre: HALBJAHRE,
            jugendplaene,
            farbschema,
            istMobil,
            ladeFehler,
            ausgewaehlterJahr,
            ausgewaehltesHalbjahr,
            ausgewaehlterPlan,
            halbjahrLabel,
            beginn,
        };
    },

    methods: {
        rowStyle(zeile) {
            return { backgroundColor: this.farbschema?.[zeile.Termintyp] };
        },

        async ladeSvg(url) {
            const text = await fetch(url).then((r) => r.text());
            return new DOMParser().parseFromString(text, "image/svg+xml").documentElement;
        },

        async pdfExport() {
            const plan = this.ausgewaehlterPlan;
            if (!plan) return;

            applyPlugin(jsPDF);

            const doc = new jsPDF();
            const pageWidth = doc.internal.pageSize.getWidth();
            const rand = 20;

            await svg2pdf(await this.ladeSvg(logo2Url), doc, { x: 10, y: 10, width: 30, height: 30 });
            await svg2pdf(await this.ladeSvg(logoUrl), doc, { x: pageWidth - 10 - 30, y: 10, width: 30, height: 30 });

            doc.setFont("helvetica", "bold");
            doc.setTextColor(...ORANGE);
            doc.setFontSize(20);
            doc.text("Dienstplan der Jugendfeuerwehr", pageWidth / 2, 25, { align: "center" });
            doc.setFontSize(14);
            doc.text(`${this.halbjahrLabel} ${this.ausgewaehlterJahr}`, pageWidth / 2, 34, { align: "center" });
            doc.setTextColor(0, 0, 0);
            doc.setFont("helvetica", "normal");

            doc.autoTable({
                head: [["Datum", "Thema"]],
                body: plan.eintraege.map((e) => [e.Datum, e.Thema]),
                startY: 45,
                margin: { left: rand, right: rand },
                columnStyles: { 0: { cellWidth: 40 } },
                headStyles: {
                    fillColor: ORANGE,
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
                    if (data.section !== "body") return;
                    const eintrag = plan.eintraege[data.row.index];
                    const hexColor = this.farbschema?.[eintrag?.Termintyp];
                    if (hexColor) data.cell.styles.fillColor = hexToRgb(hexColor);
                },
            });

            let y = doc.lastAutoTable.finalY + 5;
            doc.setFont("helvetica", "italic");
            doc.setFontSize(9);
            doc.text("Dienstplanänderung unter Vorbehalt", rand, y);

            y += 12;
            doc.setFontSize(11);
            doc.setFont("helvetica", "normal");
            doc.text("Beginn Jugendfeuerwehr-Dienst:", rand, y);
            doc.setFont("helvetica", "bold");
            doc.text(`${this.beginn} Uhr`, rand + 65, y);

            y += 8;
            doc.setFont("helvetica", "normal");
            doc.text("Treffpunkt:", rand, y);
            doc.setFont("helvetica", "bold");
            doc.text(plan.Treffpunkt ?? "", rand + 65, y);

            doc.setFont("helvetica", "normal");
            if (plan.Hinweistext) {
                y += 12;
                const zeilen = doc.splitTextToSize(plan.Hinweistext, pageWidth - 2 * rand);
                doc.text(zeilen, rand, y);
                y += zeilen.length * 5;
            }

            if (plan.Schlusstext) {
                y += 8;
                doc.setFont("helvetica", "italic");
                doc.text(plan.Schlusstext, pageWidth / 2, y, { align: "center" });
                doc.setFont("helvetica", "normal");
            }

            doc.autoTable({
                theme: "plain",
                startY: y + 15,
                margin: { left: rand, right: rand },
                styles: { halign: "center", fontSize: 10, cellPadding: 0.8 },
                body: [
                    [plan.Jugendwart ?? "", plan.Wehrleiter ?? "", plan.Bürgermeister ?? ""],
                    [plan.JugendwartFunktion ?? "", "Wehrleiter FFw Belgershain", "Bürgermeister Gem. Belgershain"],
                    [plan.JugendwartTelefon ?? "", "", ""],
                ],
                didParseCell: (data) => {
                    if (data.row.index > 0) data.cell.styles.fontStyle = "italic";
                },
            });

            if (plan.E_Mail) {
                doc.setFontSize(10);
                doc.setTextColor(120, 120, 120);
                doc.text(
                    `Welche Frage können wir dir beantworten?   ${plan.E_Mail}`,
                    pageWidth / 2,
                    doc.lastAutoTable.finalY + 15,
                    { align: "center" }
                );
            }

            doc.save(`Dienstplan_Jugendfeuerwehr_${this.ausgewaehlterJahr}_${this.ausgewaehltesHalbjahr}_Halbjahr.pdf`);
        },
    },
};
</script>

<template>
    <h1>Dienstplan der Jugendfeuerwehr</h1>
    <div>
        <el-select
            v-model="ausgewaehlterJahr"
            placeholder="Jahr"
            style="width: 120px; margin-right: 15px;">
            <el-option
                v-for="plan in jugendplaene"
                :key="plan.jahr"
                :label="plan.jahr"
                :value="plan.jahr"
            />
        </el-select>
        <el-select
            v-model="ausgewaehltesHalbjahr"
            placeholder="Halbjahr"
            style="width: 150px; margin-right: 30px;">
            <el-option
                v-for="halbjahr in halbjahre"
                :key="halbjahr.wert"
                :label="halbjahr.label"
                :value="halbjahr.wert"
            />
        </el-select>
        <el-button :disabled="!ausgewaehlterPlan?.eintraege?.length" @click="pdfExport">
            <el-icon :size="15">
                <Download/>
            </el-icon>
            herunterladen
        </el-button>
    </div>

    <p v-if="ladeFehler" class="jugend-hinweis">{{ ladeFehler }}</p>

    <div v-else-if="ausgewaehlterPlan" class="jugend-dienstplan">
        <p v-if="!ausgewaehlterPlan.eintraege.length" class="jugend-hinweis">
            Für dieses Halbjahr sind noch keine Termine eingetragen.
        </p>

        <template v-else>
            <table v-if="!istMobil" class="jugend-tabelle">
                <thead>
                    <tr>
                        <th class="spalte-datum">Datum</th>
                        <th>Thema</th>
                    </tr>
                </thead>
                <tbody>
                    <tr
                        v-for="eintrag in ausgewaehlterPlan.eintraege"
                        :key="eintrag.id ?? eintrag.Datum + eintrag.Thema"
                        :style="rowStyle(eintrag)">
                        <td>{{ eintrag.Datum }}</td>
                        <td>{{ eintrag.Thema }}</td>
                    </tr>
                </tbody>
            </table>

            <div v-else class="card-list">
                <div
                    v-for="eintrag in ausgewaehlterPlan.eintraege"
                    :key="eintrag.id ?? eintrag.Datum + eintrag.Thema"
                    class="card"
                    :style="rowStyle(eintrag)">
                    <div class="card-content">
                        <div class="row"><strong>Datum</strong> {{ eintrag.Datum }}</div>
                        <div class="row"><strong>Thema</strong> {{ eintrag.Thema }}</div>
                    </div>
                </div>
            </div>

            <p class="vorbehalt">Dienstplanänderung unter Vorbehalt</p>
        </template>

        <dl class="jugend-info">
            <dt>Beginn Jugendfeuerwehr-Dienst:</dt>
            <dd>{{ beginn }} Uhr</dd>
            <dt>Treffpunkt:</dt>
            <dd>{{ ausgewaehlterPlan.Treffpunkt }}</dd>
        </dl>

        <p v-if="ausgewaehlterPlan.Hinweistext" class="jugend-text">{{ ausgewaehlterPlan.Hinweistext }}</p>
        <p v-if="ausgewaehlterPlan.Schlusstext" class="jugend-schluss">{{ ausgewaehlterPlan.Schlusstext }}</p>

        <div class="jugend-unterschriften">
            <div>
                <div class="name">{{ ausgewaehlterPlan.Jugendwart }}</div>
                <div class="funktion">{{ ausgewaehlterPlan.JugendwartFunktion }}</div>
                <div v-if="ausgewaehlterPlan.JugendwartTelefon" class="funktion">
                    <a :href="'tel:' + ausgewaehlterPlan.JugendwartTelefon.replace(/\s+/g, '')">
                        {{ ausgewaehlterPlan.JugendwartTelefon }}
                    </a>
                </div>
            </div>
            <div>
                <div class="name">{{ ausgewaehlterPlan.Wehrleiter }}</div>
                <div class="funktion">Wehrleiter FFw Belgershain</div>
            </div>
            <div>
                <div class="name">{{ ausgewaehlterPlan.Bürgermeister }}</div>
                <div class="funktion">Bürgermeister Gem. Belgershain</div>
            </div>
        </div>

        <p v-if="ausgewaehlterPlan.E_Mail" class="jugend-kontakt">
            Welche Frage können wir dir beantworten?
            <a :href="'mailto:' + ausgewaehlterPlan.E_Mail">{{ ausgewaehlterPlan.E_Mail }}</a>
        </p>
    </div>

    <p v-else-if="ausgewaehlterJahr" class="jugend-hinweis">
        Für dieses Halbjahr ist noch kein Dienstplan angelegt.
    </p>
</template>

<style scoped>
.jugend-tabelle {
    border-collapse: collapse;
    width: 100%;
    margin-top: 10px;
}

.jugend-tabelle thead {
    color: white;
    background-color: rgb(255, 140, 0);
}

.jugend-tabelle th,
.jugend-tabelle td {
    border: 1px solid black;
    padding: 6px 12px;
    text-align: left;
}

.spalte-datum {
    width: 180px;
}

.vorbehalt {
    font-style: italic;
    font-size: 0.9em;
    margin-top: 4px;
}

.jugend-info {
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: 6px 12px;
    margin-top: 24px;
}

.jugend-info dd {
    margin: 0;
    font-weight: bold;
}

.jugend-text {
    margin-top: 20px;
    text-align: justify;
}

.jugend-schluss {
    text-align: center;
    font-style: italic;
    margin-top: 16px;
}

.jugend-unterschriften {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    margin-top: 32px;
    text-align: center;
}

.jugend-unterschriften .funktion {
    font-style: italic;
    font-size: 0.9em;
}

.jugend-kontakt {
    margin-top: 32px;
    text-align: center;
    color: #777;
}

.jugend-hinweis {
    margin-top: 16px;
}

.card {
    margin: 5px;
    padding-top: 6px !important;
    padding-bottom: 6px !important;
}

@media (max-width: 768px) {
    .jugend-unterschriften {
        grid-template-columns: 1fr;
    }
}
</style>
