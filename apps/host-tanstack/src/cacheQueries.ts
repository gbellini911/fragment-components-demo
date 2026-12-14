/**
 * The two queries of the cache page. Same text as the Apollo host's step d (the tests check that),
 * so the two hosts are compared on exactly the same queries: same field, same arguments,
 * different sub-fields.
 */
export const QUERY_A_TEXT = `query FirstComponent {
  listings {
    hotelInfo {
      id
      amenities(filter: LIST) {
        code
        name
      }
    }
  }
}`

export const QUERY_B_TEXT = `query SecondComponent {
  listings {
    hotelInfo {
      id
      amenities(filter: LIST) {
        code
        category
      }
    }
  }
}`

export type CacheQueryData = {
  listings: Array<{
    hotelInfo: { id: string; amenities: Array<{ code: string; name?: string; category?: string }> }
  }>
}
