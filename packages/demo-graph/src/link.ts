/**
 * The "graph" is an in-memory graphql-js schema behind a tiny custom ApolloLink. No network.
 * (We do not use Apollo's SchemaLink: it loads a second copy of graphql and then refuses our schema.)
 *
 * graphql() validates the document first, so an invalid query comes back as `{ errors }` with no
 * `data` at all, exactly like a real server rejecting the operation.
 */
import { ApolloClient, ApolloLink, InMemoryCache, Observable, type InMemoryCacheConfig } from '@apollo/client/core'
import { graphql, print } from 'graphql'
import { rootValue, schema } from './schema'

export const schemaLink = new ApolloLink(
  (operation) =>
    new Observable((observer) => {
      graphql({
        schema,
        source: print(operation.query),
        variableValues: operation.variables,
        operationName: operation.operationName,
        rootValue,
      }).then(
        (result) => {
          observer.next(result as any)
          observer.complete()
        },
        (error) => observer.error(error),
      )
    }),
)

/** A fresh client with its own empty cache. Pass cache config to try type policies. */
export function createDemoClient(cacheConfig?: InMemoryCacheConfig) {
  const cache = new InMemoryCache(cacheConfig)
  const client = new ApolloClient({ cache, link: schemaLink })
  return { client, cache }
}
