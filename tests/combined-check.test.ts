import { isClean, runAllChecks, schema, type CheckReport } from '@fragment-demo/graph'
import { describe, expect, it } from 'vitest'
import { SCENARIOS } from '../apps/host/src/scenarios'

describe('combined check scenarios (the ones shown in step e)', () => {
  for (const scenario of SCENARIOS) {
    it(`${scenario.id}: ${scenario.expectFailures.length === 0 ? 'passes' : `fails on ${scenario.expectFailures.join(' + ')}`}`, () => {
      const report = runAllChecks(schema, scenario.hostQuery, scenario.components)
      const failing = (Object.keys(report) as Array<keyof CheckReport>).filter((key) => report[key].length > 0)

      expect(failing.sort()).toEqual([...scenario.expectFailures].sort())
      expect(isClean(report)).toBe(scenario.expectFailures.length === 0)
    })
  }

  it('reports readable messages for the failures', () => {
    const byId = (id: string) => {
      const s = SCENARIOS.find((x) => x.id === id)!
      return runAllChecks(schema, s.hostQuery, s.components)
    }
    expect(byId('missing-alias').aliasRules[0]).toMatch(/"amenities" has arguments but no alias/)
    expect(byId('missing-alias').combined[0]).toMatch(/differing arguments/)
    expect(byId('shared-prefix').prefixes[0]).toMatch(/share the prefix "hotelCard_"/)
    expect(byId('drift').combined[0]).toMatch(/Cannot query field "starRating"/)
  })
})
