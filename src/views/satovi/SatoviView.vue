<script setup>
    import { useUserStore } from '@/stores/userStore.js'
    const userStore = useUserStore()
</script>

<template>
    <div class="p-6">
        <h1 class="text-3xl font-bold mb-4">Inventar satova</h1>
        <p v-if="userStore.user">Prijavljen: <b>{{ userStore.user.email }}</b></p>
        <p class="text-gray-500">......kasnije.</p>
    </div>
</template>