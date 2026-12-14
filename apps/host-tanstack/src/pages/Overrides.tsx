import type { HotelCardOverrides } from '@fragment-demo/hotel-card'
import { useState } from 'react'
import { buildHostQueryText, type HostData } from '../../../host/src/hostQuery'
import { CardList, Code, Panel, Step, Toggle } from '../../../host/src/ui'
import { useGraphQuery } from '../useGraphQuery'

function HostImage() {
  return (
    <div className="host-image">
      <strong>Spring sale</strong>
      <span>Image supplied by the host</span>
    </div>
  )
}

export function Overrides() {
  const { data, isPending, error } = useGraphQuery<HostData>(buildHostQueryText())
  const [hidePrice, setHidePrice] = useState(false)
  const [replaceImage, setReplaceImage] = useState(false)

  const overrides: HotelCardOverrides = {}
  if (hidePrice) overrides.price = null
  if (replaceImage) overrides.image = <HostImage />

  const lines = [
    hidePrice && '    price: null,            // suppressed: nothing rendered',
    replaceImage && '    image: <HostImage />,   // host-supplied node',
  ].filter(Boolean)
  const snippet =
    lines.length === 0
      ? '<HotelCard listing={listing} />\n// every override is undefined: all default content'
      : `<HotelCard\n  listing={listing}\n  overrides={{\n${lines.join('\n')}\n    // amenities, disclaimer: undefined -> default\n  }}\n/>`

  return (
    <Step
      title="2. Overrides: undefined, null, or a node"
      notice="The override contract does not depend on the data library: undefined keeps the default, null removes that part, a node replaces it."
    >
      <div className="controls">
        <Toggle checked={hidePrice} onChange={setHidePrice} label="Hide price" hint="overrides.price = null" />
        <Toggle checked={replaceImage} onChange={setReplaceImage} label="Replace image" hint="overrides.image = <HostImage />" />
      </div>
      <div className="columns">
        <div>
          <Code title="What the host passes" text={snippet} />
          <p className="legend">
            <code>undefined</code> = default from the fragment, <code>null</code> = suppress, node = host-supplied.
          </p>
        </div>
        <div>
          {isPending && <p>Loading from the in-memory graph...</p>}
          {error && <Panel title="Error" tone="bad">{error.message}</Panel>}
          {data && <CardList listings={data.listings} overridesFor={() => overrides} />}
        </div>
      </div>
    </Step>
  )
}
