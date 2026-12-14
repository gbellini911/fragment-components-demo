/**
 * Prototype of the "build check" idea:
 *  1. every component's fragment must follow the alias rules (alias every field that has arguments,
 *     and start every alias with the component's own prefix);
 *  2. no two components may share a prefix;
 *  3. the host query plus every fragment, put together, must validate against the schema.
 *
 * It returns plain lists of problems so tests (or a CI script) can print them.
 * (Copied from the fragment-concerns sandbox.)
 */
import { parse, validate, visit, type GraphQLSchema } from 'graphql'

export type Component = {
  /** Package or component name, used only in messages. */
  name: string
  /** Prefix every alias this component adds must start with, e.g. `hotelCard_`. */
  prefix: string
  /** GraphQL text of the fragment(s) the component ships. */
  fragment: string
}

export function checkAliasRules(component: Component): string[] {
  const problems: string[] = []
  visit(parse(component.fragment), {
    Field(node) {
      const fieldName = node.name.value
      const alias = node.alias?.value
      if ((node.arguments?.length ?? 0) > 0 && !alias) {
        problems.push(`${component.name}: "${fieldName}" has arguments but no alias`)
      }
      if (alias && !alias.startsWith(component.prefix)) {
        problems.push(`${component.name}: alias "${alias}" does not start with "${component.prefix}"`)
      }
    },
  })
  return problems
}

export function checkPrefixesUnique(components: Component[]): string[] {
  const seen = new Map<string, string>()
  const problems: string[] = []
  for (const c of components) {
    const owner = seen.get(c.prefix)
    if (owner) problems.push(`${c.name} and ${owner} share the prefix "${c.prefix}"`)
    else seen.set(c.prefix, c.name)
  }
  return problems
}

export function validateCombined(schema: GraphQLSchema, hostQuery: string, components: Component[]): string[] {
  const document = parse([hostQuery, ...components.map((c) => c.fragment)].join('\n'))
  return validate(schema, document).map((error) => error.message)
}

export type CheckReport = { aliasRules: string[]; prefixes: string[]; combined: string[] }

export function runAllChecks(schema: GraphQLSchema, hostQuery: string, components: Component[]): CheckReport {
  return {
    aliasRules: components.flatMap(checkAliasRules),
    prefixes: checkPrefixesUnique(components),
    combined: validateCombined(schema, hostQuery, components),
  }
}

export const isClean = (report: CheckReport) =>
  report.aliasRules.length === 0 && report.prefixes.length === 0 && report.combined.length === 0
