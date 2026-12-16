import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { collection, getDocs, addDoc } from 'firebase/firestore'
import { db } from '@/firebase.js'

export const useSatoviStore = defineStore('satoviStore', () => {

    const satovi = ref([])

    const aktivniSatovi = computed(() => {
        return satovi.value.filter(sat => sat.aktivan)
    })

    const ukupnaVrijednost = computed(() => {
        let ukupno = 0
        for (const sat of aktivniSatovi.value) {
            ukupno = ukupno + sat.cijena * sat.kolicina
        }
        return ukupno
    })

const ukupnaKolicina = computed(() => {
        let ukupno = 0
        for (const sat of aktivniSatovi.value) {
            ukupno = ukupno + sat.kolicina
        }
        return ukupno
    })
    async function dohvatiSatove() {
        const snapshot = await getDocs(collection(db, 'satovi'))
        satovi.value = []
        snapshot.forEach((dokument) => {
            satovi.value.push({ id: dokument.id, ...dokument.data() })
        })
    }
    async function dodajSat(noviSat) {
        await addDoc(collection(db, 'satovi'), {
            marka: noviSat.marka,
            model: noviSat.model,
            referentniBroj: noviSat.referentniBroj,
            cijena: noviSat.cijena,
            kolicina: 0,
            aktivan: true
        })
        await dohvatiSatove()
    }

    return {
        satovi,
        aktivniSatovi,
        ukupnaVrijednost,
        ukupnaKolicina,
        dohvatiSatove,
        dodajSat
    }
})