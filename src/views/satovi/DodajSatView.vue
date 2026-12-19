<script setup>
    import { ref, onMounted } from 'vue'
    import { useRouter } from 'vue-router'
    import { useSatoviStore } from '@/stores/satoviStore.js'
    import { useUserStore } from '@/stores/userStore.js'
    const userStore = useUserStore()
    const satoviStore = useSatoviStore()
    const router = useRouter()

    const noviSat = ref({
        marka: '',
        model: '',
        referentniBroj: '',
        cijena: 0,
        kolicina: 1,
    })
    const spremanje = ref(false)
    const response = ref({ error: false, message: '' })
        onMounted(async () => {
        await satoviStore.dohvatiSatove()
    })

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
                if (noviSat.value.kolicina < 0 || !Number.isInteger(noviSat.value.kolicina)) {
            response.value.error = true
            response.value.message = 'Količina mora biti cijeli broj, 0 ili veći.'
            return
        }
        const referentni = noviSat.value.referentniBroj.trim().toUpperCase()
        const postoji = satoviStore.satovi.find(sat => sat.referentniBroj.toUpperCase() === referentni)
        if (postoji) {
            response.value.error = true
            response.value.message = 'Sat s referentnim brojem ' + referentni + ' već postoji.'
            return
        }
        spremanje.value = true
        try {
            await satoviStore.dodajSat(noviSat.value, userStore.user.uid, userStore.ime)
            router.push('/satovi')
        } catch (error) {
            response.value.error = true
            response.value.message = 'Greška pri spremanju: ' + error.message
        }
        spremanje.value = false
    }
</script>

<template>
    <div class="max-w-md mx-auto p-6">
        <RouterLink to="/satovi" class="text-blue-900 underline">Natrag na inventar</RouterLink>

        <form @submit.prevent="spremi" class="flex flex-col gap-3 bg-white p-6 rounded-xl shadow mt-4">
            <h1 class="text-2xl font-bold">Novi sat</h1>

            <label>Marka</label>
            <input v-model="noviSat.marka" type="text" class="border rounded-lg p-2">

            <label>Model</label>
            <input v-model="noviSat.model" type="text" class="border rounded-lg p-2">

            <label>Referentni broj</label>
            <input v-model="noviSat.referentniBroj" type="text" class="border rounded-lg p-2">

            <label>Cijena (€)</label>
            <input v-model.number="noviSat.cijena" type="number" step="0.01" class="border rounded-lg p-2">

            <label>Količina (koliko ih je stiglo)</label>
            <input v-model.number="noviSat.kolicina" type="number" min="0" class="border rounded-lg p-2">

            <button type="submit" :disabled="spremanje" class="bg-blue-900 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded-lg">
                {{ spremanje ? 'Spremam...' : 'Spremi' }}
            </button>

            <span :class="response.error ? 'text-rose-600' : 'text-emerald-600'">{{ response.message }}</span>
        </form>
    </div>
</template>