import { createRouter, createWebHistory } from 'vue-router'
import { auth } from '@/firebase.js'

import LoginView from '@/views/auth/LoginView.vue'
import SatoviView from '@/views/satovi/SatoviView.vue'
import DodajSatView from '@/views/satovi/DodajSatView.vue'
import SatView from '@/views/satovi/SatView.vue'
import IzvjestajView from '@/views/izvjestaj/IzvjestajView.vue'
import InventuraView from '@/views/inventura/InventuraView.vue'
import NotFoundView from '@/views/NotFoundView.vue'

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            redirect: '/satovi'
        },
        {
            path: '/login',
            name: 'login',
            component: LoginView
        },
        {
            path: '/satovi',
            name: 'satovi',
            component: SatoviView
        },
        {
            path: '/satovi/novi',
            name: 'dodaj-sat',
            component: DodajSatView
        },
        {
            path: '/satovi/:satId',
            name: 'sat',
            component: SatView,
            props: true
        },

        {
            path: '/izvjestaj',
            name: 'izvjestaj',
            component: IzvjestajView
        },
        {
            path: '/inventura',
            name: 'inventura',
            component: InventuraView
        },
        {
            path: '/:pathMatch(.*)*',
            name: 'NotFound',
            component: NotFoundView
        },

    ],
})

router.beforeEach(async (to, from) => {
    await auth.authStateReady()

    if (!auth.currentUser && to.name !== 'login') {
        return { name: 'login' }
    }
    if (auth.currentUser && to.name === 'login') {
        return { name: 'satovi' }
    }
})

export default router