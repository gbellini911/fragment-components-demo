import {
  CACHE_FIX_TEXT,
  QUERY_A_TEXT,
  QUERY_B_TEXT,
  runCacheOverwrite,
  type CacheOverwriteResult,
} from '@fragment-demo/graph'
import { useEffect, useState } from 'react'
import { Badge, Code, Panel, Step, Toggle } from '../ui'

const yesNo = (value: boolean) => <Badge tone={value ? 'good' : 'bad'}>{value ? 'yes' : 'NO, data lost'}</Badge>

export function CacheOverwrite() {
  const [fix, setFix] = useState(false)
  const [run, setRun] = useState(0)
  const [result, setResult] = useState<CacheOverwriteResult | null>(null)

  useEffect(() => {
    let cancelled = false
    setResult(null)
    runCacheOverwrite({ fix }).then((next) => {
      if (!cancelled) setResult(next)
    })
    return () => {
      cancelled = true
    }
  }, [fix, run])

  const lost = result ? !result.aReadableAfterB : false

  return (
    <Step
      title="d. Cache overwrite: no error, no warning, data gone"
      notice="Two queries ask the same field with the same arguments but different sub-fields. Query B silently replaces what query A stored, so A can no longer be read from the cache."
    >
      <div className="controls">
        <Toggle checked={fix} onChange={setFix} label="Apply the fix" hint="Amenity: { keyFields: ['code'] }" />
        <button type="button" className="button" onClick={() => setRun((n) => n + 1)}>
          Run both queries again
        </button>
      </div>
      <div className="columns">
        <div>
          <Code title="Query A (runs first)" text={QUERY_A_TEXT} highlight={(line) => line.trim() === 'name'} />
          <Code title="Query B (runs second)" text={QUERY_B_TEXT} highlight={(line) => line.trim() === 'category'} />
          {fix && <Code title="Cache config (the fix)" text={CACHE_FIX_TEXT} />}
        </div>
        <div>
          {!result && <p>Running...</p>}
          {result && (
            <>
              <Panel title="After query A ran">
                <p>
                  A readable from cache: {yesNo(result.aReadableAfterA)}
                </p>
                <Code text={JSON.stringify(result.snapshotAfterA, null, 2)} />
              </Panel>
              <Panel title="After query B ran" tone={lost ? 'bad' : 'good'}>
                <p>
                  A readable from cache: {yesNo(result.aReadableAfterB)}
                </p>
                <p>
                  B readable from cache: {yesNo(result.bReadableAfterB)}
                </p>
                <p>
                  Apollo warnings while B ran:{' '}
                  {result.warningsDuringB.length === 0 ? <Badge tone="neutral">none</Badge> : result.warningsDuringB.join(' | ')}
                </p>
                <Code text={JSON.stringify(result.snapshotAfterB, null, 2)} />
              </Panel>
            </>
          )}
        </div>
      </div>
    </Step>
  )
}
