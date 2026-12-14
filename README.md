# Fragment-owned components: live demo

A small, self-contained demo of one idea: **a component package owns its data need, and the host owns the query.**

- The `hotel-card` package ships its GraphQL fragment (`HotelCard_listing`), a mapper from fragment data to display props, and a React component with slots.
- The host app writes its own query, spreads `...HotelCard_listing`, appends the fragment text, and asks for its own fields too.
- Five steps show what works, and what goes wrong (and how to catch it) when a component and a host share a query.

Everything is made up: the hotel schema, the data, the names. The "graph" is an in-memory graphql-js schema behind a custom Apollo link. No network calls at runtime.

## Run it

```bash
npm install
npm run dev     # http://127.0.0.1:5173
npm test        # 22 tests, about a second
npm run build   # typecheck + production build of the host app
```

Needs Node 20 or newer. Dependencies come from the public npm registry (see `.npmrc`). `@apollo/client` is pinned to 3.11.10, `graphql` to ^16.9.

Steps are deep-linkable: `#basic`, `#slots`, `#clash`, `#cache`, `#check`.

## What is where

```
packages/hotel-card/src
  fragment.ts       the fragment text, the package prefix, a deliberately broken variant (demo only)
  mapper.ts         fragment data -> display props (pure)
  HotelCard.tsx     the component and its slots
  hotel-card.css    plain CSS, themeable with --hotel-card-* custom properties
packages/demo-graph/src
  schema.ts         made-up hotel schema and sample data
  link.ts           the in-memory graph behind an ApolloLink
  combinedCheck.ts  alias rules, unique prefixes, combined-query validation
  cacheDemo.ts      the cache-overwrite experiment (used by step d and by the tests)
apps/host/src
  hostQuery.ts      the host's query text
  scenarios.ts      the pass/fail scenarios for step e
  steps/            one file per demo step
tests/              vitest: mapper and slots, composition, clash, cache overwrite, combined check
```

## Demo script (about 10 minutes)

Open the app and use the tabs left to right. Each step has a one-line "Notice" at the top.

**Intro (1 min).** "A component usually needs data. Today the host fetches it and passes it in, so the host has to know what the component needs. Here the component ships a fragment saying what it needs. The host still writes the query and stays in control."

**a. Basic (2 min).**
- Left: the host's query, and the fragment the package ships. Point at `...HotelCard_listing` in the host query.
- Say: "The host appends the fragment text to its query. The card never writes a query."
- Point at `hotelCard_amenities: amenities(filter: TOP)`. Say: "The package prefixes any field that takes arguments. Remember this, it matters in step c."
- Right: three cards. Under each card is a line from the host's own `amenities(filter: LIST)`, so one query served both.

**b. Slots (1.5 min).**
- Tick **Hide price**: the price disappears (`null` = suppress).
- Tick **Replace image**: the striped image is the host's own node.
- Untick both: defaults come back (`undefined` = default from the fragment).
- Say: "Customising the card never changes the query. The slot contract is the same for every slot."

**c. Clash (2 min).**
- Start with the alias on: the query works.
- Untick **Fragment aliases its field**. The query is rejected, and the whole page of data is gone, not just the card.
- Read the error aloud: "differing arguments". Point at the two highlighted lines: the host's `LIST` and the fragment's `TOP`.
- Say: "Two teams, same field, different arguments. Aliasing with a package prefix means nobody has to coordinate. This is a rule the package follows, so we want it checked automatically (step e)."
- Tick it back on to show it recovers.

**d. Cache overwrite (2 min).**
- Two queries ask `amenities(filter: LIST)`, one for `name`, one for `category`. Amenity items have no `id`.
- Read the panels: after query A, A is readable. After query B, **A is no longer readable, and Apollo printed no warning**.
- Say: "Aliases do not help here. The cache key ignores aliases, so this is about the cache, not the query."
- Tick **Apply the fix** (`keyFields: ['code']`). Both survive; the cache now holds merged amenity entries.
- Caveat to say out loud: a key only works if `code` is unique across the graph. That is a decision for whoever owns the type.

**e. Combined check (1.5 min).**
- Four scenarios, run by the same code a CI step could run. One passes; three fail for different reasons.
- Walk the failures: a forgotten alias (caught by the alias rule and by the combined query), two packages sharing a prefix (only the prefix check sees it), a fragment asking for a field the graph does not have.
- Say: "Cheap to run, and it turns the conventions into something a build enforces."

**Wrap (30 s).** Questions; point at "What this does not cover".

## What this does not cover

- **A real graph.** The schema, data and resolvers are made up and in memory. There is no federation, no real subgraph ownership, no real latency or errors.
- **Router limits.** Nothing here shows query size, depth or cost limits, persisted queries, or what happens when many components add fragments to one operation.
- **Storefront rules.** No real page, experiment, or product constraints, and no review of how a real storefront would load or version component packages.
- **SSR.** Everything renders client-side. Server rendering, streaming and hydration are not exercised.
- **Data masking and codegen.** The host passes the whole listing to the card, and types are written by hand. A real setup would likely mask fragment data and generate types.
- **Fragment versioning.** How a package evolves its fragment without breaking hosts is not shown.
- **Cache fixes beyond `keyFields`.** The sandbox found a custom `merge` also works and `merge: true` does not; only `keyFields` is shown here.

## Notes

- `npm audit` reports advisories in dev dependencies of `vitest`; they do not affect the demo app.
- The sandbox this was distilled from is the `fragment-concerns-sandbox` folder next to this one (the schema, combined check, link and cache tests were adapted from it).
