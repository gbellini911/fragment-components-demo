/**
 * The data this component needs, written by the component's owner and shipped with the package.
 *
 * Rules the package follows (these are what the "combined check" in step e enforces):
 *  - the fragment name starts with the package name: `HotelCard_listing`
 *  - every field that takes arguments is aliased, and every alias starts with `hotelCard_`
 *    (`hotelCard_amenities: amenities(filter: TOP)`), so a host can ask for the same field
 *    with different arguments without the whole query being rejected.
 *
 * The host writes the query, spreads `...HotelCard_listing` and appends this text.
 */

export const HOTEL_CARD_FRAGMENT_NAME = 'HotelCard_listing'

/** Every alias this package adds starts with this. No other package may use it. */
export const HOTEL_CARD_PREFIX = 'hotelCard_'

export const HotelCard_listing = `fragment HotelCard_listing on Listing {
  hotelInfo {
    id
    name
    hotelCard_amenities: amenities(filter: TOP) {
      code
      name
      iconName
    }
    hotelCard_images: images(imageLimit: 1) {
      source
      alt
    }
  }
  minRateSummary {
    hotelCard_price: price(priceType: NIGHTLY) {
      amount
      formattedAmount
    }
    paymentDisclaimer
  }
}`

/**
 * DEMO ONLY: what the fragment would look like if its author forgot to alias `amenities`.
 * Used in step c (clash) and step e (combined check) to show what goes wrong. Never use this in an app.
 */
export const HotelCard_listing_unaliasedAmenities = HotelCard_listing.replace('hotelCard_amenities: ', '')
