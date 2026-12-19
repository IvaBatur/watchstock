<script setup>
    import { ref, computed, onMounted } from 'vue'
    import { collection, query, where, orderBy, getDocs } from 'firebase/firestore'
    import { db } from '@/firebase.js'

    const danas = new Date().toISOString().slice(0, 10)
    const odDatum = ref(danas)
    const doDatum = ref(danas)
    const odabraniDjelatnik = ref('')

    const promjene = ref([])
    const djelatnici = ref([])
    const response = ref({ error: false, message: '' })

    const filtriranePromjene = computed(() => {
        if (odabraniDjelatnik.value === '') {
            return promjene.value
        }
        return promjene.value.filter(p => p.korisnikId === odabraniDjelatnik.value)
    })

    const dohvatiDjelatnike = async () => {
        const snapshot = await getDocs(collection(db, 'korisnici'))
        djelatnici.value = []
        snapshot.forEach((dokument) => {
            djelatnici.value.push({ id: dokument.id, ...dokument.data() })
        })
    }

    const prikazi = async () => {
        const pocetak = new Date(odDatum.value + 'T00:00:00')
        const kraj = new Date(doDatum.value + 'T23:59:59')

        try {
            const upit = query(
                collection(db, 'promjene'),
                where('datum', '>=', pocetak),
                where('datum', '<=', kraj),
                orderBy('datum', 'desc')
            )
            const snapshot = await getDocs(upit)
            promjene.value = []
            snapshot.forEach((dokument) => {
                promjene.value.push({ id: dokument.id, ...dokument.data() })
            })
            response.value.error = false
            response.value.message = ''
        } catch (error) {
            response.value.error = true
            response.value.message = 'Greška pri dohvaćanju: ' + error.message
        }
    }

    onMounted(async () => {
        await dohvatiDjelatnike()
        await prikazi()
    })
</script>

<template>
    <div class="max-w-5xl mx-auto p-6">
        <h1 class="text-3xl font-bold mb-4">Izvještaj promjena</h1>

        <form @submit.prevent="prikazi" class="flex gap-4 items-end bg-white p-4 rounded-xl shadow mb-4">
            <div class="flex flex-col">
                <label>Od</label>
                <input v-model="odDatum" type="date" class="border rounded-lg p-2">
            </div>
            <div class="flex flex-col">
                <label>Do</label>
                <input v-model="doDatum" type="date" class="border rounded-lg p-2">
            </div>
            <div class="flex flex-col">
                <label>Djelatnik</label>
                <select v-model="odabraniDjelatnik" class="border rounded-lg p-2">
                    <option value="">Svi</option>
                    <option v-for="djelatnik in djelatnici" :key="djelatnik.id" :value="djelatnik.id">
                        {{ djelatnik.ime }}
                    </option>
                </select>
            </div>
            <button type="submit" class="bg-blue-900 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg">
                Prikaži
            </button>
        </form>

        <p v-if="response.error" class="text-rose-600 mb-4">{{ response.message }}</p>

        <div class="bg-white rounded-xl shadow overflow-hidden">
            <table class="w-full">
                <thead class="bg-blue-900 text-white">
                    <tr>
                        <th class="p-3 text-left">Datum</th>
                        <th class="p-3 text-left">Sat</th>
                        <th class="p-3 text-left">Vrsta</th>
                        <th class="p-3 text-right">Količina</th>
                        <th class="p-3 text-right">Staro stanje</th>
                        <th class="p-3 text-right">Novo stanje</th>
                        <th class="p-3 text-left">Djelatnik</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="promjena in filtriranePromjene" :key="promjena.id" class="border-t hover:bg-gray-50">
                        <td class="p-3">{{ promjena.datum.toDate().toLocaleString('hr-HR') }}</td>
                        <td class="p-3">{{ promjena.nazivSata }}</td>
                        <td class="p-3 font-bold" :class="promjena.vrsta === 'ulaz' ? 'text-emerald-600' : promjena.vrsta === 'izlaz' ? 'text-rose-600' : 'text-amber-600'">
                            {{ promjena.vrsta }}
                        </td>
                        <td class="p-3 text-right">{{ promjena.kolicina }}</td>
                        <td class="p-3 text-right">{{ promjena.staroStanje }}</td>
                        <td class="p-3 text-right">{{ promjena.novoStanje }}</td>
                        <td class="p-3">{{ promjena.imeKorisnika }}</td>
                    </tr>
                    <tr v-if="filtriranePromjene.length === 0">
                        <td colspan="7" class="p-3 text-center text-gray-500">Nema promjena u odabranom razdoblju.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>