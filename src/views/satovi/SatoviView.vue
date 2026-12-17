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
<div class="p-6">
    <div class="flex justify-between items-center mb-4">
    <h1 class="text-3xl font-bold">Inventar satova</h1>
    <RouterLink
        to="/satovi/novi"
        class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
    >
        + Dodaj sat
    </RouterLink>
    </div>

    <input
    v-model="pretraga"
    type="text"
    placeholder="Pretraži po marki ili modelu..."
    class="border rounded p-2 mb-4 w-80"
    />
    <label class="ml-4">
    <input v-model="prikaziArhivirane" type="checkbox" /> Prikaži arhivirane
    </label>
    <p v-if="response.error" class="text-rose-600 mb-4">
    {{ response.message }}
    </p>

    <table class="w-full border">
    <thead class="bg-gray-100">
        <tr>
        <th class="border p-2 text-left">Marka</th>
        <th class="border p-2 text-left">Model</th>
        <th class="border p-2 text-left">Referentni broj</th>
        <th class="border p-2 text-right">Cijena</th>
        <th class="border p-2 text-right">Količina</th>
        </tr>
    </thead>
    <tbody>
        <tr
        v-for="sat in filtriraniSatovi"
        :key="sat.id"
        :class="sat.aktivan ? '' : 'text-gray-400'"
        >
        <td class="border p-2">{{ sat.marka }}</td>
        <td class="border p-2">
            <RouterLink
            :to="`/satovi/${sat.id}`"
            class="text-blue-600 underline"
            >{{ sat.model }}</RouterLink
            >
        </td>
        <td class="border p-2">{{ sat.referentniBroj }}</td>
        <td class="border p-2 text-right">{{ sat.cijena.toFixed(2) }} €</td>
        <td class="border p-2 text-right">{{ sat.kolicina }}</td>
        </tr>
        <tr v-if="filtriraniSatovi.length === 0">
        <td colspan="5" class="border p-2 text-center text-gray-500">
            Nema satova.
        </td>
        </tr>
    </tbody>
    <tfoot>
        <tr class="font-bold bg-gray-100">
        <td colspan="3" class="border p-2 text-right">Ukupno:</td>
        <td class="border p-2 text-right">
            {{ satoviStore.ukupnaVrijednost.toFixed(2) }} €
        </td>
        <td class="border p-2 text-right">
            {{ satoviStore.ukupnaKolicina }}
        </td>
        </tr>
    </tfoot>
    </table>
</div>
</template>
