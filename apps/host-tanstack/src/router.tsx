import {
  Link,
  Outlet,
  RouterProvider,
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from '@tanstack/react-router'
import { Basic } from './pages/Basic'
import { CacheContrast } from './pages/CacheContrast'
import { Clash } from './pages/Clash'
import { Overrides } from './pages/Overrides'

const TABS = [
  { to: '/basic', label: '1. Basic' },
  { to: '/overrides', label: '2. Overrides' },
  { to: '/clash', label: '3. Clash' },
  { to: '/cache', label: '4. Cache' },
] as const

function Layout() {
  return (
    <div className="app">
      <header className="app__header">
        <h1>Fragment-owned components: TanStack host</h1>
        <p>
          Same hotel-card fragment, a different data library: TanStack Router + TanStack Query, plain graphql-js
          execute, no Apollo. Made-up hotel schema, in-memory graph, no network.
        </p>
      </header>
      <nav className="tabs" aria-label="Demo pages">
        {TABS.map((tab) => (
          <Link
            key={tab.to}
            to={tab.to}
            className="tab"
            activeProps={{ className: 'tab--active', 'aria-current': 'page' }}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      <main>
        <Outlet />
      </main>
    </div>
  )
}

const rootRoute = createRootRoute({ component: Layout })

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/basic' })
  },
})
const basicRoute = createRoute({ getParentRoute: () => rootRoute, path: '/basic', component: Basic })
const overridesRoute = createRoute({ getParentRoute: () => rootRoute, path: '/overrides', component: Overrides })
const clashRoute = createRoute({ getParentRoute: () => rootRoute, path: '/clash', component: Clash })
const cacheRoute = createRoute({ getParentRoute: () => rootRoute, path: '/cache', component: CacheContrast })

const routeTree = rootRoute.addChildren([indexRoute, basicRoute, overridesRoute, clashRoute, cacheRoute])

// Hash history: the URL looks like #/basic, so it works on any static host (GitHub Pages) with no server rewrites.
export const router = createRouter({ routeTree, history: createHashHistory() })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

export function AppRouter() {
  return <RouterProvider router={router} />
}
