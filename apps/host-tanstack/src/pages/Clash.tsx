import { HotelCard_listing, HotelCard_listing_unaliasedAmenities } from '@fragment-demo/hotel-card'
import { useState } from 'react'
import { GraphQLRequestError } from '../executeQuery'
import { HOST_QUERY, buildHostQueryText, type HostData } from '../../../host/src/hostQuery'
import { Badge, CardList, Code, Panel, Step, Toggle } from '../../../host/src/ui'
import { useGraphQuery } from '../useGraphQuery'

export function Clash() {
  const [aliased, setAliased] = useState(true)
  const fragmentText = aliased ? HotelCard_listing : HotelCard_listing_unaliasedAmenities
  const { data, isPending, error } = useGraphQuery<HostData>(buildHostQueryText(fragmentText))

  const messages = error instanceof GraphQLRequestError ? error.messages : error ? [error.message] : []
  const isAmenitiesLine = (line: string) => line.includes('amenities(filter:')

  return (
    <Step
      title="3. Clash: same field, different arguments"
      notice="This is a GraphQL rule, not an Apollo one: without the alias the whole query is rejected by validation, so a TanStack host hits it too."
    >
      <div className="controls">
        <Toggle
          checked={aliased}
          onChange={setAliased}
          label="Fragment aliases its field"
          hint={aliased ? 'hotelCard_amenities: amenities(filter: TOP)' : 'amenities(filter: TOP)  (alias removed)'}
        />
        {!isPending && <Badge tone={error ? 'bad' : 'good'}>{error ? 'Query rejected' : 'Query accepted'}</Badge>}
      </div>
      <div className="columns">
        <div>
          <Code title="Written by the host" text={HOST_QUERY} highlight={isAmenitiesLine} />
          <Code title="Shipped by the hotel-card package" text={fragmentText} highlight={isAmenitiesLine} />
        </div>
        <div>
          {isPending && <p>Running against the in-memory graph...</p>}
          {error && (
            <Panel title="Query rejected by GraphQL validation: errors, no data" tone="bad">
              {messages.map((message) => (
                <p className="error-text" key={message}>
                  {message}
                </p>
              ))}
            </Panel>
          )}
          {data && <CardList listings={data.listings} />}
        </div>
      </div>
    </Step>
  )
}
