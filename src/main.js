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
    { path: '/world/:worldId/lesson/:lessonId', name: 'lesson', component: () => import('./views/LessonView.vue'), props: true },
    { path: '/profile', component: () => import('./views/ProfileView.vue') },
  ],
})

const app = createApp(App).use(createPinia()).use(router)
persistGameStore(useGameStore())
app.mount('#app')
