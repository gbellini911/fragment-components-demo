import { ApolloProvider } from '@apollo/client/react'
import { createDemoClient } from '@fragment-demo/graph'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './styles.css'

// One client for steps a and b (they share a cache). Steps c, d and e make their own, so each
// run starts from an empty cache.
const { client } = createDemoClient()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ApolloProvider client={client}>
      <App />
    </ApolloProvider>
  </StrictMode>,
)
