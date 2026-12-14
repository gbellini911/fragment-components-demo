import { HotelCard, toHotelCardProps, type HotelCardListing } from '@fragment-demo/hotel-card'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

const listing: HotelCardListing = {
  hotelInfo: {
    id: '1',
    name: 'Test Hotel',
    hotelCard_amenities: [
      { code: 'WIFI', name: 'Free Wi-Fi', iconName: 'wifi' },
      { code: 'POOL', name: 'Swimming Pool' },
    ],
    hotelCard_images: [{ source: 'pic.svg', alt: 'Lobby' }],
  },
  minRateSummary: { hotelCard_price: { amount: '241.77', formattedAmount: '241' }, paymentDisclaimer: 'Pay later' },
}

describe('toHotelCardProps (fragment data -> display props)', () => {
  it('maps the aliased fragment fields to plain display props', () => {
    expect(toHotelCardProps(listing)).toEqual({
      name: 'Test Hotel',
      imageSrc: 'pic.svg',
      imageAlt: 'Lobby',
      amenities: [
        { code: 'WIFI', label: 'Free Wi-Fi' },
        { code: 'POOL', label: 'Swimming Pool' },
      ],
      price: { label: '$241', note: 'per night' },
      disclaimer: 'Pay later',
    })
  })

  it('falls back to the raw amount when there is no formatted amount', () => {
    const data = { ...listing, minRateSummary: { hotelCard_price: { amount: '99.50' } } }
    expect(toHotelCardProps(data).price?.label).toBe('$99.50')
  })

  it('copes with missing optional data (no rate, no image)', () => {
    const data: HotelCardListing = {
      hotelInfo: { ...listing.hotelInfo, hotelCard_images: [] },
      minRateSummary: null,
    }
    const props = toHotelCardProps(data)
    expect(props.price).toBeNull()
    expect(props.disclaimer).toBeNull()
    expect(props.imageSrc).toBeNull()
    expect(props.imageAlt).toBe('Test Hotel')
  })
})

describe('HotelCard overrides: undefined = default, null = suppress, node = host-supplied', () => {
  const render = (overrides?: Parameters<typeof HotelCard>[0]['overrides']) =>
    renderToStaticMarkup(createElement(HotelCard, { listing, overrides }))

  it('renders every default part when no override is given', () => {
    const html = render()
    expect(html).toContain('data-section="image"')
    expect(html).toContain('data-section="price"')
    expect(html).toContain('$241')
    expect(html).toContain('Free Wi-Fi')
  })

  it('suppresses a override (and its wrapper) when it is null', () => {
    const html = render({ price: null })
    expect(html).not.toContain('data-section="price"')
    expect(html).not.toContain('$241')
    expect(html).toContain('data-section="image"') // the others keep their default
  })

  it('renders the host node instead of the default', () => {
    const html = render({ image: createElement('b', { id: 'mine' }, 'Host image') })
    expect(html).toContain('id="mine"')
    expect(html).not.toContain('<img')
  })
})
