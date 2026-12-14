# Fragment-owned components: live demo

A small, self-contained demo of one idea: **a component package owns its data need, and the host owns the query.**

- The `hotel-card` package ships its GraphQL fragment (`HotelCard_listing`), a mapper from fragment data to display props, and a React component with overrides.
- The host app writes its own query, spreads `...HotelCard_listing`, appends the fragment text, and asks for its own fields too.
- Five steps show what works, and what goes wrong (and how to catch it) when a component and a host share a query.
- Two hosts run the same package fragment: one with **Apollo Client**, one with **TanStack Router + TanStack Query** (see "The TanStack host").

Everything is made up: the hotel schema, the data, the names. The "graph" is an in-memory graphql-js schema behind a custom Apollo link. No network calls at runtime.

## Run it

```bash
npm install
npm run dev            # Apollo host:   http://127.0.0.1:5173
npm run dev:tanstack   # TanStack host: http://127.0.0.1:5174
npm test               # 29 tests, about a second
npm run build          # typecheck + production build of both hosts
npm run build:pages    # build + assemble dist-pages/ for GitHub Pages
```

Needs Node 20 or newer. Dependencies come from the public npm registry (see `.npmrc`). Pinned: `@apollo/client` 3.11.10, `@tanstack/react-query` 5.108.2, `@tanstack/react-router` 1.170.46; `graphql` is ^16.9.

Steps are deep-linkable. Apollo host: `#basic`, `#overrides`, `#clash`, `#cache`, `#check`. TanStack host: `#/basic`, `#/overrides`, `#/clash`, `#/cache`.

## Live demo

https://gbellini911.github.io/fragment-components-demo/ (available once Pages is enabled).

The Pages build has an index page linking to both hosts (`/apollo/` and `/tanstack/`). To publish: in the repo settings, set Pages > Source to "GitHub Actions". The workflow `.github/workflows/pages.yml` runs on every push to `main` (and on manual dispatch): `npm ci`, `npm test`, `npm run build:pages`, then deploys `dist-pages/`. Both hosts are built with relative asset paths and the TanStack host uses hash routing, so neither needs server rewrites. To try it locally: `npm run build:pages`, then serve `dist-pages/` with any static server (for example `python3 -m http.server 4180 -d dist-pages`).

## What is where

```
packages/hotel-card/src
  fragment.ts       the fragment text, the package prefix, a deliberately broken variant (demo only)
  mapper.ts         fragment data -> display props (pure)
  HotelCard.tsx     the component and its overrides
  hotel-card.css    plain CSS, themeable with --hotel-card-* custom properties
packages/demo-graph/src
  schema.ts         made-up hotel schema and sample data
  link.ts           the in-memory graph behind an ApolloLink
  combinedCheck.ts  alias rules, unique prefixes, combined-query validation
  cacheDemo.ts      the cache-overwrite experiment (used by step d and by the tests)
apps/host-tanstack/src   the TanStack host (see "The TanStack host")
  executeQuery.ts   parse + validate + graphql-js execute, and the query options
  useGraphQuery.ts  a TanStack Query hook around it
  cacheQueries.ts   the two queries of the cache page
  router.tsx        TanStack Router routes (hash history)
  pages/            one file per page; reuses the Apollo host's styles, ui.tsx and hostQuery.ts
apps/host/src
  hostQuery.ts      the host's query text
  scenarios.ts      the pass/fail scenarios for step e
  steps/            one file per demo step
tests/              vitest: mapper and overrides, composition, clash, cache overwrite, combined check, TanStack host
scripts/assemble-pages.mjs   builds the dist-pages/ folder for GitHub Pages
```

## The TanStack host

`apps/host-tanstack` runs the **same** `hotel-card` fragment without Apollo. The host writes its own query text, spreads `...HotelCard_listing`, appends the fragment text, and runs it with plain graphql-js (`parse`, `validate`, `execute`) against the same in-memory schema, from a `queryFn` inside a TanStack Query hook. Routing is TanStack Router with hash history (`#/basic`), so it works on any static host. It only imports the schema from `@fragment-demo/graph/schema`, so no Apollo code is in its bundle.

Four pages, each with a one-line "Notice":

1. **Basic.** Cards from `useQuery`, with the query text shown. The fragment is plain text, so it works with any data library.
2. **Overrides.** The same hide/replace toggles as the Apollo host.
3. **Clash.** The same alias on/off toggle. Without the alias the whole query is rejected by GraphQL validation. This is a GraphQL rule, not an Apollo one, so TanStack hosts hit it too.
4. **Cache.** Two `useQuery` calls ask `amenities(filter: LIST)` with different sub-fields (the same two queries as Apollo's step d). TanStack Query caches each whole response under its own query key, with no normalization, so both stay intact. The page shows that, and also what it costs: hotel 1 is stored in both entries as two separate objects. The overwrite problem is specific to normalized caches like Apollo's; TanStack Query avoids it but gives up shared, merged objects, so the same hotel fetched by two queries is stored twice.

**Not covered: TanStack Start / server rendering.** This host is a client-only Vite app. TanStack Start, server rendering, streaming, hydration and route loaders that prefetch into the query cache are not exercised here.

## Demo script (about 10 minutes, plus 3 for the TanStack segment)

Open the app and use the tabs left to right. Each step has a one-line "Notice" at the top.

**Intro (1 min).** "A component usually needs data. Today the host fetches it and passes it in, so the host has to know what the component needs. Here the component ships a fragment saying what it needs. The host still writes the query and stays in control."

**a. Basic (2 min).**
- Left: the host's query, and the fragment the package ships. Point at `...HotelCard_listing` in the host query.
- Say: "The host appends the fragment text to its query. The card never writes a query."
- Point at `hotelCard_amenities: amenities(filter: TOP)`. Say: "The package prefixes any field that takes arguments. Remember this, it matters in step c."
- Right: three cards. Under each card is a line from the host's own `amenities(filter: LIST)`, so one query served both.

**b. Overrides (1.5 min).**
- Tick **Hide price**: the price disappears (`null` = suppress).
- Tick **Replace image**: the striped image is the host's own node.
- Untick both: defaults come back (`undefined` = default from the fragment).
- Say: "Customising the card never changes the query. The contract is the same for every section of the card."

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

**TanStack segment (about 3 min).** Open the TanStack host (`npm run dev:tanstack`, or the `/tanstack/` page of the live demo). Say: "Same package, different data library. Does the fragment idea depend on Apollo?"
- **1. Basic (45 s).** Point at the query text and the three-line `useQuery` snippet. Say: "The fragment is plain text. The host appends it and runs it with graphql-js. Nothing in the package knows which library is used."
- **2. Overrides (30 s).** Tick **Hide price** and **Replace image**, then untick. Say: "The override contract is the same; it never depended on the data library."
- **3. Clash (45 s).** Untick **Fragment aliases its field**. Read the error. Say: "The query is rejected before it runs, so no Apollo is needed to hit this. It is a GraphQL rule, so the alias convention matters for every host." Tick it back on.
- **4. Cache (1 min).** Point at the two queries, then at the panels: both are still readable, each has its own fields. Say: "The overwrite from step d does not happen here. That problem is specific to normalized caches like Apollo's. TanStack Query keeps each response whole under its query key." Then point at the second panel: "The price is that nothing is shared or merged. Hotel 1 is stored twice, as two separate objects."
- Close with: "Different trade-off, not a better one. The fragment and the alias rule work the same either way."

**Wrap (30 s).** Questions; point at "What this does not cover".

## What this does not cover

- **A real graph.** The schema, data and resolvers are made up and in memory. There is no federation, no real subgraph ownership, no real latency or errors.
- **Router limits.** Nothing here shows query size, depth or cost limits, persisted queries, or what happens when many components add fragments to one operation.
- **Storefront rules.** No real page, experiment, or product constraints, and no review of how a real storefront would load or version component packages.
- **SSR and TanStack Start.** Everything renders client-side, in both hosts. Server rendering, streaming, hydration and TanStack Start are not exercised.
- **Data masking and codegen.** The host passes the whole listing to the card, and types are written by hand. A real setup would likely mask fragment data and generate types.
- **Fragment versioning.** How a package evolves its fragment without breaking hosts is not shown.
- **Cache fixes beyond `keyFields`.** The sandbox found a custom `merge` also works and `merge: true` does not; only `keyFields` is shown here.

## Notes

- `npm audit` reports advisories in dev dependencies of `vitest`; they do not affect the demo app.
- The sandbox this was distilled from is the `fragment-concerns-sandbox` folder next to this one (the schema, combined check, link and cache tests were adapted from it).
