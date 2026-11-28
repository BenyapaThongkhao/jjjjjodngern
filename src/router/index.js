import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router'
import routes from './routes'
import { useAuthStore } from '@/stores/auth-store'
import { Notify } from 'quasar'

export default function () {
  const createHistory =
    import.meta.env.VUE_ROUTER_MODE === 'history' ? createWebHistory : createWebHashHistory

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
    history: createHistory(import.meta.env.BASE_URL),
  })

  Router.beforeEach((to, from, next) => {
    const authStore = useAuthStore()
    const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)

    if (requiresAuth && !authStore.isAuthenticated) {
      Notify.create({
        type: 'warning',
        message: 'กรุณาเข้าสู่ระบบก่อนใช้งาน',
      })
      return next({ name: 'login' })
    }

    if (to.name === 'login' && authStore.isAuthenticated) {
      return next({ name: 'dashboard' })
    }

    next()
  })

  return Router
}
