import { ref } from 'vue'
import { defineStore } from 'pinia'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from '@/firebase.js'

export const useUserStore = defineStore('userStore', () => {
    const user = ref(null)

    onAuthStateChanged(auth, (currentUser) => {
        if (currentUser) {
            user.value = currentUser;
        } else {
            user.value = null;
        }
    });
    async function odjava() {
        await signOut(auth);
    }
    return {
        user,
        odjava
    }
})