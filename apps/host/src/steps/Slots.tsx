import { useQuery } from '@apollo/client/react'
import type { HotelCardSlots } from '@fragment-demo/hotel-card'
import { useState } from 'react'
import { HOST_DOCUMENT, type HostData } from '../hostQuery'
import { CardList, Code, Panel, Step, Toggle } from '../ui'

function HostImage() {
  return (
    <div className="host-image">
      <strong>Spring sale</strong>
      <span>Image supplied by the host</span>
    </div>
  )
}

export function Slots() {
  const { data, loading, error } = useQuery<HostData>(HOST_DOCUMENT)
  const [hidePrice, setHidePrice] = useState(false)
  const [replaceImage, setReplaceImage] = useState(false)

  const slots: HotelCardSlots = {}
  if (hidePrice) slots.price = null
  if (replaceImage) slots.image = <HostImage />

  const lines = [
    hidePrice && '    price: null,            // suppressed: nothing rendered',
    replaceImage && '    image: <HostImage />,   // host-supplied node',
  ].filter(Boolean)
  const snippet =
    lines.length === 0
      ? '<HotelCard listing={listing} />\n// every slot is undefined: all default content'
      : `<HotelCard\n  listing={listing}\n  slots={{\n${lines.join('\n')}\n    // amenities, disclaimer: undefined -> default\n  }}\n/>`

  return (
    <Step
      title="b. Slots: undefined, null, or a node"
      notice="Same data, same query. undefined keeps the card's default, null removes that part, a node replaces it. Nothing about the query changes."
    >
      <div className="controls">
        <Toggle checked={hidePrice} onChange={setHidePrice} label="Hide price" hint="slots.price = null" />
        <Toggle checked={replaceImage} onChange={setReplaceImage} label="Replace image" hint="slots.image = <HostImage />" />
      </div>
      <div className="columns">
        <div>
          <Code title="What the host passes" text={snippet} />
          <p className="legend">
            <code>undefined</code> = default from the fragment, <code>null</code> = suppress, node = host-supplied.
          </p>
        </div>
        <div>
          {loading && <p>Loading from the in-memory graph...</p>}
          {error && <Panel title="Error" tone="bad">{error.message}</Panel>}
          {data && <CardList listings={data.listings} slotsFor={() => slots} />}
        </div>
      </div>
    </Step>
  )
}
