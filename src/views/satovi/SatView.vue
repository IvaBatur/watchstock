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
</script>

<template>
    <div class="p-6">
        <RouterLink to="/satovi" class="text-blue-600 underline">← Natrag na inventar</RouterLink>

        <div v-if="sat" class="mt-4">
            <h1 class="text-2xl font-bold">{{ sat.marka }} {{ sat.model }}</h1>
            <p>Referentni broj: {{ sat.referentniBroj }}</p>
            <p>Cijena: {{ sat.cijena.toFixed(2) }} €</p>
            <p>Trenutno stanje: <b>{{ sat.kolicina }}</b></p>

            <form @submit.prevent="spremi" class="flex flex-col gap-3 w-80 mt-6">
                <h2 class="text-xl font-bold">Ulaz / izlaz robe</h2>

                <select v-model="vrsta" class="border rounded p-2">
                    <option value="ulaz">Ulaz robe</option>
                    <option value="izlaz">Izlaz robe</option>
                </select>

                <input v-model.number="kolicina" type="number" min="1" class="border rounded p-2">

                <button type="submit" :disabled="spremanje" class="bg-blue-500 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded">
                    {{ spremanje ? 'Spremam...' : 'Spremi' }}
                </button>

                <span :class="response.error ? 'text-rose-600' : 'text-emerald-600'">{{ response.message }}</span>
            </form>
        </div>
        <div v-else class="mt-4 text-rose-600">
            Sat nije pronađen.
        </div>
    </div>
</template>