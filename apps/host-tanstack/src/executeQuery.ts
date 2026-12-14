/**
 * Runs query text against the shared in-memory schema with plain graphql-js: parse, validate, execute.
 * No Apollo, no link, no cache. This is the whole "network layer" of the TanStack host.
 *
 * Validation runs first, like on a real server, so a query with a rule violation (step 3) comes back as
 * an error with no data at all.
 */
import { rootValue, schema } from '@fragment-demo/graph/schema'
import { execute, parse, validate } from 'graphql'

export class GraphQLRequestError extends Error {
  readonly messages: string[]
  constructor(messages: string[]) {
    super(messages.join('\n'))
    this.name = 'GraphQLRequestError'
    this.messages = messages
  }
}

export async function executeQuery<T>(queryText: string, variables?: Record<string, unknown>): Promise<T> {
  const document = parse(queryText)
  const validationErrors = validate(schema, document)
  if (validationErrors.length > 0) throw new GraphQLRequestError(validationErrors.map((e) => e.message))

  const result = await execute({ schema, document, rootValue, variableValues: variables })
  if (result.errors && result.errors.length > 0) throw new GraphQLRequestError(result.errors.map((e) => e.message))
  return result.data as T
}

/** The TanStack Query key for a query: the query text itself. Different text, different cache entry. */
export const queryKeyFor = (queryText: string) => ['graphql', queryText] as const

/** The options every query in this host uses. Share them with tests so both run the same thing. */
export function graphqlQueryOptions<T>(queryText: string) {
  return {
    queryKey: queryKeyFor(queryText),
    queryFn: () => executeQuery<T>(queryText),
    retry: false,
    staleTime: Infinity,
  } as const
}
