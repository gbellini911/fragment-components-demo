import { isClean, runAllChecks, schema, type CheckReport } from '@fragment-demo/graph'
import { SCENARIOS, type Scenario } from '../scenarios'
import { Badge, Code, Step } from '../ui'

const GROUPS: Array<{ key: keyof CheckReport; label: string }> = [
  { key: 'aliasRules', label: 'Alias rules (per component)' },
  { key: 'prefixes', label: 'Prefixes are unique' },
  { key: 'combined', label: 'Host query + all fragments validate against the schema' },
]

function ScenarioCard({ scenario }: { scenario: Scenario }) {
  const report = runAllChecks(schema, scenario.hostQuery, scenario.components)
  const clean = isClean(report)

  return (
    <article className={`scenario ${clean ? 'scenario--pass' : 'scenario--fail'}`}>
      <header>
        <h3>{scenario.title}</h3>
        <Badge tone={clean ? 'good' : 'bad'}>{clean ? 'PASS' : 'FAIL'}</Badge>
      </header>
      <p>{scenario.note}</p>
      <ul className="checks">
        {GROUPS.map(({ key, label }) => (
          <li key={key}>
            <span className={report[key].length === 0 ? 'check check--ok' : 'check check--bad'}>
              {report[key].length === 0 ? 'ok' : 'fail'}
            </span>{' '}
            {label}
            {report[key].map((problem) => (
              <p className="problem" key={problem}>
                {problem}
              </p>
            ))}
          </li>
        ))}
      </ul>
      <details>
        <summary>Show the query and fragments that were checked</summary>
        <Code title="Host query" text={scenario.hostQuery} />
        {scenario.components.map((component) => (
          <Code key={component.name} title={`${component.name} (prefix ${component.prefix})`} text={component.fragment} />
        ))}
      </details>
    </article>
  )
}

export function CombinedCheck() {
  return (
    <Step
      title="e. Combined check: catch it before it ships"
      notice="One build-time script can check three things: alias rules per component, unique prefixes, and the host query plus every fragment validated together against the schema."
    >
      <div className="scenarios">
        {SCENARIOS.map((scenario) => (
          <ScenarioCard key={scenario.id} scenario={scenario} />
        ))}
      </div>
    </Step>
  )
}
