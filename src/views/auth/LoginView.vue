<script setup>
    import { ref } from 'vue'
    import { signInWithEmailAndPassword } from 'firebase/auth'
    import { auth } from '@/firebase.js'
    import { useRouter } from 'vue-router'
    const router = useRouter()

    const email = ref('')
    const password = ref('')
    const response = ref({ error: false, message: '' })

    const login = async () => {
        try {
            await signInWithEmailAndPassword(auth, email.value, password.value);
            response.value.error = false;
            response.value.message = '';
            router.push('/satovi');
        } catch (error) {
            response.value.error = true;
            response.value.message = 'Neispravan email ili lozinka.';
        }
    };
</script>

<template>
    <div
    < class="min-h-screen flex justify-center items-center bg-cover bg-center" style="background-image: url('/pozadina (2).jpg')">
        <form @submit.prevent="login" class="flex flex-col gap-4 bg-white/90 p-10 rounded-xl shadow-lg w-[28rem]">
            <h2 class="text-3xl font-bold text-center">WatchStock</h2>
            <p class="text-center text-gray-600">Prijava djelatnika</p>
            <hr>
            <input v-model="email" type="email" placeholder="Email..." class="border rounded p-3">
            <input v-model="password" type="password" placeholder="Lozinka..." class="border rounded p-3">
            <button type="submit" class="bg-blue-900 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded"> Prijavi se
            </button>
            <span :class="response.error ? 'text-rose-600' : 'text-emerald-600'">{{ response.message }}</span>
        </form>
    </div>
</template>