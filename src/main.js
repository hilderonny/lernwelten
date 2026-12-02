import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import { useGameStore, persistGameStore } from './stores/game.js'
import './style.css'

const router = createRouter({
  // Hash history works on any static host without rewrite rules.
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: () => import('./views/HomeView.vue') },
    { path: '/world/:worldId', component: () => import('./views/WorldView.vue'), props: true },
    { path: '/world/:worldId/:areaId', component: () => import('./views/AreaView.vue'), props: true },
    { path: '/world/:worldId/:areaId/lesson/:lessonId', name: 'lesson', component: () => import('./views/LessonView.vue'), props: true },
    { path: '/profile', component: () => import('./views/ProfileView.vue') },
    // Unknown routes (e.g. dev-only pages in production) go home instead of a blank page.
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

// Content review page for authors: dev server only, never in the production bundle.
if (import.meta.env.DEV) {
  router.addRoute({ path: '/review', component: () => import('./views/ReviewView.vue') })
}

const app = createApp(App).use(createPinia()).use(router)
persistGameStore(useGameStore())
app.mount('#app')
