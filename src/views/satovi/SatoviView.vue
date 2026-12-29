<script setup>
import { ref, computed, onMounted } from "vue";
import { useSatoviStore } from "@/stores/satoviStore.js";
const satoviStore = useSatoviStore();

const pretraga = ref("");
const prikaziArhivirane = ref(false);
const response = ref({ error: false, message: "" });
const filtriraniSatovi = computed(() => {
const tekst = pretraga.value.toLowerCase();
let popis = satoviStore.aktivniSatovi;
if (prikaziArhivirane.value) {
    popis = satoviStore.satovi;
}
return popis.filter(
    (sat) =>
    sat.marka.toLowerCase().includes(tekst) ||
    sat.model.toLowerCase().includes(tekst),
);
});
const ukupnoKolicina = computed(() =>
    filtriraniSatovi.value.reduce((zbroj, sat) => zbroj + sat.kolicina, 0)
)

const ukupnoVrijednost = computed(() =>
    filtriraniSatovi.value.reduce((zbroj, sat) => zbroj + sat.cijena * sat.kolicina, 0)
)
onMounted(async () => {
try {
    await satoviStore.dohvatiSatove();
} catch (error) {
    response.value.error = true;
    response.value.message = "Greška pri dohvaćanju satova: " + error.message;
}
});
</script>

<template>
    <div class="max-w-5xl mx-auto p-6">
        <div class="flex justify-between items-center mb-4">
            <h1 class="text-3xl font-bold">Inventar satova</h1>
            <RouterLink to="/satovi/novi" class="bg-blue-900 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg">
                + Dodaj sat
            </RouterLink>
        </div>

        <div class="flex items-center gap-4 mb-4">
            <input v-model="pretraga" type="text" placeholder="Pretraži po marki ili modelu..." class="border rounded-lg p-2 w-80 bg-white">
            <label>
                <input v-model="prikaziArhivirane" type="checkbox"> Prikaži arhivirane
            </label>
        </div>

        <p v-if="response.error" class="text-rose-600 mb-4">{{ response.message }}</p>

        <div class="bg-white rounded-xl shadow overflow-hidden">
            <table class="w-full">
                <thead class="bg-blue-900 text-white">
                    <tr>
                        <th class="p-3 text-left">Marka</th>
                        <th class="p-3 text-left">Model</th>
                        <th class="p-3 text-left">Referentni broj</th>
                        <th class="p-3 text-right">Cijena</th>
                        <th class="p-3 text-right">Količina</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="sat in filtriraniSatovi" :key="sat.id" class="border-t hover:bg-gray-50" :class="sat.aktivan ? '' : 'text-gray-400'">
                        <td class="p-3">{{ sat.marka }}</td>
                        <td class="p-3">
                            <RouterLink :to="`/satovi/${sat.id}`" class="text-blue-900 underline">{{ sat.model }}</RouterLink>
                        </td>
                        <td class="p-3">{{ sat.referentniBroj }}</td>
                        <td class="p-3 text-right">{{ sat.cijena.toFixed(2) }} €</td>
                        <td class="p-3 text-right">{{ sat.kolicina }}</td>
                    </tr>
                    <tr v-if="filtriraniSatovi.length === 0">
                        <td colspan="5" class="p-3 text-center text-gray-500">Nema satova.</td>
                    </tr>
                </tbody>
                <tfoot class="bg-gray-100 font-bold border-t">
                    <tr>
                        <td colspan="3" class="p-3 text-right">Ukupno:</td>
                        <td class="p-3 text-right">{{ ukupnoVrijednost.toFixed(2) }} €</td>
                        <td class="p-3 text-right">{{ ukupnoKolicina }}</td>
                    </tr>
                </tfoot>
            </table>
        </div>
    </div>
</template>