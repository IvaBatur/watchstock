<script setup>
    import { RouterLink, RouterView, useRouter } from 'vue-router'
    import { useUserStore } from '@/stores/userStore.js'
    const userStore = useUserStore()
    const router = useRouter()

    const odjava = async () => {
        await userStore.odjava();
        router.push('/login');
    };
</script>

<template>
    <div class="min-h-full bg-gray-100">
        <nav v-if="userStore.user" class="flex gap-6 items-center bg-gray-800 text-white px-6 py-3">
            <span class="font-bold text-lg">WatchStock</span>
            <RouterLink to="/satovi">Inventar</RouterLink>
            <RouterLink to="/izvjestaj">Izvještaj</RouterLink>
            <RouterLink to="/inventura">Inventura</RouterLink>
            <span class="ml-auto">{{ userStore.ime }}</span>
            <button @click="odjava" class="bg-rose-600 hover:bg-rose-700 px-3 py-1 rounded-lg">
                Odjava
            </button>
        </nav>
        <RouterView/>
    </div>
</template>

<style scoped>
    a.router-link-active {
        font-weight: bold;
        text-decoration: underline;
    }
</style>