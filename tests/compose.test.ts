/**
 * The host writes the query, spreads the card's fragment by name and appends the fragment text.
 * Does the combined document validate, and does the data feed the mapper?
 */
import { createDemoClient, schema } from '@fragment-demo/graph'
import { HOTEL_CARD_FRAGMENT_NAME, HOTEL_CARD_PREFIX, HotelCard_listing, toHotelCardProps } from '@fragment-demo/hotel-card'
import { parse, validate, visit } from 'graphql'
import { describe, expect, it } from 'vitest'
import { HOST_QUERY, buildHostQueryText, type HostData } from '../apps/host/src/hostQuery'

describe('the fragment composes with a host query', () => {
  it('the host query spreads the fragment by its package-prefixed name', () => {
    expect(HOTEL_CARD_FRAGMENT_NAME).toBe('HotelCard_listing')
    expect(HOST_QUERY).toContain('...HotelCard_listing')
    expect(HotelCard_listing).toContain('fragment HotelCard_listing on Listing')
  })

  it('every aliased field in the fragment starts with the package prefix, and every field with arguments is aliased', () => {
    visit(parse(HotelCard_listing), {
      Field(node) {
        if ((node.arguments?.length ?? 0) > 0) expect(node.alias?.value).toMatch(new RegExp(`^${HOTEL_CARD_PREFIX}`))
        if (node.alias) expect(node.alias.value.startsWith(HOTEL_CARD_PREFIX)).toBe(true)
      },
    })
  })

  it('host query + appended fragment validates against the schema', () => {
    expect(validate(schema, parse(buildHostQueryText()))).toEqual([])
  })

  it('runs end to end: host fields and card fields both arrive, and the mapper can read them', async () => {
    const { client } = createDemoClient()
    const { data } = await client.query<HostData>({ query: parse(buildHostQueryText()) })

    expect(data.listings).toHaveLength(3)
    const first = data.listings[0]
    // Card's fields (TOP = 2 amenities) next to the host's own (LIST = all 4) on the same hotel.
    expect(first.hotelInfo.hotelCard_amenities).toHaveLength(2)
    expect(first.hotelInfo.amenities).toHaveLength(4)

    const props = toHotelCardProps(first)
    expect(props.name).toBe('Harbor View Hotel')
    expect(props.price).toEqual({ label: '$241', note: 'per night' })
  })
})
