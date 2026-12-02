import { createRouter, createWebHistory } from 'vue-router'
import pinia from '@/pinia.js'

import AppShell from '@/shared/presentation/layouts/AppShell.vue'
import AuthShell from '@/shared/presentation/layouts/AuthShell.vue'

import publicRoutes from '@/user-access/presentation/public-routes.js'
import dashboardRoutes from '@/dashboard-overview/presentation/routes.js'
import fleetRoutes from '@/fleet-management/presentation/routes.js'
import inspectionRoutes from '@/inspection-management/presentation/routes.js'
import incidentRoutes from '@/incident-management/presentation/routes.js'
import maintenanceRoutes from '@/maintenance-management/presentation/routes.js'
import operationsRoutes from '@/vehicle-operations/presentation/routes.js'
import accessRoutes from '@/user-access/presentation/routes.js'
import administrationRoutes from '@/administration/presentation/routes.js'

import { useUserAccessStore } from '@/user-access/application/user-access.store.js'

const PageNotFoundView = () => import('@/shared/presentation/views/PageNotFoundView.vue')

const skipAuthInDev = import.meta.env.DEV && import.meta.env.VITE_SKIP_AUTH === 'true'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    {
      path: '/auth',
      component: AuthShell,
      children: publicRoutes
    },

    {
      path: '/',
      component: AppShell,
      children: [
        {
          path: '',
          redirect: '/dashboard'
        },

        ...dashboardRoutes,
        ...fleetRoutes,
        ...inspectionRoutes,
        ...incidentRoutes,
        ...maintenanceRoutes,
        ...operationsRoutes,
        ...accessRoutes,
        ...administrationRoutes
      ]
    },

    // Compatibilidad con rutas antiguas
    {
      path: '/login',
      redirect: '/auth/login'
    },
    {
      path: '/register',
      redirect: '/auth/register'
    },
    {
      path: '/recover',
      redirect: '/auth/recover'
    },
    {
      path: '/reset',
      redirect: '/auth/reset'
    },

    {
      path: '/:pathMatch(.*)*',
      component: PageNotFoundView
    }
  ]
})

router.beforeEach(async (to) => {
  if (skipAuthInDev) {
    return true
  }

  const auth = useUserAccessStore(pinia)

  // Si existe token pero todavía no se restauró la sesión,
  // intenta recuperar al usuario mediante /authentication/me.
  if (!auth.isAuthenticated && auth.hasToken) {
    try {
      await auth.restoreSession()
    } catch (error) {
      console.error('FleetCare session restore error:', error)
    }
  }

  // Rutas públicas
  if (to.meta.public) {
    if (auth.isAuthenticated && to.name === 'login') {
      return '/dashboard'
    }

    return true
  }

  // Rutas protegidas
  if (!auth.isAuthenticated) {
    return {
      path: '/auth/login',
      query: {
        redirect: to.fullPath
      }
    }
  }

  // Validación de roles
  if (to.meta.roles && !to.meta.roles.includes(auth.roleName)) {
    return '/dashboard'
  }

  return true
})

router.afterEach((to) => {
  document.title = `${to.meta.titleKey || 'FleetCare'} | FleetCare`
})

router.onError((error) => {
  console.error('FleetCare router error:', error)
})

export default router
