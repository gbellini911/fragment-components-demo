/**
 * A made-up schema shaped like a hotel listing graph, just enough to show the concerns.
 * Nothing here comes from any real graph. (Schema copied from the fragment-concerns sandbox;
 * only the sample data is richer so the cards look like a list.)
 *
 * Shape notes that matter for the demo:
 *  - `Hotel` has an `id`, so Apollo normalises it (`Hotel:1`).
 *  - `Listing`, `RateSummary` and `Amenity` have no `id`, so Apollo cannot normalise them on its own.
 *  - `amenities`, `images` and `price` take arguments: those are the fields that can clash.
 */
import { buildSchema } from 'graphql'

export const typeDefs = /* GraphQL */ `
  enum AmenityFilter {
    TOP
    LIST
  }

  enum PriceType {
    NIGHTLY
    TOTAL
  }

  type Amenity {
    code: String!
    name: String!
    iconName: String
    category: String
  }

  type Image {
    source: String!
    alt: String
  }

  type HotelPrice {
    amount: String!
    formattedAmount: String
  }

  type RateSummary {
    price(priceType: PriceType): HotelPrice
    paymentDisclaimer: String
  }

  type Hotel {
    id: ID!
    name: String!
    amenities(filter: AmenityFilter): [Amenity!]!
    images(imageLimit: Int): [Image!]!
  }

  type Listing {
    hotelInfo: Hotel!
    minRateSummary: RateSummary
  }

  type Query {
    listings: [Listing!]!
  }
`

export const schema = buildSchema(typeDefs)

/** One global catalogue: a given code always has the same name/icon/category. */
const CATALOG: Record<string, { code: string; name: string; iconName: string; category: string }> = {
  WIFI: { code: 'WIFI', name: 'Free Wi-Fi', iconName: 'wifi', category: 'Internet' },
  POOL: { code: 'POOL', name: 'Swimming Pool', iconName: 'pool', category: 'Leisure' },
  GYM: { code: 'GYM', name: 'Fitness Center', iconName: 'gym', category: 'Leisure' },
  PARK: { code: 'PARK', name: 'Free Parking', iconName: 'parking', category: 'Transport' },
  BRKF: { code: 'BRKF', name: 'Breakfast Included', iconName: 'breakfast', category: 'Dining' },
}

/** Inline SVG so the demo needs no image files and no network. */
function picture(label: string, hue: number): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="hsl(${hue} 55% 52%)"/><stop offset="1" stop-color="hsl(${hue + 40} 60% 30%)"/>` +
    `</linearGradient></defs><rect width="640" height="360" fill="url(#g)"/>` +
    `<text x="320" y="196" font-family="sans-serif" font-size="44" fill="white" text-anchor="middle">${label}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

type HotelSeed = {
  id: string
  name: string
  amenities: string[]
  hue: number
  nightly: [amount: string, formatted: string]
  total: [amount: string, formatted: string]
  disclaimer: string | null
}

const HOTELS: HotelSeed[] = [
  {
    id: '1',
    name: 'Harbor View Hotel',
    amenities: ['WIFI', 'POOL', 'GYM', 'PARK'],
    hue: 210,
    nightly: ['241.77', '241'],
    total: ['332.47', '332'],
    disclaimer: 'Pay later available',
  },
  {
    id: '2',
    name: 'Maple Court Inn',
    amenities: ['WIFI', 'BRKF', 'PARK'],
    hue: 150,
    nightly: ['129.00', '129'],
    total: ['187.40', '187'],
    disclaimer: null,
  },
  {
    id: '3',
    name: 'Skyline Suites',
    amenities: ['POOL', 'GYM', 'BRKF', 'WIFI'],
    hue: 280,
    nightly: ['318.50', '318'],
    total: ['455.10', '455'],
    disclaimer: 'Free cancellation until check-in day',
  },
]

function makeHotel(seed: HotelSeed) {
  const all = seed.amenities.map((code) => CATALOG[code])
  const pictures = [
    { source: picture(seed.name, seed.hue), alt: `${seed.name} lobby` },
    { source: picture('Room', seed.hue + 20), alt: `${seed.name} room` },
    { source: picture('Pool', seed.hue + 40), alt: `${seed.name} pool` },
  ]
  return {
    id: seed.id,
    name: seed.name,
    // graphql-js calls function properties as (args, context, info), so these act as resolvers.
    amenities: ({ filter }: { filter?: string }) => (filter === 'TOP' ? all.slice(0, 2) : all),
    images: ({ imageLimit }: { imageLimit?: number }) => pictures.slice(0, imageLimit ?? pictures.length),
  }
}

export const rootValue = {
  listings: () =>
    HOTELS.map((seed) => ({
      hotelInfo: makeHotel(seed),
      minRateSummary: {
        paymentDisclaimer: seed.disclaimer,
        price: ({ priceType }: { priceType?: string }) => {
          const [amount, formattedAmount] = priceType === 'TOTAL' ? seed.total : seed.nightly
          return { amount, formattedAmount }
        },
      },
    })),
}
