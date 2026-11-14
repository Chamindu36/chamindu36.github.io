import { diagram, figure, nums, decision, lesson, facts, section } from '../lib.mjs';

const arch = diagram({
  w: 760, h: 360, title: 'Content API v3 and Marketing Materials Service',
  groups: [{ x: 210, y: 20, w: 330, h: 320, label: 'Runs side by side' }],
  nodes: [
    { id: 'ret', x: 20, y: 130, w: 140, h: 56, label: 'Retailers', sub: 'ERPs, PIMs, shops' },
    { id: 'v2', x: 240, y: 52, w: 270, h: 56, label: 'API v2 (frozen)', sub: 'inside the monolith', tone: 'peach' },
    { id: 'v3', x: 240, y: 150, w: 270, h: 70, label: 'API v3', sub: 'who may see what\nusage counted per retailer', tone: 'butter' },
    { id: 'mms', x: 240, y: 262, w: 270, h: 56, label: 'Marketing materials service', sub: 'API + Lambda worker fleet', tone: 'rose' },
    { id: 'pds', x: 590, y: 52, w: 150, h: 56, label: 'Product data', sub: 'what exists', tone: 'sky' },
    { id: 'cdn', x: 590, y: 158, w: 150, h: 56, label: 'CDN', sub: 'delivers the files' },
    { id: 'auth', x: 590, y: 262, w: 150, h: 56, label: 'Shared auth + plans', sub: 'packages', tone: 'lav' },
  ],
  edges: [
    { from: 'ret', to: 'v2', side: 'h', y2: 80 },
    { from: 'ret', to: 'v3', side: 'h', y2: 185, label: 'moves over', dy: 22, dx: -8 },
    { from: 'v3', to: 'pds', side: 'h', y1: 165, y2: 80, label: 'reads' },
    { from: 'v3', to: 'cdn', side: 'h', y1: 186, y2: 186, label: 'links' },
    { from: 'v3', to: 'auth', side: 'h', y1: 210, y2: 280, dashed: true },
    { from: 'mms', to: 'auth', side: 'h', y1: 290, y2: 296, dashed: true },
  ],
});

export default {
  slug: 'content-api',
  year: '2026',
  title: 'Re-platforming a 450M request/month API',
  short: 'Designed the next retailer-facing content API and the marketing materials service, running next to the old ones so no client breaks, and adding usage-based plans the business can price on.',
  lede: 'Retailers pull product data and images into their systems through the Content API, about 450 million requests a month, served from inside the backend monolith. The core problems were in its contract, not its code, so fixing it meant a new version. I lead the project: the system design, the data contracts and the business case are mine, and I build the hardest parts myself.',
  status: 'In delivery',
  tone: 'butter',
  tags: ['API design', 'Strangler pattern', 'Technical lead'],
  body: () => `
${facts([
  ['Role', 'Project lead · architecture, design, data contracts and business buy-in · hands-on on auth, scalability and caching'],
  ['Timeline', '2026 · phases 0–1 shaped, in delivery'],
  ['Scope', '52 legacy endpoints; content API v3; marketing materials rewrite'],
  ['Stack', 'NestJS · ECS · Lambda · SQS · CloudFront · MongoDB · Terraform'],
])}
${nums([
  ['~450M', 'requests a month (peaks ~1,600/s)'],
  ['87%', 'of calls fetched a single product'],
  ['30–40%', 'of the cloud data-transfer bill from image streaming'],
  ['2,000', 'products per batch call in v3'],
], 'butter')}
<ul class="toc">
  <li><a href="#context">Context</a></li><li><a href="#why">Why a new version</a></li><li><a href="#architecture">Architecture</a></li>
  <li><a href="#decisions">Key decisions</a></li><li><a href="#marketing">Marketing materials</a></li><li><a href="#phases">Phases</a></li><li><a href="#risks">Risks</a></li><li><a href="#role">My role</a></li>
</ul>

${section('context', 'Context', `
<ul>
  <li><strong>No batch lookup.</strong> 87% of calls asked for exactly one product.</li>
  <li><strong>A third copy of product data</strong>, kept in sync by events with no ordering guarantee.</li>
  <li><strong>Images streamed through backend tasks</strong> instead of a CDN: 30–40% of the cloud data-transfer-out bill, and no way to afford video.</li>
  <li><strong>Polling, not push.</strong> Retailers called again and again with an “updated since” filter that moved on any write. Deletions were never communicated.</li>
  <li><strong>No full sync</strong> for a new retailer; we advised them not to try.</li>
  <li><strong>Requests counted, data not.</strong> Plans existed, but the architecture couldn’t say how much a retailer pulled or enforce a limit.</li>
  <li><strong>API keys in URLs</strong>, where they end up in logs.</li>
</ul>
`)}

${section('why', 'Why a new version, not more work on v2', `
<div class="callout t-butter"><p>Image IDs, keys in the URL, offset paging and what “updated since” means are all part of v2’s <strong>contract</strong>. Moving images to a CDN alone breaks v2 clients. If the contract changes either way, versioning it is cleaner and safer than changing it under existing integrations.</p></div>
`)}

${section('architecture', 'Architecture', `
${figure(arch, 'v3 decides who may see what, the product data service answers what exists, and the CDN delivers the files. v2 keeps running untouched.')}
`)}

${section('decisions', 'Key decisions', `
${decision('Build v3 next to v2, and freeze v2',
  'Today’s keys and integrations keep working. Retailers move in groups, those with the most usage first, so a small group covers most of the traffic. v2’s infrastructure is right-sized as traffic leaves, and its retirement date is set jointly with management and customer success.',
  'Two APIs to run until the last retailer moves.')}
${decision('Read from the shared product data service, keep no copy',
  'v3 reads from the <a href="../product-data-service/">product data service</a> through its published interfaces. No fourth copy, and every surface shows the same product.',
  'v3’s availability depends on that service, so it is load-tested before any retailer moves.')}
${decision('Return links, let the CDN serve the bytes',
  'The API returns CDN links for every image size and for video. Backend tasks stop streaming files, popular files come from cache, and video costs the same to deliver as images. Every link carries a usage key, so bytes served by the CDN still count against the retailer who asked.',
  'Clients change how they fetch media, which is part of why migration is client by client.')}
${decision('Count everything; enforce in shadow mode first',
  'Requests, downloads and bytes are counted per retailer and content type. Existing plans keep working across v2 and v3 together. New limits start in shadow mode, recording what would have been blocked, and are switched on per dimension once real numbers exist.',
  'A period where limits exist but don’t bite, so the data has to be watched.')}
`)}

${section('marketing', 'Marketing materials service', `
<p>Brands’ marketing files and videos lived in the monolith too, with an authorization gap: <strong>a content manager could upload into another brand</strong>. The rewrite moves them into one service with its own database:</p>
<ul>
  <li><strong>Two deployables, because the work has two shapes.</strong> An API on ECS for requests people wait on, and a fleet of single-purpose Lambdas for bulk uploads, video, ZIPs, email and scheduled jobs. Bursty marketing work costs nothing when idle.</li>
  <li><strong>Never half-save.</strong> Side effects (rights grants, events, deletes) are written to an outbox in the same transaction as the file, and a relay delivers them. A crash between two steps can no longer leave data out of sync.</li>
  <li><strong>When in doubt, hide.</strong> If an exclusivity grant hasn’t landed yet, the file stays hidden from retailers. The old behaviour was the opposite.</li>
  <li><strong>Safe to run twice.</strong> Every worker message and every email carries an idempotency key.</li>
  <li><strong>A shared auth and plans package</strong> used by both this service and API v3, so product content and marketing material follow the same tiers. Brand-scoped write checks are designed in to <strong>close the cross-brand upload gap</strong>, independent of the later exclusivity work.</li>
</ul>
`)}

${section('phases', 'Phases', `
<ul class="phases">
  <li><span class="when">Phase 0 · shaped</span><span><b>Foundation:</b> authentication with header tokens, entitlements, plans, usage tracking, reliable change detection.</span></li>
  <li><span class="when">Phase 1 · shaped</span><span><b>Product endpoints:</b> batch lookups, multi-language, images and video via CDN, custom image variants. v3 can go live here.</span></li>
  <li><span class="when">Phase 2</span><span><b>Full and filtered catalog sync, and pushed updates</b> (webhooks with replay) instead of polling.</span></li>
  <li><span class="when">Phases 3–4</span><span><b>Per-retailer media rules, documentation, migration guides and rollout.</b></span></li>
</ul>
`)}

${section('risks', 'Risks I’m managing', `
${lesson('Cross-team dependencies set the pace',
  'Retailer credentials, access rights and exclusivity rules live with another team. The December timeline depends on their capacity as much as ours, so the dependency went to leadership as an explicit prioritisation question rather than a hope.',
  'Name cross-team dependencies in the decision memo, with an owner and a date, before committing to a timeline.')}
`)}

${section('role', 'My role', `
<ul>
  <li><strong>Lead and architect.</strong> High-level system design, the architecture, and the data contracts with the product data service and with retailers.</li>
  <li><strong>Business buy-in.</strong> Wrote the case for a new version, took it to leadership, and agreed the migration plan with management and customer success.</li>
  <li><strong>Hands-on where it was riskiest:</strong> authentication, scalability and caching.</li>
  <li><strong>Engineering standards.</strong> Service-based architecture and domain-driven design across both services, and reviews of the team’s code and designs.</li>
</ul>
`)}
`,
};
