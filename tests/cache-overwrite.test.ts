/**
 * Two queries, same field and arguments, different sub-fields, list items without an id.
 * Adapted from the sandbox's 03-cache-list-overwrite test; the logic lives in the demo-graph package
 * so the UI (step d) and these tests run exactly the same code.
 */
import { QUERY_A_TEXT, QUERY_B_TEXT, runCacheOverwrite } from '@fragment-demo/graph'
import { describe, expect, it } from 'vitest'

describe('cache overwrite on a list of objects without an id', () => {
  it('default cache: query B silently replaces query A, and Apollo says nothing', async () => {
    const result = await runCacheOverwrite({ fix: false })

    expect(result.aReadableAfterA).toBe(true)
    expect(result.aReadableAfterB).toBe(false) // A lost its data
    expect(result.bReadableAfterB).toBe(true)
    expect(result.warningsDuringB).toEqual([]) // no warning
    expect(JSON.stringify(result.snapshotAfterB)).not.toContain('Free Wi-Fi') // names are gone
  })

  it('with keyFields: ["code"] on Amenity, both queries survive', async () => {
    const result = await runCacheOverwrite({ fix: true })

    expect(result.aReadableAfterA).toBe(true)
    expect(result.aReadableAfterB).toBe(true)
    expect(result.bReadableAfterB).toBe(true)
    expect(result.warningsDuringB).toEqual([])
    // Amenities are now normalised entries holding the union of what both queries asked for.
    const merged = JSON.stringify(result.snapshotAfterB)
    expect(merged).toContain('Amenity:{\\"code\\":\\"WIFI\\"}')
    expect(merged).toContain('Free Wi-Fi')
    expect(merged).toContain('Internet')
  })

  it('the two demo queries differ only in the sub-field they ask for', () => {
    expect(QUERY_A_TEXT).toContain('amenities(filter: LIST)')
    expect(QUERY_B_TEXT).toContain('amenities(filter: LIST)')
    expect(QUERY_A_TEXT).toContain('name')
    expect(QUERY_B_TEXT).toContain('category')
  })
})
