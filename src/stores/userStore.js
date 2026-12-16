import { ref } from 'vue'
import { defineStore } from 'pinia'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '@/firebase.js'

export const useUserStore = defineStore('userStore', () => {
    const user = ref(null)
    const ime = ref('')

    onAuthStateChanged(auth, async (currentUser) => {
        if (currentUser) {
            user.value = currentUser
            const dokument = await getDoc(doc(db, 'korisnici', currentUser.uid))
            ime.value = dokument.data().ime
        } else {
            user.value = null
            ime.value = ''
        }
    })

    async function odjava() {
        await signOut(auth)
    }

    return {
        user,
        ime,
        odjava
    }
})