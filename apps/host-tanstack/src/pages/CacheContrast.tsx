import { useQueryClient } from '@tanstack/react-query'
import { QUERY_A_TEXT, QUERY_B_TEXT, type CacheQueryData } from '../cacheQueries'
import { queryKeyFor } from '../executeQuery'
import { Badge, Code, Panel, Step } from '../../../host/src/ui'
import { useGraphQuery } from '../useGraphQuery'

const yesNo = (value: boolean) => <Badge tone={value ? 'good' : 'bad'}>{value ? 'yes' : 'NO'}</Badge>

export function CacheContrast() {
  const queryClient = useQueryClient()
  const a = useGraphQuery<CacheQueryData>(QUERY_A_TEXT)
  const b = useGraphQuery<CacheQueryData>(QUERY_B_TEXT)

  // Read straight from the TanStack Query cache, not from the hook results.
  const cachedA = queryClient.getQueryData<CacheQueryData>(queryKeyFor(QUERY_A_TEXT))
  const cachedB = queryClient.getQueryData<CacheQueryData>(queryKeyFor(QUERY_B_TEXT))
  const done = Boolean(a.data && b.data)
  const hotelA = cachedA?.listings[0]?.hotelInfo
  const hotelB = cachedB?.listings[0]?.hotelInfo

  return (
    <Step
      title="4. Cache: contrast with Apollo"
      notice="The overwrite problem is specific to normalized caches like Apollo's. TanStack Query avoids it but gives up shared, merged objects, so the same hotel fetched by two queries is stored twice."
    >
      <div className="columns">
        <div>
          <Code title="Query A" text={QUERY_A_TEXT} highlight={(line) => line.trim() === 'name'} />
          <Code title="Query B (same field, same arguments)" text={QUERY_B_TEXT} highlight={(line) => line.trim() === 'category'} />
        </div>
        <div>
          {!done && <p>Running both queries...</p>}
          {done && hotelA && hotelB && (
            <>
              <Panel title="After both queries ran" tone="good">
                <p>A still readable from the cache: {yesNo(Boolean(cachedA))}</p>
                <p>B readable from the cache: {yesNo(Boolean(cachedB))}</p>
                <p>
                  A's amenity items still have <code>name</code>:{' '}
                  {yesNo(hotelA.amenities.every((item) => item.name !== undefined))}
                </p>
                <p>
                  B's amenity items have <code>category</code>:{' '}
                  {yesNo(hotelB.amenities.every((item) => item.category !== undefined))}
                </p>
                <p>
                  Separate cache entries for these two queries:{' '}
                  {[QUERY_A_TEXT, QUERY_B_TEXT].filter((text) => queryClient.getQueryState(queryKeyFor(text))).length}
                </p>
              </Panel>
              <Panel title={`The cost: hotel ${hotelA.id} is stored twice`}>
                <p>
                  The same hotel object in both entries? {yesNo(hotelA === hotelB)}
                </p>
                <p className="legend">Each entry holds its own copy. Nothing is merged or shared between queries.</p>
              </Panel>
              <Code title="Entry for query A (hotel 1, first amenity)" text={JSON.stringify(hotelA.amenities[0], null, 2)} />
              <Code title="Entry for query B (hotel 1, first amenity)" text={JSON.stringify(hotelB.amenities[0], null, 2)} />
            </>
          )}
        </div>
      </div>
    </Step>
  )
}
