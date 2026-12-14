/**
 * Same field name, different arguments, same parent: GraphQL cannot give both the same response key,
 * so the whole operation is rejected. Aliasing in the fragment avoids it.
 */
import { createDemoClient, schema } from '@fragment-demo/graph'
import { HotelCard_listing, HotelCard_listing_unaliasedAmenities } from '@fragment-demo/hotel-card'
import { graphql, parse, print, validate } from 'graphql'
import { describe, expect, it } from 'vitest'
import { buildHostQueryText } from '../apps/host/src/hostQuery'

describe('clash between the host and a fragment that does not alias', () => {
  const clashing = buildHostQueryText(HotelCard_listing_unaliasedAmenities)

  it('fails validation with a "differing arguments" conflict', () => {
    const messages = validate(schema, parse(clashing)).map((e) => e.message)
    expect(messages).toHaveLength(1)
    expect(messages[0]).toMatch(/"amenities" conflict because they have differing arguments/)
  })

  it('the server returns errors and no data at all (nothing partial survives)', async () => {
    const result = await graphql({ schema, source: print(parse(clashing)) })
    expect(result.data).toBeUndefined()
    expect(result.errors?.length).toBeGreaterThan(0)
  })

  it('Apollo surfaces it as a rejected query', async () => {
    const { client } = createDemoClient()
    await expect(client.query({ query: parse(clashing) })).rejects.toThrow(/differing arguments/)
  })

  it('the same host query works once the fragment aliases the field', async () => {
    expect(validate(schema, parse(buildHostQueryText(HotelCard_listing)))).toEqual([])
    const { client } = createDemoClient()
    const { data } = await client.query({ query: parse(buildHostQueryText(HotelCard_listing)) })
    expect(data.listings.length).toBeGreaterThan(0)
  })
})
