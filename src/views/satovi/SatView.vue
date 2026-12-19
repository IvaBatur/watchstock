<script setup>
    import { ref, computed, onMounted } from 'vue'
    import { useSatoviStore } from '@/stores/satoviStore.js'
    import { useUserStore } from '@/stores/userStore.js'
    const satoviStore = useSatoviStore()
    const userStore = useUserStore()

    const props = defineProps(['satId'])

    const vrsta = ref('ulaz')
    const kolicina = ref(1)
    const spremanje = ref(false)
    const response = ref({ error: false, message: '' })

    const sat = computed(() => {
        return satoviStore.satovi.find(s => s.id === props.satId)
    })

    onMounted(async () => {
        await satoviStore.dohvatiSatove()
    })

    const spremi = async () => {
        if (kolicina.value < 1) {
            response.value.error = true
            response.value.message = 'Količina mora biti barem 1.'
            return
        }

        spremanje.value = true
        try {
            await satoviStore.promijeniStanje(props.satId, vrsta.value, kolicina.value, userStore.user.uid, userStore.ime)
            response.value.error = false
            response.value.message = 'Spremljeno.'
            kolicina.value = 1
        } catch (error) {
            response.value.error = true
            response.value.message = error.message
        }
        spremanje.value = false
    }

    const promijeniAktivan = async (aktivan) => {
        try {
            await satoviStore.postaviAktivan(props.satId, aktivan)
            response.value.error = false
            if (aktivan) {
                response.value.message = 'Sat je vraćen u inventar.'
            } else {
                response.value.message = 'Sat je arhiviran.'
            }
        } catch (error) {
            response.value.error = true
            response.value.message = error.message
        }
    }
</script>

<template>
    <div class="max-w-md mx-auto p-6">
        <RouterLink to="/satovi" class="text-blue-900 underline">Natrag na inventar</RouterLink>

        <div v-if="sat" class="bg-white p-6 rounded-xl shadow mt-4">
            <h1 class="text-2xl font-bold">{{ sat.marka }} {{ sat.model }}</h1>
            <p v-if="!sat.aktivan" class="text-gray-500 font-bold">Arhiviran</p>

            <div class="mt-3 text-gray-700">
                <p>Referentni broj: {{ sat.referentniBroj }}</p>
                <p>Cijena: {{ sat.cijena.toFixed(2) }} €</p>
                <p>Trenutno stanje: <b>{{ sat.kolicina }}</b></p>
            </div>

            <form v-if="sat.aktivan" @submit.prevent="spremi" class="flex flex-col gap-3 mt-6 pt-6 border-t">
                <h2 class="text-xl font-bold">Ulaz / izlaz robe</h2>

                <select v-model="vrsta" class="border rounded-lg p-2">
                    <option value="ulaz">Ulaz robe</option>
                    <option value="izlaz">Izlaz robe</option>
                </select>

                <input v-model.number="kolicina" type="number" min="1" class="border rounded-lg p-2">

                <button type="submit" :disabled="spremanje" class="bg-blue-900 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded-lg">
                    {{ spremanje ? 'Spremam...' : 'Spremi' }}
                </button>
            </form>

            <div class="mt-6 pt-6 border-t">
                <button v-if="sat.aktivan" @click="promijeniAktivan(false)" :disabled="sat.kolicina > 0" class="bg-gray-600 hover:bg-gray-800 disabled:bg-gray-300 text-white font-bold py-2 px-4 rounded-lg">
                    Arhiviraj
                </button>
                <p v-if="sat.aktivan && sat.kolicina > 0" class="text-sm text-gray-500 mt-1">
                    Arhivirati se može samo sat kojeg nema na stanju.
                </p>

                <button v-if="!sat.aktivan" @click="promijeniAktivan(true)" class="bg-emerald-600 hover:bg-emerald-800 text-white font-bold py-2 px-4 rounded-lg">
                    Vrati u inventar
                </button>
            </div>

            <p class="mt-4" :class="response.error ? 'text-rose-600' : 'text-emerald-600'">{{ response.message }}</p>
        </div>

        <div v-else class="mt-4 text-rose-600">
            Sat nije pronađen.
        </div>
    </div>
</template>