import { HotelCard_listing } from '@fragment-demo/hotel-card'
import { parse } from 'graphql'

/**
 * The query the HOST writes. It spreads the card's fragment by name and asks for its own fields too
 * (`amenities(filter: LIST)`: the full list, for a host-owned summary line under each card).
 *
 * The card's own amenities use `filter: TOP`. They only coexist because the fragment aliases them
 * (`hotelCard_amenities`); see step c.
 */
export const HOST_QUERY = `query HostListings {
  listings {
    ...HotelCard_listing
    hotelInfo {
      id
      amenities(filter: LIST) {
        code
        category
      }
    }
  }
}`

/** The host appends the fragment text to its own query text. */
export function buildHostQueryText(fragmentText: string = HotelCard_listing): string {
  return `${HOST_QUERY}\n\n${fragmentText}`
}

export const HOST_DOCUMENT = parse(buildHostQueryText())

/** Host-side result type: the card's fields plus the host's own. */
export type HostListing = {
  hotelInfo: {
    id: string
    name: string
    hotelCard_amenities: Array<{ code: string; name: string; iconName?: string | null }>
    hotelCard_images: Array<{ source: string; alt?: string | null }>
    amenities: Array<{ code: string; category?: string | null }>
  }
  minRateSummary: {
    hotelCard_price: { amount: string; formattedAmount?: string | null } | null
    paymentDisclaimer?: string | null
  } | null
}

export type HostData = { listings: HostListing[] }
