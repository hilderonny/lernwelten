// Bottom navigation (M7): one entry per page, single source for the routes
// in main.js and for BottomNav.vue. Paths are stored nowhere (no save impact).
import { ref } from 'vue'

export const NAV_ITEMS = [
  { path: '/', label: 'Welten', icon: 'nav-worlds', view: 'HomeView', component: () => import('./views/HomeView.vue') },
  { path: '/me', label: 'Ich', icon: 'nav-me', view: 'MeView', component: () => import('./views/MeView.vue') },
  { path: '/badges', label: 'Abzeichen', icon: 'nav-badges', view: 'BadgesView', component: () => import('./views/BadgesView.vue') },
  { path: '/achievements', label: 'Erfolge', icon: 'nav-achievements', view: 'AchievementsView', component: () => import('./views/AchievementsView.vue') },
  { path: '/more', label: 'Mehr', icon: 'nav-more', view: 'MoreView', component: () => import('./views/MoreView.vue') },
]

/** Whether a nav entry is the current page; „Welten“ also covers world and area pages. */
export function isNavActive(item, path) {
  if (item.path === '/') return path === '/' || path.startsWith('/world/')
  return path === item.path
}

/** Path inside „Welten“ worth returning to: world/area pages as they are, a lesson as its area; null outside. */
export function worldsPathOf(path) {
  if (path === '/') return path
  const m = path.match(/^(\/world\/[^/]+(?:\/[^/]+)?)(?:\/lesson\/.*)?$/)
  return m ? m[1] : null
}

// Last page visited inside „Welten“ (this session only), kept up to date by the router in main.js.
export const lastWorldsPath = ref('/')
export function rememberWorldsPath(path) {
  const p = worldsPathOf(path)
  if (p) lastWorldsPath.value = p
}

/**
 * Where a nav entry leads: „Welten“ from another tab returns to the last world or area page;
 * tapped while already inside „Welten“ it goes to the overview.
 */
export function navTarget(item, currentPath, lastPath) {
  if (item.path !== '/' || isNavActive(item, currentPath)) return item.path
  return lastPath
}
