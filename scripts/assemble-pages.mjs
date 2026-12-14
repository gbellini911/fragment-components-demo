// Puts the two built hosts in one folder for GitHub Pages:
//   dist-pages/index.html   links to both
//   dist-pages/apollo/      apps/host/dist
//   dist-pages/tanstack/    apps/host-tanstack/dist
// Both hosts are built with relative asset paths (base './'), and the TanStack host uses hash routing,
// so they work from https://<user>.github.io/fragment-components-demo/ with no server rewrites.
// Run through `npm run build:pages`, which builds first.
import { cp, mkdir, rm, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'dist-pages')
const targets = [
  { from: join(root, 'apps/host/dist'), to: join(out, 'apollo') },
  { from: join(root, 'apps/host-tanstack/dist'), to: join(out, 'tanstack') },
]

for (const { from } of targets) {
  if (!existsSync(join(from, 'index.html'))) {
    console.error(`Missing build output: ${from}. Run "npm run build:pages" (it builds first).`)
    process.exit(1)
  }
}

await rm(out, { recursive: true, force: true })
await mkdir(out, { recursive: true })
for (const { from, to } of targets) await cp(from, to, { recursive: true })

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Fragment-owned components: live demo</title>
    <style>
      :root { color-scheme: light dark; }
      body { font: 20px/1.45 system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; max-width: 52rem; margin: 0 auto; padding: 32px; background: Canvas; color: CanvasText; }
      h1 { font-size: 2rem; margin: 0 0 8px; }
      ul { list-style: none; padding: 0; margin: 24px 0; display: grid; gap: 16px; }
      li { border: 2px solid GrayText; border-radius: 12px; padding: 16px 20px; }
      a { font-weight: 700; font-size: 1.3rem; }
      p { margin: 4px 0 0; }
    </style>
  </head>
  <body>
    <h1>Fragment-owned components: live demo</h1>
    <p>A component package ships its GraphQL fragment; the host writes the query. Made-up data, in-memory graph, no network.</p>
    <ul>
      <li><a href="./apollo/">Apollo host</a><p>Five steps with Apollo Client: composition, overrides, alias clash, cache overwrite, combined check.</p></li>
      <li><a href="./tanstack/">TanStack host</a><p>The same fragment with TanStack Router and Query: composition, overrides, alias clash, and the cache contrast.</p></li>
    </ul>
  </body>
</html>
`
await writeFile(join(out, 'index.html'), html)
await writeFile(join(out, '.nojekyll'), '')
console.log('dist-pages ready: index.html, apollo/, tanstack/')
