import { diagram, figure, nums, decision, lesson, facts, section } from '../lib.mjs';

const before = diagram({
  w: 760, h: 230, title: 'Before: copies of product data',
  groups: [{ x: 10, y: 10, w: 740, h: 210, label: 'Before' }],
  nodes: [
    { id: 'pipe', x: 30, y: 90, w: 150, h: 56, label: 'Product pipeline', sub: 'where data is produced', tone: 'mint' },
    { id: 'copy', x: 240, y: 90, w: 170, h: 56, label: 'Downstream copy', sub: 'treated as the truth', tone: 'peach' },
    { id: 'a', x: 480, y: 40, w: 250, h: 44, label: 'Team A re-derives', tone: 'peach' },
    { id: 'b', x: 480, y: 96, w: 250, h: 44, label: 'Team B re-derives', tone: 'peach' },
    { id: 'c', x: 480, y: 152, w: 250, h: 44, label: 'Team C: separate path', tone: 'peach' },
  ],
  edges: [
    { from: 'pipe', to: 'copy' },
    { from: 'copy', to: 'a', side: 'h', y2: 62 },
    { from: 'copy', to: 'b', side: 'h' },
    { from: 'pipe', to: 'c', side: 'h', y1: 140, y2: 174, dashed: true },
  ],
});

const after = diagram({
  w: 760, h: 330, title: 'After: one service, published once',
  groups: [{ x: 230, y: 20, w: 280, h: 290, label: 'Product data service' }],
  nodes: [
    { id: 'pipe', x: 20, y: 140, w: 160, h: 56, label: 'Product pipeline', sub: 'processes once', tone: 'mint' },
    { id: 'ev', x: 260, y: 56, w: 220, h: 64, label: 'Event streams', sub: 'one per product level', tone: 'sky' },
    { id: 'api', x: 260, y: 140, w: 220, h: 56, label: 'API + SDK', sub: 'typed contract', tone: 'sky' },
    { id: 'rep', x: 260, y: 220, w: 220, h: 56, label: 'Replay', sub: 'bootstrap or recover', tone: 'sky' },
    { id: 'c1', x: 570, y: 56, w: 170, h: 50, label: 'Team A' },
    { id: 'c2', x: 570, y: 140, w: 170, h: 50, label: 'Team B' },
    { id: 'c3', x: 570, y: 222, w: 170, h: 50, label: 'Customer API' },
  ],
  edges: [
    { from: 'pipe', to: 'api', side: 'h', label: 'publishes' },
    { from: 'ev', to: 'c1', side: 'h', y1: 82, y2: 81 },
    { from: 'api', to: 'c2', side: 'h', y2: 165 },
    { from: 'rep', to: 'c3', side: 'h', y2: 247 },
  ],
});

export default {
  slug: 'product-data-service',
  year: '2026',
  title: 'One source of truth for product data',
  short: 'Replaced several drifting copies of product data with one service that publishes each product once, at the level each team needs.',
  lede: 'Product data was processed well, but there was no clean way to hand it to the rest of the company. Each team kept its own copy and derived product variants its own way, so the same product could look different from one surface to the next. I designed the service that replaces those copies.',
  status: 'Phase 1 live',
  tone: 'sky',
  tags: ['Architecture', 'Event-driven', 'Architect & owner'],
  body: () => `
${facts([
  ['Role', 'Architect and owner · took it through architecture review and leadership sign-off'],
  ['Timeline', '2026 · first phase live'],
  ['Pattern', 'Single source of truth · event streams + API · contract-first'],
  ['Stack', 'TypeScript · AWS (Kinesis, ECS, Lambda) · OpenAPI · SDK on npm · SLO dashboard'],
])}
${nums([
  ['~7h', 'end-to-end freshness'],
  ['24h', 'freshness promised to customers'],
  ['Once', 'each product is derived and published'],
], 'sky')}
<ul class="toc">
  <li><a href="#context">Context</a></li><li><a href="#architecture">Architecture</a></li><li><a href="#decisions">Key decisions</a></li>
  <li><a href="#open">Open questions</a></li><li><a href="#outcome">Outcome</a></li>
</ul>

${section('context', 'Context', `
<p>A fashion product has natural levels: the garment, the garment in one colour, and one sellable size. Different teams work at different levels, and because nobody handed them those levels, each team derived them with its own logic.</p>
<ul>
  <li><strong>Inconsistency.</strong> Copies synced on their own schedules, and nobody could say how current the data was on a given surface.</li>
  <li><strong>Staleness.</strong> When syncing fell behind, the fallback was a slow full refresh that served old data in the meantime.</li>
  <li><strong>Shared terms meant different things</strong> to different teams.</li>
  <li><strong>Every new capability needed one migration per consumer</strong> before a customer could see it.</li>
  <li><strong>Deletions didn’t propagate reliably.</strong></li>
</ul>
`)}

${section('architecture', 'Architecture', `
${figure(before, 'Before: a downstream copy everyone treated as the truth, with each team re-deriving what it needed.')}
${figure(after, 'After: the owning team publishes each level once. Teams subscribe to the level they need, query the API, or replay history to rebuild their view.')}
`)}

${section('decisions', 'Key decisions', `
${decision('Centralise the definition of a product, not what teams do with it',
  'The service delivers the product. Presentation rules, a team’s own metrics and per-customer mapping stay with the team that owns them. Otherwise the service becomes the place every team’s business logic goes to hide.',
  'Teams still own some transformation code, and the boundary has to be defended in every review.')}
${decision('One stream per product level',
  'Each level gets its own stream, so a team never processes updates it doesn’t need, and never re-derives a level itself.',
  'More streams to operate and keep consistent.')}
${decision('Contracts agreed before building, not reviewed after',
  'Publishing a field defines what it means for the whole company. If a team disagrees after integrating, the fix is re-opening a company-wide definition with code already written against it. So the contracts were signed off with the leads of the consuming teams first.',
  'A slower start: agreement takes longer than review.')}
${decision('Backwards compatible from day one',
  'The existing distribution path keeps running, and teams move to the new interfaces on their own schedule.',
  'Two paths to run until the last consumer moves.')}
${decision('Freshness as a published SLO',
  'Freshness is measured end to end and shown on a dashboard teams can see, so nobody has to ask how fresh their data is.',
  'We can measure what we publish, not whether a consumer has stored it.')}
`)}

${section('open', 'An open question I took to leadership', `
${lesson('What does it mean for a product to be deleted?',
  'Has it stopped existing, or is it simply no longer orderable but still referenced from past orders? Engineering can’t pick that answer, and whatever is decided becomes the deletion contract for every team.',
  'Decide deletion semantics and retention before publishing delete events, not after consumers have built on a guess.')}
`)}

${section('outcome', 'Outcome', `
<ul>
  <li>Freshness of about <strong>7 hours end to end, well inside the 24-hour promise</strong>.</li>
  <li>First consuming services live, with more teams onboarding.</li>
  <li>The customer-facing API rewrite reads from this service instead of keeping its own copy (see <a href="../content-api/">Content API</a>).</li>
</ul>
`)}
`,
};
