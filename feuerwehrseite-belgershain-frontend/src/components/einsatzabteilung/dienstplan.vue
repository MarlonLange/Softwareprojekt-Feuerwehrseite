<script>
 import axios from "axios";

export default {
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
</script>

<template>
        <h1>Dienstplan</h1>
        <div> 
            <el-select
            v-model="value"
            placeholder="Select"
            style="width: 150px;margin-right:30px;">
            <el-option
             v-for="item in options"
            :key="item.value"
            :label="item.label"
            :value="item.value"
            />
            </el-select>
             <el-button @click="downloadFile">
                <el-icon :size="15">
                <Download/>
                </el-icon>
                herunterladen
            </el-button>
        </div>    
        <img src="../Docs/Dienstplan.png" alt="Dienstplan"
        style="width: 300px;margin-top:20px">
</template>