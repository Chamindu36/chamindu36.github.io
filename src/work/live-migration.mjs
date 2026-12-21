import { diagram, figure, nums, decision, lesson, facts, section } from '../lib.mjs';

const ARTICLE = 'https://cudakara.medium.com/two-days-to-five-hours-rebuilding-a-product-data-etl-without-breaking-production-3d77f49efa4c';

const parallelRun = diagram({
  w: 760, h: 300, title: 'Parallel run with a per-brand switch',
  nodes: [
    { id: 'feeds', x: 20, y: 125, w: 120, h: 50, label: 'Brand feeds', sub: 'files and images' },
    { id: 'legacy', x: 190, y: 40, w: 170, h: 56, label: 'Legacy pipeline', sub: 'event-driven', tone: 'peach' },
    { id: 'parity', x: 190, y: 125, w: 170, h: 50, label: 'Data parity check', sub: 'must pass', tone: 'lav' },
    { id: 'new', x: 190, y: 204, w: 170, h: 56, label: 'New pipeline', sub: 'orchestrated', tone: 'mint' },
    { id: 'switch', x: 420, y: 40, w: 140, h: 220, label: 'Switch', sub: 'per brand,\nlater per style', tone: 'butter' },
    { id: 'platform', x: 610, y: 125, w: 130, h: 50, label: 'Platform', sub: 'and retailers' },
  ],
  edges: [
    { from: 'feeds', to: 'legacy', side: 'h' },
    { from: 'feeds', to: 'new', side: 'h' },
    { from: 'legacy', to: 'parity', dashed: true, side: 'v' },
    { from: 'new', to: 'parity', dashed: true, side: 'v' },
    { from: 'legacy', to: 'switch', side: 'h', y2: 68 },
    { from: 'new', to: 'switch', side: 'h', y2: 232 },
    { from: 'parity', to: 'switch', side: 'h', label: 'gates' },
    { from: 'switch', to: 'platform', side: 'h' },
  ],
});

const orchestration = diagram({
  w: 760, h: 330, title: 'Orchestrated pipeline',
  groups: [{ x: 10, y: 110, w: 740, h: 120, label: 'Single-purpose jobs' }],
  nodes: [
    { id: 'orc', x: 230, y: 20, w: 300, h: 56, label: 'Orchestrator', sub: 'knows every run, step and retry', tone: 'lav' },
    { id: 'ex', x: 28, y: 150, w: 100, h: 50, label: 'Extract', tone: 'mint' },
    { id: 'pa', x: 148, y: 150, w: 100, h: 50, label: 'Parse', tone: 'mint' },
    { id: 'tr', x: 268, y: 150, w: 100, h: 50, label: 'Transform', tone: 'mint' },
    { id: 'me', x: 388, y: 150, w: 100, h: 50, label: 'Merge', tone: 'mint' },
    { id: 'ma', x: 508, y: 150, w: 100, h: 50, label: 'Map', tone: 'mint' },
    { id: 'pu', x: 628, y: 150, w: 104, h: 50, label: 'Publish', tone: 'mint' },
    { id: 'db', x: 150, y: 262, w: 200, h: 50, label: 'Product store', sub: 'source of truth' },
    { id: 'fs', x: 410, y: 262, w: 200, h: 50, label: 'File store', sub: 'raw and intermediate files' },
  ],
  edges: [
    { from: 'orc', to: 'tr', side: 'v', label: 'schedules, retries', dashed: true, x1: 380, x2: 318, dx: 62, dy: -2 },
    { from: 'ex', to: 'pa' }, { from: 'pa', to: 'tr' }, { from: 'tr', to: 'me' }, { from: 'me', to: 'ma' }, { from: 'ma', to: 'pu' },
    { from: 'tr', to: 'db', side: 'v', dashed: true, x1: 300, x2: 290 },
    { from: 'me', to: 'fs', side: 'v', dashed: true, x1: 430, x2: 470 },
  ],
});

export default {
  slug: 'live-migration',
  year: '2024–26',
  title: 'Retiring a legacy pipeline without stopping it',
  short: 'Moved 600+ brands and ~50M records onto a new orchestrated pipeline while retailers kept receiving data. No big-bang cutover.',
  lede: 'The company’s product data ran through a legacy event-driven pipeline that was hard to debug and could not carry new data models. Over two years we built its replacement and moved every brand across, one at a time, on a live system.',
  status: 'Completed Oct 2026',
  tone: 'mint',
  tags: ['Migration', 'Data platform', 'Technical lead'],
  body: () => `
${facts([
  ['Role', 'Technical lead from Oct 2024 (on the team since the proof of concept)'],
  ['Timeline', 'Jun 2024 – Nov 2026'],
  ['Scope', 'Product data for every brand on the platform'],
  ['Stack', 'Dagster · Node.js / TypeScript · AWS ECS · MongoDB · S3 · Terraform'],
])}
${nums([
  ['600+', 'brands migrated'],
  ['~50M', 'records moved on a live system'],
  ['0', 'customer-facing rollbacks'],
  ['2 days → ≤5h', 'largest runs, media included'],
  ['7 wks', 'long tail, against a 3.5-month estimate'],
  ['50%', 'of all products moved by hand, largest first'],
])}
<ul class="toc">
  <li><a href="#context">Context</a></li><li><a href="#architecture">Architecture</a></li><li><a href="#decisions">Key decisions</a></li>
  <li><a href="#scale">Making it scale</a></li><li><a href="#timeline">Timeline</a></li><li><a href="#lessons">What went wrong</a></li><li><a href="#role">My role</a></li><li><a href="#writeup">Write-up</a></li>
</ul>

${section('context', 'Context', `
<p>The legacy pipeline was <strong>choreographed</strong>: each service reacted to events and triggered the next one, and nothing coordinated the whole flow. That worked when volumes were small. As they grew, it stopped working:</p>
<ul>
  <li><strong>No central state.</strong> Data drifted between services, and failed jobs had to be traced and retried by hand.</li>
  <li><strong>No end-to-end view.</strong> “Has this brand’s data been processed today?” needed someone to read logs.</li>
  <li><strong>Database contention</strong> under concurrent writes, and no automated retry or rollback.</li>
  <li><strong>Few tests</strong>, so a change in one service broke another in production.</li>
</ul>
<p>Retailers depended on this data every day, so switching it off and rewriting it was not an option. The question was how to replace it while it kept running.</p>
`)}

${section('architecture', 'Architecture', `
<p>The new pipeline swaps choreography for <strong>orchestration</strong>. One orchestrator knows every run and every step. The work happens in small, single-purpose jobs, each doing one thing and writing its result to a store the next job reads.</p>
${figure(orchestration, 'One orchestrator, single-purpose jobs, one source of truth. A failed step is retried on its own.')}
<p>Moving brands across safely came from a second piece: both pipelines processed the same brand at the same time, their outputs were compared, and a switch decided which one the platform listened to.</p>
${figure(parallelRun, 'The parallel run. The platform only listens to the new pipeline once the parity check passes, and the switch can be flipped straight back.')}
`)}

${section('decisions', 'Key decisions', `
${decision('Orchestrate, don’t choreograph',
  'We compared event chains, a managed state machine, Airflow and Dagster. Dagster’s code-first, asset-oriented model gave us what the old system lacked: a visible plan for every run, explicit failure points, and retries that touch only the failed step.',
  'The orchestrator becomes a system the team must learn and operate. Worth it: diagnosing a run went from reading logs to reading a graph.')}
${decision('Parallel run plus a switch per brand, designed in before anyone moved',
  'The switch, the parallel run and the parity check existed before the first brand went live. When our first go-live hit a compatibility problem, we flipped the switch back. It cost a few weeks, not a customer.',
  'Running two pipelines costs money and attention for as long as the migration lasts.')}
${decision('Largest customers first, by hand',
  'The biggest customers carried the most risk and the most data, so we moved them first, manually, with a written playbook: assess the feed, seed rules, backfill history, move already-processed images instead of reprocessing them, check parity, switch. That put half of all products on the new pipeline by April 2026.',
  'Progress looked slow by brand count while the large customers were done one by one.')}
${decision('Deterministic tool first, AI agents second',
  'The manual playbook became a deterministic migration tool. Only then did AI agents run that tool for the long tail of smaller brands, handling the per-brand judgment calls. Every agent change went through a parity gate and a human code review, and agent output was routed to a separate database by a resolver that fails closed. Per-brand effort went from one to three engineer-days to a few tens of euros of agent compute plus a review.',
  'More scaffolding to build, and to remove later. We removed it cleanly within two weeks of the last brand going live.')}
`)}

${section('scale', 'Making it scale', `
<p>Small brands worked early. Large ones broke the platform: a 4 GB feed fanned out without limits, write batches went over the database’s size limit, and one product style could expand from about 2,000 to millions of records during the merge. Each fix shipped on its own and targeted one failure mode:</p>
<div class="tbl-wrap"><table>
  <thead><tr><th>Technique</th><th>What it fixed</th></tr></thead>
  <tbody>
    <tr><td>Concurrency limits</td><td>Unbounded fan-out exhausting IP addresses and database connections</td></tr>
    <tr><td>Task sizes per customer</td><td>XS to L compute picked per customer, so small brands don’t pay for big machines and big ones aren’t slow</td></tr>
    <tr><td>Dynamic batch size</td><td>Writes split to stay under the database’s 16 MB limit</td></tr>
    <tr><td>Smart chunking</td><td>Chunks capped by size and record count, so jobs fit in memory</td></tr>
    <tr><td>Style-level merge</td><td>Conflicting values from multiple feeds resolved once per product style</td></tr>
    <tr><td>Index sync on deploy</td><td>Indexes built once, not by every parallel job at the same time</td></tr>
    <tr><td>Change detection</td><td>Unchanged records skipped. In one 100K-record feed, only 40K needed processing</td></tr>
  </tbody>
</table></div>
<div class="callout t-mint"><p>The principle: <strong>every chunk as big as possible, but not bigger</strong>. No per-customer configuration. The largest feed (4 GB, ~400K products) soon ran end to end without media in under two hours, and the largest runs went from about two days to five hours or less, images and videos included.</p></div>
`)}

${section('timeline', 'Timeline', `
<ul class="phases">
  <li><span class="when">Jun–Sep 2024</span><span><b>Proof of concept.</b> Showed orchestration fits the problem.</span></li>
  <li><span class="when">Sep 2024–Feb 2025</span><span><b>Build.</b> The full job chain, a typed transformation per feed, image processing.</span></li>
  <li><span class="when">Feb–Jun 2025</span><span><b>Productise.</b> Infrastructure as code, the per-brand switch, parity tooling.</span></li>
  <li><span class="when">Jun–Jul 2025</span><span><b>First brands live.</b> One reverted attempt, then live three weeks later.</span></li>
  <li><span class="when">Jul–Nov 2025</span><span><b>Make it scale.</b> Largest runs from ~2 days to ≤5 hours.</span></li>
  <li><span class="when">Nov 2025–May 2026</span><span><b>Largest customers by hand.</b> Half of all products moved by April.</span></li>
  <li><span class="when">Jun–Aug 2026</span><span><b>Long tail with agents.</b> Done in ~7 weeks against a 3.5-month estimate.</span></li>
  <li><span class="when">Sep–Nov 2026</span><span><b>Finish and clean up.</b> Last brands live in October; legacy compute cut by half or more.</span></li>
</ul>
`)}

${section('lessons', 'What went wrong', `
${lesson('The first go-live was rolled back',
  'Parity was checked on the new pipeline’s own output. A downstream dependency only showed up when the real platform consumed that output, so we switched back and went live three weeks later. No customer impact.',
  'Put downstream consumers on the parity checklist before the production switch, not after.')}
${lesson('We quoted a date before we sized the work',
  'A five-week proof of concept estimated three to six months. Nobody had sized the production load or the migration itself, and every later estimate had to fight that first number.',
  'Size the migration, not just the architecture, before anyone quotes a date. And record a deliberate trade-off, like pausing for a higher-priority company goal, as a trade-off when you make it.')}
${lesson('We saw the cost after we paid it',
  'Large migrations pushed a lot of data through the network gateway and storage. Daily network spend went more than 10× above normal for a few days, and storage cost rose about 20× over two months. We found out from the bill.',
  'Tag resources and model the cost of each migration before the first big one, and treat cost as a go/no-go signal, the same as data parity.')}
`)}

${section('role', 'My role', `
<ul>
  <li>Technical lead of the domain and the migration from October 2024, with a program manager alongside.</li>
  <li>Main author of the core services: the most commits of anyone on the main service.</li>
  <li>Scaling work: task sizing, batch sizing, parse chunking, index sync and change detection.</li>
  <li>Migrated the largest customer by hand, built the safety rails for the agent phase, and led one of the agent clusters.</li>
  <li>Wrote the decision record that removed the agent setup once the work was done.</li>
</ul>
`)}

${section('writeup', 'Write-up', `
<div class="callout t-mint"><p>The team’s full story, from the proof of concept to the quiet support channel at the end, is on Medium: <a href="${ARTICLE}"><strong>Two Days to Five Hours: Rebuilding a Product-Data ETL Without Breaking Production</strong></a>.</p></div>
`)}
`,
};
