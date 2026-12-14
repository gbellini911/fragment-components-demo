import type { HotelCardListing, HotelCardProps } from './types'

/**
 * Fragment data in, display props out. Pure, so it is trivial to test and the only place that knows
 * about the aliased field names (`hotelCard_amenities`, ...).
 */
export function toHotelCardProps(listing: HotelCardListing): HotelCardProps {
  const { hotelInfo, minRateSummary } = listing
  const image = hotelInfo.hotelCard_images[0]
  const price = minRateSummary?.hotelCard_price

  return {
    name: hotelInfo.name,
    imageSrc: image?.source ?? null,
    imageAlt: image?.alt ?? hotelInfo.name,
    amenities: hotelInfo.hotelCard_amenities.map((a) => ({ code: a.code, label: a.name })),
    price: price ? { label: `$${price.formattedAmount ?? price.amount}`, note: 'per night' } : null,
    disclaimer: minRateSummary?.paymentDisclaimer ?? null,
  }
}
