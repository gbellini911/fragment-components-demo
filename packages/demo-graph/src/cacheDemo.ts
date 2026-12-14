/**
 * The cache-overwrite demo, shared by the UI (step d) and the tests.
 *
 * Two queries ask for the SAME field with the SAME arguments (`amenities(filter: LIST)`) but with
 * different sub-fields. Amenity has no id, so Apollo stores the list as one blob under one key and
 * the second write replaces the first. No warning is printed.
 */
import { parse } from 'graphql'
import type { InMemoryCache, InMemoryCacheConfig } from '@apollo/client/core'
import { createDemoClient } from './link'

export const QUERY_A_TEXT = `query FirstComponent {
  listings {
    hotelInfo {
      id
      amenities(filter: LIST) {
        code
        name
      }
    }
  }
}`

export const QUERY_B_TEXT = `query SecondComponent {
  listings {
    hotelInfo {
      id
      amenities(filter: LIST) {
        code
        category
      }
    }
  }
}`

export const CACHE_FIX_TEXT = `new InMemoryCache({
  typePolicies: {
    Amenity: { keyFields: ['code'] },
  },
})`

export const CACHE_FIX_CONFIG: InMemoryCacheConfig = { typePolicies: { Amenity: { keyFields: ['code'] } } }

/** Runs `fn` while recording anything Apollo prints through console.warn / console.error. */
export async function captureConsole<T>(fn: () => Promise<T>): Promise<{ result: T; warnings: string[] }> {
  const warnings: string[] = []
  const originalWarn = console.warn
  const originalError = console.error
  const record = (...args: unknown[]) => void warnings.push(args.map(String).join(' '))
  console.warn = record
  console.error = record
  try {
    const result = await fn()
    return { result, warnings }
  } finally {
    console.warn = originalWarn
    console.error = originalError
  }
}

/** Only the parts of the cache this demo is about: Hotel:1 (its amenities) and any Amenity:* entries. */
export function cacheSnapshot(cache: InMemoryCache) {
  const all = cache.extract() as Record<string, Record<string, unknown>>
  const out: Record<string, unknown> = {}
  const hotel = all['Hotel:1']
  if (hotel) {
    out['Hotel:1'] = Object.fromEntries(Object.entries(hotel).filter(([key]) => key.startsWith('amenities')))
  }
  for (const [key, value] of Object.entries(all)) {
    if (key.startsWith('Amenity:')) out[key] = value
  }
  return out
}

export type CacheOverwriteResult = {
  /** Can query A still be answered from the cache right after it ran? */
  aReadableAfterA: boolean
  /** After query B ran: can A still be answered from the cache? */
  aReadableAfterB: boolean
  /** After query B ran: can B be answered from the cache? */
  bReadableAfterB: boolean
  /** Everything Apollo printed while query B ran. */
  warningsDuringB: string[]
  snapshotAfterA: Record<string, unknown>
  snapshotAfterB: Record<string, unknown>
}

export async function runCacheOverwrite(options: { fix: boolean }): Promise<CacheOverwriteResult> {
  const { client, cache } = createDemoClient(options.fix ? CACHE_FIX_CONFIG : undefined)
  const queryA = parse(QUERY_A_TEXT)
  const queryB = parse(QUERY_B_TEXT)

  await client.query({ query: queryA })
  const aReadableAfterA = client.readQuery({ query: queryA }) !== null
  const snapshotAfterA = cacheSnapshot(cache)

  const { warnings } = await captureConsole(() => client.query({ query: queryB }))

  return {
    aReadableAfterA,
    aReadableAfterB: client.readQuery({ query: queryA }) !== null,
    bReadableAfterB: client.readQuery({ query: queryB }) !== null,
    warningsDuringB: warnings,
    snapshotAfterA,
    snapshotAfterB: cacheSnapshot(cache),
  }
}
