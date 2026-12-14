/**
 * The TanStack host: the same hotel-card fragment, run with plain graphql-js execute inside a
 * TanStack Query QueryClient. No React rendering, no Apollo.
 */
import { QUERY_A_TEXT as GRAPH_QUERY_A, QUERY_B_TEXT as GRAPH_QUERY_B } from '@fragment-demo/graph'
import { HotelCard_listing, HotelCard_listing_unaliasedAmenities, toHotelCardProps } from '@fragment-demo/hotel-card'
import { QueryClient } from '@tanstack/react-query'
import { describe, expect, it } from 'vitest'
import { buildHostQueryText, type HostData } from '../apps/host/src/hostQuery'
import { QUERY_A_TEXT, QUERY_B_TEXT, type CacheQueryData } from '../apps/host-tanstack/src/cacheQueries'
import { GraphQLRequestError, graphqlQueryOptions, queryKeyFor } from '../apps/host-tanstack/src/executeQuery'

const newClient = () => new QueryClient({ defaultOptions: { queries: { retry: false } } })

describe('the fragment runs through graphql-js execute inside TanStack Query', () => {
  it('host query + appended fragment returns host fields and card fields, and the mapper reads them', async () => {
    const client = newClient()
    const data = await client.fetchQuery(graphqlQueryOptions<HostData>(buildHostQueryText()))

    expect(data.listings).toHaveLength(3)
    const first = data.listings[0]
    expect(first.hotelInfo.hotelCard_amenities).toHaveLength(2) // card: filter TOP
    expect(first.hotelInfo.amenities).toHaveLength(4) // host: filter LIST
    expect(toHotelCardProps(first).name).toBe('Harbor View Hotel')
  })

  it('the response is stored under the query text as its key', async () => {
    const client = newClient()
    const text = buildHostQueryText()
    const data = await client.fetchQuery(graphqlQueryOptions<HostData>(text))
    expect(client.getQueryData(queryKeyFor(text))).toBe(data)
  })
})

describe('clash: a GraphQL rule, so a TanStack host hits it too', () => {
  it('rejects the whole query when the fragment does not alias, and keeps no data', async () => {
    const client = newClient()
    const text = buildHostQueryText(HotelCard_listing_unaliasedAmenities)
    const attempt = client.fetchQuery(graphqlQueryOptions<HostData>(text))

    await expect(attempt).rejects.toBeInstanceOf(GraphQLRequestError)
    await expect(attempt).rejects.toThrow(/differing arguments/)
    expect(client.getQueryData(queryKeyFor(text))).toBeUndefined()
    expect(client.getQueryState(queryKeyFor(text))?.status).toBe('error')
  })

  it('the same host query works once the fragment aliases the field', async () => {
    const client = newClient()
    const data = await client.fetchQuery(graphqlQueryOptions<HostData>(buildHostQueryText(HotelCard_listing)))
    expect(data.listings.length).toBeGreaterThan(0)
  })
})

describe('cache contrast with Apollo (step d)', () => {
  it('uses exactly the queries of the Apollo host step', () => {
    expect(QUERY_A_TEXT).toBe(GRAPH_QUERY_A)
    expect(QUERY_B_TEXT).toBe(GRAPH_QUERY_B)
  })

  it('both queries stay intact: B does not overwrite A', async () => {
    const client = newClient()
    await client.fetchQuery(graphqlQueryOptions<CacheQueryData>(QUERY_A_TEXT))
    await client.fetchQuery(graphqlQueryOptions<CacheQueryData>(QUERY_B_TEXT))

    const a = client.getQueryData<CacheQueryData>(queryKeyFor(QUERY_A_TEXT))
    const b = client.getQueryData<CacheQueryData>(queryKeyFor(QUERY_B_TEXT))
    expect(a).toBeDefined()
    expect(b).toBeDefined()
    // A still has `name` (and no `category`); B has `category` (and no `name`).
    expect(a!.listings[0].hotelInfo.amenities.every((item) => item.name !== undefined && item.category === undefined)).toBe(true)
    expect(b!.listings[0].hotelInfo.amenities.every((item) => item.category !== undefined && item.name === undefined)).toBe(true)
    expect(client.getQueryCache().findAll({ queryKey: ['graphql'] })).toHaveLength(2)
  })

  it('the cost: the same hotel is stored twice, as two separate objects', async () => {
    const client = newClient()
    await client.fetchQuery(graphqlQueryOptions<CacheQueryData>(QUERY_A_TEXT))
    await client.fetchQuery(graphqlQueryOptions<CacheQueryData>(QUERY_B_TEXT))

    const hotelA = client.getQueryData<CacheQueryData>(queryKeyFor(QUERY_A_TEXT))!.listings[0].hotelInfo
    const hotelB = client.getQueryData<CacheQueryData>(queryKeyFor(QUERY_B_TEXT))!.listings[0].hotelInfo
    expect(hotelA.id).toBe(hotelB.id) // same hotel...
    expect(hotelA).not.toBe(hotelB) // ...two copies, nothing shared or merged
    expect(hotelA.amenities[0]).not.toBe(hotelB.amenities[0])
  })
})
