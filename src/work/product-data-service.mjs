import { diagram, figure, nums, decision, lesson, facts, section } from '../lib.mjs';

const before = diagram({
  w: 760, h: 230, title: 'Before: copies of product data',
  groups: [{ x: 10, y: 10, w: 740, h: 210, label: 'Before' }],
  nodes: [
    { id: 'pipe', x: 30, y: 90, w: 150, h: 56, label: 'Product pipeline', sub: 'source of truth', tone: 'mint' },
    { id: 'copy', x: 240, y: 90, w: 170, h: 56, label: 'Platform copy', sub: 'size level, patched', tone: 'peach' },
    { id: 'a', x: 480, y: 40, w: 250, h: 44, label: 'Domain A derives colours', tone: 'peach' },
    { id: 'b', x: 480, y: 96, w: 250, h: 44, label: 'Domain B derives sizes', tone: 'peach' },
    { id: 'c', x: 480, y: 152, w: 250, h: 44, label: 'Domain C: separate path', tone: 'peach' },
  ],
  edges: [
    { from: 'pipe', to: 'copy' },
    { from: 'copy', to: 'a', side: 'h', y2: 62 },
    { from: 'copy', to: 'b', side: 'h' },
    { from: 'pipe', to: 'c', side: 'h', y1: 140, y2: 174, dashed: true },
  ],
});

const after = diagram({
  w: 760, h: 330, title: 'After: one service, three levels',
  groups: [{ x: 230, y: 20, w: 280, h: 290, label: 'Product data service' }],
  nodes: [
    { id: 'pipe', x: 20, y: 140, w: 160, h: 56, label: 'Product pipeline', sub: 'processes once', tone: 'mint' },
    { id: 'ev', x: 260, y: 56, w: 220, h: 64, label: 'Three event streams', sub: 'style · colour · size', tone: 'sky' },
    { id: 'api', x: 260, y: 140, w: 220, h: 56, label: 'REST API + SDK', sub: 'typed contract', tone: 'sky' },
    { id: 'rep', x: 260, y: 220, w: 220, h: 56, label: 'Replay + full copy', sub: 'bootstrap or recover', tone: 'sky' },
    { id: 'c1', x: 570, y: 56, w: 170, h: 50, label: 'Colour-level users', sub: 'analytics' },
    { id: 'c2', x: 570, y: 140, w: 170, h: 50, label: 'Size-level users', sub: 'showroom' },
    { id: 'c3', x: 570, y: 222, w: 170, h: 50, label: 'Retailer API', sub: 'style level' },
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
  short: 'Replaced several drifting copies of product data, and a 7-hour stale full sync, with one service that publishes each product once, at the level each team needs.',
  lede: 'Product data was processed well, but there was no way to hand it to the rest of the company. Every team kept its own copy and derived product variants its own way, so the same product looked different depending on where a retailer looked. I designed the service that replaces those copies.',
  status: 'Phase 1 live',
  tone: 'sky',
  tags: ['Architecture', 'Event-driven', 'Architect & owner'],
  body: () => `
${facts([
  ['Role', 'Architect and owner · took it through the leadership council and the engineering-wide architecture forum'],
  ['Timeline', '2026 · phase 1 live, phases 2–3 planned'],
  ['Consumers', 'Search, ordering surfaces, analytics, showroom, the retailer-facing API'],
  ['Stack', 'Kinesis · ECS Fargate · Lambda · TypeScript SDK on npm · OpenAPI · event catalog · SLO dashboard'],
])}
${nums([
  ['~7h', 'end-to-end freshness (5h processing + 2h delivery)'],
  ['24h', 'freshness promised to customers'],
  ['3', 'consuming services live, 5 more planned'],
], 'sky')}
<ul class="toc">
  <li><a href="#context">Context</a></li><li><a href="#architecture">Architecture</a></li><li><a href="#decisions">Key decisions</a></li>
  <li><a href="#phases">Phases</a></li><li><a href="#open">Open questions</a></li><li><a href="#outcome">Outcome</a></li>
</ul>

${section('context', 'Context', `
<p>Product data has three natural levels: a <strong>style</strong> is the garment, a <strong>colour</strong> is that garment in one colour, and a <strong>size</strong> is one sellable item. Different teams work at different levels, and because nobody handed them those levels, each team derived them with its own logic.</p>
<p>The problems this caused:</p>
<ul>
  <li><strong>Inconsistency.</strong> Copies synced on their own schedules, so a retailer could see one thing on one surface and something else on another. Nobody could say how current the data was on a given surface.</li>
  <li><strong>Stale data.</strong> When the event queue backed up, one consumer fell back to a full sync that took about seven hours and served old data meanwhile. That put the company’s 24-hour freshness promise to customers at risk.</li>
  <li><strong>“Colour” and “size” meant different things</strong> to different teams, so two teams could disagree about the same product.</li>
  <li><strong>Every new capability needed a migration per consumer.</strong> Product video, for example, existed in the data but reached no customer-facing surface.</li>
  <li><strong>Deletions didn’t propagate</strong>: consumers kept serving a removed product until their next full sync.</li>
</ul>
`)}

${section('architecture', 'Architecture', `
${figure(before, 'Before: a downstream copy everyone treated as the truth, with each team re-deriving the levels it needed.')}
${figure(after, 'After: the owning domain publishes each level once. Teams subscribe to the level they work at, query the API, or replay history to rebuild their view.')}
`)}

${section('decisions', 'Key decisions', `
${decision('Centralise the definition of a product, not what teams do with it',
  'The service delivers the product. Presentation, merchandising rules, a team’s own metrics, and per-customer field mapping stay with the team that owns them. Otherwise the service becomes the place every team’s business logic goes to hide.',
  'Teams still own some transformation code. The boundary has to be defended in every review.')}
${decision('One stream per product level',
  'Style, colour and size each get their own stream, so a team that works at colour level never processes size updates, and never re-derives a level itself.',
  'Three streams to operate and keep consistent instead of one.')}
${decision('Contracts agreed before building, not reviewed after',
  'Publishing “colour” defines what a colour is for the whole company. If a team disagrees after integrating, the fix is re-opening a company-wide definition with code already written against it. So the contracts went through sign-off with the leads of the consuming teams first.',
  'Slower start. Agreement takes longer than review.')}
${decision('Backwards compatible from day one',
  'The existing distribution path keeps running, and the platform’s own copy stays in place and simply gets fresher. Teams move to the new streams on their own schedule.',
  'Two paths to run until the last consumer moves.')}
${decision('Freshness as a published SLO',
  'The target is ready about seven hours after processing starts: roughly five to process with media, up to two to build and deliver. It is published on a dashboard teams can see, so nobody has to ask how fresh their data is.',
  'We can measure what we publish, but not whether a consumer has stored it. The SLO covers delivery, not consumption.')}
`)}

${section('phases', 'Phases', `
<ul class="phases">
  <li><span class="when">Phase 1 · live</span><span><b>Streams on all three levels, REST API, contracts agreed.</b> First consumer in production.</span></li>
  <li><span class="when">Phase 2</span><span><b>Consumer tooling with replay, and an on-demand full or filtered copy.</b> The new retailer-facing API becomes a consumer, collapsing a multi-step chain into one.</span></li>
  <li><span class="when">Phase 3</span><span><b>Remaining teams onboard directly.</b> Retailer features on top: image-change notifications and on-demand image variants.</span></li>
</ul>
`)}

${section('open', 'Open questions I took to leadership', `
${lesson('What does it mean for a product to be deleted?',
  'Has it stopped existing, or is it no longer orderable but still referenceable from last season’s orders? Engineering can’t pick that answer, and whatever is decided becomes the deletion contract for the whole company.',
  'Decide deletion semantics and retention before publishing delete events, not after consumers have built on a guess.')}
`)}

${section('outcome', 'Outcome', `
<ul>
  <li>Freshness of about <strong>7 hours end to end, well inside the 24-hour promise</strong>.</li>
  <li><strong>Three consuming services live</strong>, with the remaining five planned. The first was an internal team generating marketplace-specific image variants from the API, load-tested at 2,000 products per request.</li>
  <li>The retailer-facing API rewrite reads from this service instead of keeping a third copy (see <a href="../content-api/">Content API</a>).</li>
</ul>
`)}
`,
};
