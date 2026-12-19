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
    <div class="max-w-4xl mx-auto p-6">
        <h1 class="text-3xl font-bold mb-2">Inventura</h1>
        <p class="mb-4 text-gray-600">Upiši koliko je satova stvarno izbrojano u trgovini.</p>

        <div class="bg-white rounded-xl shadow overflow-hidden">
            <table class="w-full">
                <thead class="bg-blue-900 text-white">
                    <tr>
                        <th class="p-3 text-left">Sat</th>
                        <th class="p-3 text-left">Referentni broj</th>
                        <th class="p-3 text-right">U aplikaciji</th>
                        <th class="p-3 text-right">Izbrojano</th>
                        <th class="p-3 text-right">Razlika</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="sat in satoviStore.aktivniSatovi" :key="sat.id" class="border-t hover:bg-gray-50">
                        <td class="p-3">{{ sat.marka }} {{ sat.model }}</td>
                        <td class="p-3">{{ sat.referentniBroj }}</td>
                        <td class="p-3 text-right">{{ sat.kolicina }}</td>
                        <td class="p-3 text-right">
                            <input v-model.number="izbrojano[sat.id]" type="number" min="0" class="border rounded-lg p-1 w-20 text-right">
                        </td>
                        <td class="p-3 text-right" :class="izbrojano[sat.id] !== sat.kolicina ? 'text-rose-600 font-bold' : ''">
                            {{ izbrojano[sat.id] - sat.kolicina }}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <button @click="spremi" :disabled="spremanje || razlike.length === 0" class="mt-4 bg-blue-900 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded-lg">
            {{ spremanje ? 'Spremam...' : 'Spremi inventuru (' + razlike.length + ' razlika)' }}
        </button>

        <p class="mt-2" :class="response.error ? 'text-rose-600' : 'text-emerald-600'">{{ response.message }}</p>
    </div>
</template>