<script setup>
    import { ref } from 'vue'
    import { useRouter } from 'vue-router'
    import { useSatoviStore } from '@/stores/satoviStore.js'
    const satoviStore = useSatoviStore()
    const router = useRouter()

    const noviSat = ref({
        marka: '',
        model: '',
        referentniBroj: '',
        cijena: 0
    })
    const spremanje = ref(false)
    const response = ref({ error: false, message: '' })

    const spremi = async () => {
        if (noviSat.value.marka === '' || noviSat.value.model === '' || noviSat.value.referentniBroj === '') {
            response.value.error = true
            response.value.message = 'Sva polja su obavezna.'
            return
        }
        if (noviSat.value.cijena <= 0) {
            response.value.error = true
            response.value.message = 'Cijena mora biti veća od 0.'
            return
        }

        spremanje.value = true
        try {
            await satoviStore.dodajSat(noviSat.value)
            router.push('/satovi')
        } catch (error) {
            response.value.error = true
            response.value.message = 'Greška pri spremanju: ' + error.message
        }
        spremanje.value = false
    }
</script>

<template>
    <div class="p-6">
        <RouterLink to="/satovi" class="text-blue-600 underline">← Natrag na inventar</RouterLink>

        <form @submit.prevent="spremi" class="flex flex-col gap-3 w-80 mt-4">
            <h1 class="text-2xl font-bold">Novi sat</h1>

            <label>Marka</label>
            <input v-model="noviSat.marka" type="text" class="border rounded p-2">

            <label>Model</label>
            <input v-model="noviSat.model" type="text" class="border rounded p-2">

            <label>Referentni broj</label>
            <input v-model="noviSat.referentniBroj" type="text" class="border rounded p-2">

            <label>Cijena (€)</label>
            <input v-model.number="noviSat.cijena" type="number" step="0.01" class="border rounded p-2">

            <button type="submit" :disabled="spremanje" class="bg-blue-500 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded">
                {{ spremanje ? 'Spremam...' : 'Spremi' }}
            </button>

            <span :class="response.error ? 'text-rose-600' : 'text-emerald-600'">{{ response.message }}</span>
        </form>
    </div>
</template>