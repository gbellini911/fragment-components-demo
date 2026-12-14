import { HotelCard_listing, HotelCard_listing_unaliasedAmenities, HOTEL_CARD_PREFIX } from '@fragment-demo/hotel-card'
import type { Component } from '@fragment-demo/graph'

/** A second, made-up component so the checks have something to compare the card with. */
const ROOM_TEASER_FRAGMENT = `fragment RoomTeaser_listing on Listing {
  minRateSummary {
    roomTeaser_total: price(priceType: TOTAL) {
      amount
    }
  }
}`

const hotelCard: Component = { name: 'HotelCard', prefix: HOTEL_CARD_PREFIX, fragment: HotelCard_listing }
const roomTeaser: Component = { name: 'RoomTeaser', prefix: 'roomTeaser_', fragment: ROOM_TEASER_FRAGMENT }

const HOST_BOTH = `query HostListings {
  listings {
    ...HotelCard_listing
    ...RoomTeaser_listing
    hotelInfo {
      id
      amenities(filter: LIST) {
        code
        category
      }
    }
  }
}`

export type Scenario = {
  id: string
  title: string
  note: string
  hostQuery: string
  components: Component[]
  /** Which of the three checks is expected to complain. Empty means everything passes. */
  expectFailures: Array<'aliasRules' | 'prefixes' | 'combined'>
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'all-good',
    title: 'Two components, host query asks its own amenities',
    note: 'Both fragments alias their argument fields and use their own prefix. The combined query is valid.',
    hostQuery: HOST_BOTH,
    components: [hotelCard, roomTeaser],
    expectFailures: [],
  },
  {
    id: 'missing-alias',
    title: 'HotelCard forgot to alias amenities',
    note: 'Caught twice: the alias rule flags the fragment on its own, and the combined query clashes with the host.',
    hostQuery: HOST_BOTH,
    components: [{ ...hotelCard, fragment: HotelCard_listing_unaliasedAmenities }, roomTeaser],
    expectFailures: ['aliasRules', 'combined'],
  },
  {
    id: 'shared-prefix',
    title: 'RoomTeaser uses the same prefix as HotelCard',
    note: 'Every alias is individually fine and the query is valid, but two owners now share one namespace. Only the prefix check catches it.',
    hostQuery: HOST_BOTH,
    components: [
      hotelCard,
      {
        ...roomTeaser,
        prefix: HOTEL_CARD_PREFIX,
        fragment: ROOM_TEASER_FRAGMENT.replace('roomTeaser_total', 'hotelCard_total'),
      },
    ],
    expectFailures: ['prefixes'],
  },
  {
    id: 'drift',
    title: 'RoomTeaser asks for a field the graph does not have',
    note: 'The component is ahead of (or behind) the graph. The combined query fails validation before anything ships.',
    hostQuery: HOST_BOTH,
    components: [
      hotelCard,
      {
        ...roomTeaser,
        fragment: `fragment RoomTeaser_listing on Listing {
  hotelInfo {
    starRating
  }
  minRateSummary {
    roomTeaser_total: price(priceType: TOTAL) {
      amount
    }
  }
}`,
      },
    ],
    expectFailures: ['combined'],
  },
]
