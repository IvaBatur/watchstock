import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { collection, getDocs, doc, updateDoc, runTransaction } from 'firebase/firestore'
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
        async function dodajSat(noviSat, korisnikId, imeKorisnika) {
        const satRef = doc(collection(db, 'satovi'))

        await runTransaction(db, async (transakcija) => {
            transakcija.set(satRef, {
                marka: noviSat.marka,
                model: noviSat.model,
                referentniBroj: noviSat.referentniBroj.trim().toUpperCase(),
                cijena: noviSat.cijena,
                kolicina: noviSat.kolicina,
                aktivan: true
            })

            if (noviSat.kolicina > 0) {
                const promjenaRef = doc(collection(db, 'promjene'))
                transakcija.set(promjenaRef, {
                    satId: satRef.id,
                    nazivSata: noviSat.marka + ' ' + noviSat.model,
                    vrsta: 'ulaz',
                    kolicina: noviSat.kolicina,
                    staroStanje: 0,
                    novoStanje: noviSat.kolicina,
                    korisnikId: korisnikId,
                    imeKorisnika: imeKorisnika,
                    datum: new Date()
                })
            }
        })

        await dohvatiSatove()
    }
    async function promijeniStanje(satId, vrsta, kolicina, korisnikId, imeKorisnika) {
        const satRef = doc(db, 'satovi', satId)

        await runTransaction(db, async (transakcija) => {
            const satDokument = await transakcija.get(satRef)
            const sat = satDokument.data()
            const staroStanje = sat.kolicina
            let novoStanje = 0

            if (vrsta === 'ulaz') {
                novoStanje = staroStanje + kolicina
            } else {
                if (kolicina > staroStanje) {
                    throw new Error('Nema dovoljno satova na stanju. Trenutno stanje: ' + staroStanje)
                }
                novoStanje = staroStanje - kolicina
            }

            transakcija.update(satRef, { kolicina: novoStanje })

            const promjenaRef = doc(collection(db, 'promjene'))
            transakcija.set(promjenaRef, {
                satId: satId,
                nazivSata: sat.marka + ' ' + sat.model,
                vrsta: vrsta,
                kolicina: kolicina,
                staroStanje: staroStanje,
                novoStanje: novoStanje,
                korisnikId: korisnikId,
                imeKorisnika: imeKorisnika,
                datum: new Date()
            })
        })

        await dohvatiSatove()
    }
    async function korekcija(satId, izbrojano, korisnikId, imeKorisnika) {
        const satRef = doc(db, 'satovi', satId)

        await runTransaction(db, async (transakcija) => {
            const satDokument = await transakcija.get(satRef)
            const sat = satDokument.data()
            const staroStanje = sat.kolicina

            if (staroStanje === izbrojano) {
                return
            }

            transakcija.update(satRef, { kolicina: izbrojano })

            const promjenaRef = doc(collection(db, 'promjene'))
            transakcija.set(promjenaRef, {
                satId: satId,
                nazivSata: sat.marka + ' ' + sat.model,
                vrsta: 'korekcija',
                kolicina: izbrojano - staroStanje,
                staroStanje: staroStanje,
                novoStanje: izbrojano,
                korisnikId: korisnikId,
                imeKorisnika: imeKorisnika,
                datum: new Date()
            })
        })
    }
    async function postaviAktivan(satId, aktivan) {
        await updateDoc(doc(db, 'satovi', satId), { aktivan: aktivan })
        await dohvatiSatove()
    }

    return {
        satovi,
        aktivniSatovi,
        ukupnaVrijednost,
        ukupnaKolicina,
        dohvatiSatove,
        dodajSat,
        promijeniStanje,
        korekcija,
        postaviAktivan
    }
})