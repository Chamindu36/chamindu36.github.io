import { diagram, figure, nums, decision, facts, section } from '../lib.mjs';

const arch = diagram({
  w: 760, h: 330, title: 'Product data service',
  groups: [{ x: 230, y: 20, w: 280, h: 290, label: 'Product data service' }],
  nodes: [
    { id: 'pipe', x: 20, y: 140, w: 160, h: 56, label: 'Product pipeline', sub: 'ingests brand feeds', tone: 'mint' },
    { id: 'ev', x: 260, y: 56, w: 220, h: 64, label: 'Event streams', sub: 'style · colour · size', tone: 'sky' },
    { id: 'api', x: 260, y: 140, w: 220, h: 56, label: 'Query API + SDK', sub: 'one contract, typed', tone: 'sky' },
    { id: 'rep', x: 260, y: 220, w: 220, h: 56, label: 'Replay', sub: 'backfill per consumer', tone: 'sky' },
    { id: 'c1', x: 570, y: 56, w: 170, h: 50, label: 'Retailer API' },
    { id: 'c2', x: 570, y: 140, w: 170, h: 50, label: 'Marketplace feeds' },
    { id: 'c3', x: 570, y: 222, w: 170, h: 50, label: 'Other domains' },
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
  short: 'Replaced per-team copies of product data, and a 7-hour stale full sync, with one event-driven service that every domain reads from.',
  lede: 'Every domain kept its own copy of product data and worked out product variants its own way, so the same product looked different on different surfaces. I designed the service that replaced those copies.',
  status: 'Phase 1 live',
  tone: 'sky',
  tags: ['Architecture', 'Event-driven', 'Architect & owner'],
  body: () => `
${facts([
  ['Role', 'Architect and owner'],
  ['Timeline', '2026 · phase 1 live'],
  ['Audience', 'Presented to the leadership council and the engineering-wide architecture forum'],
  ['Stack', 'Kinesis · ECS Fargate · TypeScript · OpenAPI · event catalog · SLOs'],
])}
${nums([
  ['~7h', 'end-to-end freshness'],
  ['24h', 'freshness promised to customers'],
  ['2K', 'products per request, load-tested'],
], 'sky')}
<ul class="toc">
  <li><a href="#context">Context</a></li><li><a href="#architecture">Architecture</a></li><li><a href="#decisions">Key decisions</a></li><li><a href="#outcome">Outcome</a></li>
</ul>

${section('context', 'Context', `
<p>Product data has three natural levels: a <strong>style</strong>, its <strong>colours</strong>, and their <strong>sizes</strong>. Each team that needed product data copied it and derived those levels with its own logic. The copies drifted, so a product could show different variants depending on where you looked.</p>
<p>The fallback for keeping copies in step was a legacy full sync that took about seven hours and served stale data in the meantime. That put the company’s 24-hour freshness promise to customers, a company-level goal for 2026, at risk.</p>
`)}

${section('architecture', 'Architecture', `
${figure(arch, 'The pipeline publishes once. Consumers subscribe to events, query the API through an SDK, or replay history to backfill.')}
<p>The service publishes product data <strong>once, at each of the three levels</strong>, and gives consumers three ways to read it: subscribe to the event streams, query the API, or replay past events to build their own view.</p>
`)}

${section('decisions', 'Key decisions', `
${decision('One stream per product level',
  'Style, colour and size each get their own stream, so a consumer that only needs styles doesn’t process millions of size updates, and nobody has to re-derive the levels.',
  'Three streams to operate and keep consistent instead of one.')}
${decision('Contracts first: OpenAPI, an event catalog and an SDK on npm',
  'Adoption across domains is the hard part, not the code. A published contract and a typed SDK make the right integration the easy one.',
  'Contracts have to be versioned and kept backwards-compatible from day one.')}
${decision('Replay instead of full syncs',
  'A new consumer backfills by replaying events, with authorization checked per consumer, rather than waiting for a seven-hour full sync.',
  'Event history has to be retained and replay protected, so one consumer cannot read another’s scope.')}
${decision('Freshness as a published SLO',
  'Freshness is measured end to end and published, so “is the data fresh?” has a number behind it, not an opinion.',
  'Publishing an SLO means owning it when it is missed.')}
`)}

${section('outcome', 'Outcome', `
<ul>
  <li>End-to-end freshness of about <strong>7 hours, well inside the 24-hour promise</strong>.</li>
  <li>First production consumer live: an internal team’s marketplace image integration, load-tested at 2,000 products per request.</li>
  <li>The retailer-facing API rewrite reads from this service instead of keeping another copy (see <a href="../content-api/">Content API</a>).</li>
</ul>
`)}
`,
};
