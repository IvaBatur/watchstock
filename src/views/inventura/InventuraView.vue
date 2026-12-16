<script setup>
    import { ref, computed, onMounted } from 'vue'
    import { useSatoviStore } from '@/stores/satoviStore.js'
    import { useUserStore } from '@/stores/userStore.js'
    const satoviStore = useSatoviStore()
    const userStore = useUserStore()
    
    const izbrojano = ref({})
    const spremanje = ref(false)
    const response = ref({ error: false, message: '' })

    const razlike = computed(() => {
        return satoviStore.aktivniSatovi.filter(sat => izbrojano.value[sat.id] !== sat.kolicina)
    })

    onMounted(async () => {
        await satoviStore.dohvatiSatove()
        for (const sat of satoviStore.aktivniSatovi) {
            izbrojano.value[sat.id] = sat.kolicina
        }
    })

    const spremi = async () => {
        for (const sat of satoviStore.aktivniSatovi) {
            const broj = izbrojano.value[sat.id]
            if (broj === '' || broj < 0 || !Number.isInteger(broj)) {
                response.value.error = true
                response.value.message = 'Neispravan broj za sat ' + sat.marka + ' ' + sat.model + '.'
                return
            }
        }

        spremanje.value = true
        try {
            const zaIspravak = razlike.value
            for (const sat of zaIspravak) {
                await satoviStore.korekcija(sat.id, izbrojano.value[sat.id], userStore.user.uid, userStore.ime)
            }
            await satoviStore.dohvatiSatove()
            response.value.error = false
            response.value.message = 'Inventura spremljena. Ispravljeno satova: ' + zaIspravak.length
        } catch (error) {
            response.value.error = true
            response.value.message = 'Greška pri spremanju: ' + error.message
        }
        spremanje.value = false
    }
</script>

<template>
    <div class="p-6">
        <h1 class="text-3xl font-bold mb-2">Inventura</h1>
        <p class="mb-4">Upiši koliko je satova stvarno izbrojano u trgovini.</p>

        <table class="w-full border">
            <thead class="bg-gray-100">
                <tr>
                    <th class="border p-2 text-left">Sat</th>
                    <th class="border p-2 text-right">U aplikaciji</th>
                    <th class="border p-2 text-right">Izbrojano</th>
                    <th class="border p-2 text-right">Razlika</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="sat in satoviStore.aktivniSatovi" :key="sat.id">
                    <td class="border p-2">{{ sat.marka }} {{ sat.model }}</td>
                    <td class="border p-2 text-right">{{ sat.kolicina }}</td>
                    <td class="border p-2 text-right">
                        <input v-model.number="izbrojano[sat.id]" type="number" min="0" class="border rounded p-1 w-24 text-right">
                    </td>
                    <td class="border p-2 text-right" :class="izbrojano[sat.id] !== sat.kolicina ? 'text-rose-600 font-bold' : ''">
                        {{ izbrojano[sat.id] - sat.kolicina }}
                    </td>
                </tr>
            </tbody>
        </table>

        <button @click="spremi" :disabled="spremanje || razlike.length === 0" class="mt-4 bg-blue-500 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded">
            {{ spremanje ? 'Spremam...' : 'Spremi inventuru (' + razlike.length + ' razlika)' }}
        </button>

        <p class="mt-2" :class="response.error ? 'text-rose-600' : 'text-emerald-600'">{{ response.message }}</p>
    </div>
</template>