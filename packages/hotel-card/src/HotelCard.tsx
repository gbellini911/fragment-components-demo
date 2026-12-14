import type { ReactNode } from 'react'
import './hotel-card.css'
import { toHotelCardProps } from './mapper'
import type { HotelCardListing } from './types'

/**
 * Override contract (the same for every section):
 *   undefined -> the card renders its default content, built from the fragment data
 *   null      -> the card renders nothing for that section (suppressed, no empty wrapper)
 *   a node    -> the card renders what the host supplied instead
 */
export type HotelCardOverrides = {
  image?: ReactNode
  amenities?: ReactNode
  price?: ReactNode
  disclaimer?: ReactNode
}

export function resolveOverride(override: ReactNode | undefined, fallback: ReactNode): ReactNode {
  return override === undefined ? fallback : override
}

export type HotelCardComponentProps = {
  /** The data selected by `HotelCard_listing`. The host passes the listing it got from its own query. */
  listing: HotelCardListing
  overrides?: HotelCardOverrides
}

export function HotelCard({ listing, overrides = {} }: HotelCardComponentProps) {
  const props = toHotelCardProps(listing)

  const image = resolveOverride(
    overrides.image,
    props.imageSrc ? <img className="hotel-card__img" src={props.imageSrc} alt={props.imageAlt} /> : null,
  )
  const amenities = resolveOverride(
    overrides.amenities,
    props.amenities.length > 0 ? (
      <ul className="hotel-card__amenities">
        {props.amenities.map((a) => (
          <li key={a.code}>{a.label}</li>
        ))}
      </ul>
    ) : null,
  )
  const price = resolveOverride(
    overrides.price,
    props.price ? (
      <p className="hotel-card__price">
        <strong>{props.price.label}</strong> <span>{props.price.note}</span>
      </p>
    ) : null,
  )
  const disclaimer = resolveOverride(
    overrides.disclaimer,
    props.disclaimer ? <p className="hotel-card__disclaimer">{props.disclaimer}</p> : null,
  )

  return (
    <article className="hotel-card">
      {image !== null && (
        <div className="hotel-card__image" data-section="image">
          {image}
        </div>
      )}
      <div className="hotel-card__body">
        <h3 className="hotel-card__name">{props.name}</h3>
        {amenities !== null && <div data-section="amenities">{amenities}</div>}
        {price !== null && <div data-section="price">{price}</div>}
        {disclaimer !== null && <div data-section="disclaimer">{disclaimer}</div>}
      </div>
    </article>
  )
}
