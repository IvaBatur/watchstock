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
    <div class="h-full flex justify-center items-center bg-gray-100">
        <form @submit.prevent="login" class="flex flex-col gap-3 bg-white p-6 rounded-lg shadow w-80">
            <h2 class="text-2xl font-bold">Prijava djelatnika</h2>
            <hr>
            <input v-model="email" type="email" placeholder="Email..." class="border rounded p-2">
            <input v-model="password" type="password" placeholder="Lozinka..." class="border rounded p-2">
            <button type="submit" class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
                Prijavi se
            </button>
            <span :class="response.error ? 'text-rose-600' : 'text-emerald-600'">{{ response.message }}</span>
        </form>
    </div>
</template>