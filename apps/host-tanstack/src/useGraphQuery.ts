import { useQuery } from '@tanstack/react-query'
import { graphqlQueryOptions } from './executeQuery'

/** A TanStack Query hook around plain graphql-js execute. The query text is the key. */
export function useGraphQuery<T>(queryText: string) {
  return useQuery(graphqlQueryOptions<T>(queryText))
}
