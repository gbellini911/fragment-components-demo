import { useQuery } from '@apollo/client/react'
import { HotelCard_listing } from '@fragment-demo/hotel-card'
import { HOST_DOCUMENT, HOST_QUERY, type HostData } from '../hostQuery'
import { CardList, Code, Panel, Step } from '../ui'

export function Basic() {
  const { data, loading, error } = useQuery<HostData>(HOST_DOCUMENT)

  return (
    <Step
      title="a. Basic: host query + the card's fragment"
      notice="The host wrote the query and spread ...HotelCard_listing. The card brought its own data need, and the host still asked for its own fields."
    >
      <div className="columns">
        <div>
          <Code
            title="Written by the host"
            text={HOST_QUERY}
            highlight={(line) => line.includes('...HotelCard_listing')}
          />
          <Code
            title="Shipped by the hotel-card package (the host appends this text)"
            text={HotelCard_listing}
            highlight={(line) => line.includes('hotelCard_')}
          />
        </div>
        <div>
          {loading && <p>Loading from the in-memory graph...</p>}
          {error && <Panel title="Error" tone="bad">{error.message}</Panel>}
          {data && <CardList listings={data.listings} />}
        </div>
      </div>
    </Step>
  )
}
