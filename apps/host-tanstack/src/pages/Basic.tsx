import { HotelCard_listing } from '@fragment-demo/hotel-card'
import { HOST_QUERY, buildHostQueryText, type HostData } from '../../../host/src/hostQuery'
import { CardList, Code, Panel, Step } from '../../../host/src/ui'
import { useGraphQuery } from '../useGraphQuery'

export function Basic() {
  const { data, isPending, error } = useGraphQuery<HostData>(buildHostQueryText())

  return (
    <Step
      title="1. Basic: the same fragment, a different data library"
      notice="The fragment is plain text, so it works with any data library: this host appends it to its own query and runs it with TanStack Query."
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
          <Code
            title="How this host runs it (useQuery + graphql-js execute)"
            text={`useQuery({\n  queryKey: ['graphql', queryText],\n  queryFn: () => executeQuery(queryText),\n})`}
          />
        </div>
        <div>
          {isPending && <p>Loading from the in-memory graph...</p>}
          {error && <Panel title="Error" tone="bad">{error.message}</Panel>}
          {data && <CardList listings={data.listings} />}
        </div>
      </div>
    </Step>
  )
}
