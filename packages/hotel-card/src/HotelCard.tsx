import type { ReactNode } from 'react'
import './hotel-card.css'
import { toHotelCardProps } from './mapper'
import type { HotelCardListing } from './types'

/**
 * Slot contract (the same for every slot):
 *   undefined -> the card renders its default content, built from the fragment data
 *   null      -> the card renders nothing for that slot (suppressed, no empty wrapper)
 *   a node    -> the card renders what the host supplied instead
 */
export type HotelCardSlots = {
  image?: ReactNode
  amenities?: ReactNode
  price?: ReactNode
  disclaimer?: ReactNode
}

export function resolveSlot(slot: ReactNode | undefined, fallback: ReactNode): ReactNode {
  return slot === undefined ? fallback : slot
}

export type HotelCardComponentProps = {
  /** The data selected by `HotelCard_listing`. The host passes the listing it got from its own query. */
  listing: HotelCardListing
  slots?: HotelCardSlots
}

export function HotelCard({ listing, slots = {} }: HotelCardComponentProps) {
  const props = toHotelCardProps(listing)

  const image = resolveSlot(
    slots.image,
    props.imageSrc ? <img className="hotel-card__img" src={props.imageSrc} alt={props.imageAlt} /> : null,
  )
  const amenities = resolveSlot(
    slots.amenities,
    props.amenities.length > 0 ? (
      <ul className="hotel-card__amenities">
        {props.amenities.map((a) => (
          <li key={a.code}>{a.label}</li>
        ))}
      </ul>
    ) : null,
  )
  const price = resolveSlot(
    slots.price,
    props.price ? (
      <p className="hotel-card__price">
        <strong>{props.price.label}</strong> <span>{props.price.note}</span>
      </p>
    ) : null,
  )
  const disclaimer = resolveSlot(
    slots.disclaimer,
    props.disclaimer ? <p className="hotel-card__disclaimer">{props.disclaimer}</p> : null,
  )

  return (
    <article className="hotel-card">
      {image !== null && (
        <div className="hotel-card__image" data-slot="image">
          {image}
        </div>
      )}
      <div className="hotel-card__body">
        <h3 className="hotel-card__name">{props.name}</h3>
        {amenities !== null && <div data-slot="amenities">{amenities}</div>}
        {price !== null && <div data-slot="price">{price}</div>}
        {disclaimer !== null && <div data-slot="disclaimer">{disclaimer}</div>}
      </div>
    </article>
  )
}
