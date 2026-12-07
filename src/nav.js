// Bottom navigation (M7): one entry per page, single source for the routes
// in main.js and for BottomNav.vue. Paths are stored nowhere (no save impact).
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
