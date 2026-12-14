/** The shape of the data `HotelCard_listing` selects. Written by hand (no codegen in this demo). */
export type HotelCardListing = {
  hotelInfo: {
    id: string
    name: string
    hotelCard_amenities: Array<{ code: string; name: string; iconName?: string | null }>
    hotelCard_images: Array<{ source: string; alt?: string | null }>
  }
  minRateSummary: {
    hotelCard_price: { amount: string; formattedAmount?: string | null } | null
    paymentDisclaimer?: string | null
  } | null
}

/** What the card actually displays. The component never sees raw GraphQL field names. */
export type HotelCardProps = {
  name: string
  imageSrc: string | null
  imageAlt: string
  amenities: Array<{ code: string; label: string }>
  price: { label: string; note: string } | null
  disclaimer: string | null
}
