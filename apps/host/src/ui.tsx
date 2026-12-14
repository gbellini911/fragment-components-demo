import type { ReactNode } from 'react'
import { HotelCard, type HotelCardOverrides } from '@fragment-demo/hotel-card'
import type { HostListing } from './hostQuery'

export function Step({ title, notice, children }: { title: string; notice: string; children: ReactNode }) {
  return (
    <section className="step">
      <h2>{title}</h2>
      <p className="notice">
        <span className="notice__label">Notice:</span> {notice}
      </p>
      {children}
    </section>
  )
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean
  onChange: (value: boolean) => void
  label: string
  hint?: string
}) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className="toggle__text">
        {label}
        {hint && <small>{hint}</small>}
      </span>
    </label>
  )
}

export function Code({
  text,
  title,
  highlight,
}: {
  text: string
  title?: string
  /** Lines for which this returns true get a highlight. */
  highlight?: (line: string) => boolean
}) {
  return (
    <figure className="code">
      {title && <figcaption>{title}</figcaption>}
      <pre>
        {text.split('\n').map((line, index) => (
          <span key={index} className={highlight?.(line) ? 'code__line code__line--hot' : 'code__line'}>
            {line || ' '}
          </span>
        ))}
      </pre>
    </figure>
  )
}

export function Badge({ tone, children }: { tone: 'good' | 'bad' | 'neutral'; children: ReactNode }) {
  return <span className={`badge badge--${tone}`}>{children}</span>
}

export function Panel({ title, tone, children }: { title: string; tone?: 'good' | 'bad'; children: ReactNode }) {
  return (
    <div className={`panel${tone ? ` panel--${tone}` : ''}`}>
      <h3>{title}</h3>
      {children}
    </div>
  )
}

/** A card plus the host's own line under it (built from the host's own `amenities(filter: LIST)`). */
export function CardList({
  listings,
  overridesFor,
}: {
  listings: HostListing[]
  overridesFor?: (listing: HostListing) => HotelCardOverrides | undefined
}) {
  return (
    <div className="cards">
      {listings.map((listing) => (
        <div className="cards__item" key={listing.hotelInfo.id}>
          <HotelCard listing={listing} overrides={overridesFor?.(listing)} />
          <p className="host-line">
            Host data: {listing.hotelInfo.amenities.length} amenities in total (
            {[...new Set(listing.hotelInfo.amenities.map((a) => a.category))].join(', ')})
          </p>
        </div>
      ))}
    </div>
  )
}
