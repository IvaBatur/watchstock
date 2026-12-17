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
    <div class="p-6">
        <h1 class="text-3xl font-bold mb-4">Izvještaj promjena</h1>

        <form @submit.prevent="prikazi" class="flex gap-3 items-end mb-4">
            <div class="flex flex-col">
                <label>Od</label>
                <input v-model="odDatum" type="date" class="border rounded p-2">
            </div>
            <div class="flex flex-col">
                <label>Do</label>
                <input v-model="doDatum" type="date" class="border rounded p-2">
            </div>
            <div class="flex flex-col">
                <label>Djelatnik</label>
                <select v-model="odabraniDjelatnik" class="border rounded p-2">
                    <option value="">Svi</option>
                    <option v-for="djelatnik in djelatnici" :key="djelatnik.id" :value="djelatnik.id">
                        {{ djelatnik.ime }}
                    </option>
                </select>
            </div>
            <button type="submit" class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
                Prikaži
            </button>
        </form>

        <p v-if="response.error" class="text-rose-600 mb-4">{{ response.message }}</p>

        <table class="w-full border">
            <thead class="bg-gray-100">
                <tr>
                    <th class="border p-2 text-left">Datum</th>
                    <th class="border p-2 text-left">Sat</th>
                    <th class="border p-2 text-left">Vrsta</th>
                    <th class="border p-2 text-right">Količina</th>
                    <th class="border p-2 text-right">Staro stanje</th>
                    <th class="border p-2 text-right">Novo stanje</th>
                    <th class="border p-2 text-left">Djelatnik</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="promjena in filtriranePromjene" :key="promjena.id">
                    <td class="border p-2">{{ promjena.datum.toDate().toLocaleString('hr-HR') }}</td>
                    <td class="border p-2">{{ promjena.nazivSata }}</td>
                    <td class="border p-2">{{ promjena.vrsta }}</td>
                    <td class="border p-2 text-right">{{ promjena.kolicina }}</td>
                    <td class="border p-2 text-right">{{ promjena.staroStanje }}</td>
                    <td class="border p-2 text-right">{{ promjena.novoStanje }}</td>
                    <td class="border p-2">{{ promjena.imeKorisnika }}</td>
                </tr>
                <tr v-if="filtriranePromjene.length === 0">
                    <td colspan="6" class="border p-2 text-center text-gray-500">Nema promjena u odabranom razdoblju.</td>
                </tr>
            </tbody>
        </table>
    </div>
</template>