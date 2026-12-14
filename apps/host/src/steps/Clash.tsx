import { ApolloError } from '@apollo/client/core'
import { createDemoClient } from '@fragment-demo/graph'
import { HotelCard_listing, HotelCard_listing_unaliasedAmenities } from '@fragment-demo/hotel-card'
import { parse } from 'graphql'
import { useEffect, useState } from 'react'
import { HOST_QUERY, buildHostQueryText, type HostData, type HostListing } from '../hostQuery'
import { Badge, CardList, Code, Panel, Step, Toggle } from '../ui'

type Outcome =
  | { status: 'loading' }
  | { status: 'ok'; listings: HostListing[] }
  | { status: 'rejected'; messages: string[] }

export function Clash() {
  const [aliased, setAliased] = useState(true)
  const [outcome, setOutcome] = useState<Outcome>({ status: 'loading' })

  const fragmentText = aliased ? HotelCard_listing : HotelCard_listing_unaliasedAmenities

  useEffect(() => {
    let cancelled = false
    setOutcome({ status: 'loading' })
    const { client } = createDemoClient() // fresh cache each time
    client
      .query<HostData>({ query: parse(buildHostQueryText(fragmentText)) })
      .then(
        (result) => ({ status: 'ok', listings: result.data.listings }) as Outcome,
        (error: unknown) => {
          const messages =
            error instanceof ApolloError && error.graphQLErrors.length > 0
              ? error.graphQLErrors.map((e) => e.message)
              : [String((error as Error)?.message ?? error)]
          return { status: 'rejected', messages } as Outcome
        },
      )
      .then((next) => {
        if (!cancelled) setOutcome(next)
      })
    return () => {
      cancelled = true
    }
  }, [fragmentText])

  const isAmenitiesLine = (line: string) => line.includes('amenities(filter:')

  return (
    <Step
      title="c. Clash: same field, different arguments"
      notice="Without the alias, the host's amenities(filter: LIST) and the card's amenities(filter: TOP) cannot share a response key, so the server rejects the whole operation: no cards, no host data."
    >
      <div className="controls">
        <Toggle
          checked={aliased}
          onChange={setAliased}
          label="Fragment aliases its field"
          hint={aliased ? 'hotelCard_amenities: amenities(filter: TOP)' : 'amenities(filter: TOP)  (alias removed)'}
        />
        {outcome.status !== 'loading' && (
          <Badge tone={outcome.status === 'ok' ? 'good' : 'bad'}>
            {outcome.status === 'ok' ? 'Query accepted' : 'Query rejected'}
          </Badge>
        )}
      </div>
      <div className="columns">
        <div>
          <Code title="Written by the host" text={HOST_QUERY} highlight={isAmenitiesLine} />
          <Code title="Shipped by the hotel-card package" text={fragmentText} highlight={isAmenitiesLine} />
        </div>
        <div>
          {outcome.status === 'loading' && <p>Running against the in-memory graph...</p>}
          {outcome.status === 'rejected' && (
            <Panel title="Graph response: errors, no data" tone="bad">
              {outcome.messages.map((message) => (
                <p className="error-text" key={message}>
                  {message}
                </p>
              ))}
            </Panel>
          )}
          {outcome.status === 'ok' && <CardList listings={outcome.listings} />}
        </div>
      </div>
    </Step>
  )
}
