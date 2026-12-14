import { useEffect, useState, type ComponentType } from 'react'
import { Basic } from './steps/Basic'
import { CacheOverwrite } from './steps/CacheOverwrite'
import { Clash } from './steps/Clash'
import { CombinedCheck } from './steps/CombinedCheck'
import { Overrides } from './steps/Overrides'

const TABS: Array<{ id: string; label: string; Component: ComponentType }> = [
  { id: 'basic', label: 'a. Basic', Component: Basic },
  { id: 'overrides', label: 'b. Overrides', Component: Overrides },
  { id: 'clash', label: 'c. Clash', Component: Clash },
  { id: 'cache', label: 'd. Cache overwrite', Component: CacheOverwrite },
  { id: 'check', label: 'e. Combined check', Component: CombinedCheck },
]

const tabFromHash = () => TABS.find((tab) => `#${tab.id}` === window.location.hash)?.id ?? TABS[0].id

export function App() {
  const [active, setActive] = useState(tabFromHash)

  useEffect(() => {
    const onHashChange = () => setActive(tabFromHash())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const select = (id: string) => {
    window.location.hash = id
    setActive(id)
  }

  const { Component } = TABS.find((tab) => tab.id === active) ?? TABS[0]

  return (
    <div className="app">
      <header className="app__header">
        <h1>Fragment-owned components</h1>
        <p>The host writes the query. The component owns its fragment. Made-up hotel schema, in-memory graph, no network.</p>
      </header>
      <nav className="tabs" aria-label="Demo steps">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={tab.id === active ? 'tab tab--active' : 'tab'}
            aria-current={tab.id === active ? 'page' : undefined}
            onClick={() => select(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
      <main>
        <Component />
      </main>
    </div>
  )
}
