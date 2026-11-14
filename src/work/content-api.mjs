import { diagram, figure, nums, decision, lesson, facts, section } from '../lib.mjs';

const arch = diagram({
  w: 760, h: 300, title: 'New API running next to the old one',
  groups: [{ x: 210, y: 20, w: 330, h: 260, label: 'Runs side by side' }],
  nodes: [
    { id: 'cli', x: 20, y: 110, w: 140, h: 56, label: 'API clients' },
    { id: 'v2', x: 240, y: 52, w: 270, h: 56, label: 'Current API (frozen)', sub: 'inside a monolith', tone: 'peach' },
    { id: 'v3', x: 240, y: 172, w: 270, h: 70, label: 'New API', sub: 'own service, own compute', tone: 'butter' },
    { id: 'pds', x: 590, y: 120, w: 150, h: 56, label: 'Product data', sub: 'single source', tone: 'sky' },
    { id: 'cdn', x: 590, y: 210, w: 150, h: 56, label: 'CDN', sub: 'serves the files' },
  ],
  edges: [
    { from: 'cli', to: 'v2', side: 'h', y2: 80 },
    { from: 'cli', to: 'v3', side: 'h', y2: 207, label: 'moves over', dy: 22, dx: -8 },
    { from: 'v3', to: 'pds', side: 'h', y1: 190, y2: 148, label: 'reads' },
    { from: 'v3', to: 'cdn', side: 'h', y1: 228, y2: 238, label: 'links' },
  ],
});

export default {
  slug: 'content-api',
  year: '2026',
  title: 'Re-platforming a high-traffic content API',
  short: 'Leading the next version of a customer-facing content API that serves hundreds of millions of requests a month, built next to the old one so no client breaks.',
  lede: 'Customers pull product data and images into their own systems through a content API serving hundreds of millions of requests a month. Its biggest problems were in its contract, not its code, so fixing them meant a new version. I lead the project: the system design and data contracts are mine, I made the case for it to the business, and I build the hardest parts myself.',
  status: 'In delivery',
  tone: 'butter',
  tags: ['API design', 'Strangler pattern', 'Project lead'],
  body: () => `
${facts([
  ['Role', 'Project lead · architecture, design, data contracts and business buy-in · hands-on on authentication, scalability and caching'],
  ['Timeline', '2026 · in delivery'],
  ['Scale', 'Hundreds of millions of requests a month'],
  ['Stack', 'TypeScript · NestJS · AWS (ECS, Lambda, CloudFront) · MongoDB · Terraform'],
])}
${nums([
  ['400M+', 'requests a month'],
  ['Most', 'calls fetched one product at a time'],
  ['1', 'source of product data, instead of a private copy'],
], 'butter')}
<ul class="toc">
  <li><a href="#context">Context</a></li><li><a href="#why">Why a new version</a></li><li><a href="#architecture">Architecture</a></li>
  <li><a href="#decisions">Key decisions</a></li><li><a href="#lessons">What I’d flag</a></li><li><a href="#role">My role</a></li>
</ul>

${section('context', 'Context', `
<ul>
  <li><strong>No batch lookup.</strong> Most calls asked for a single product, so clients made one request per product.</li>
  <li><strong>A private copy of the data.</strong> The API read from its own copy, kept in sync by events with no ordering guarantee.</li>
  <li><strong>Media served by application servers</strong> instead of a CDN: expensive, and not something that would scale to video.</li>
  <li><strong>Polling instead of reliable change tracking.</strong> Clients asked again and again for what had changed, and the answer wasn’t always reliable.</li>
  <li><strong>Shared compute.</strong> Content traffic competed with other parts of the platform for the same servers.</li>
</ul>
`)}

${section('why', 'Why a new version, not more work on the old one', `
<div class="callout t-butter"><p>Paging, identifiers and change semantics were all part of the API’s <strong>contract</strong>. Even moving images to a CDN would have broken existing clients. If the contract changes either way, versioning it is cleaner and safer than changing it under live integrations.</p></div>
`)}

${section('architecture', 'Architecture', `
${figure(arch, 'The new API runs as its own service next to the old one. It reads product data from the single shared source and hands out CDN links for media.')}
`)}

${section('decisions', 'Key decisions', `
${decision('Build the new version next to the old one, and freeze the old one',
  'Existing integrations keep working untouched. Clients move over in groups, starting with the heaviest users, so a small group covers most of the traffic, and the old API is scaled down as traffic leaves.',
  'Two APIs to run until the last client moves.')}
${decision('Read from the shared product data service, keep no copy',
  'The new API reads from the <a href="../product-data-service/">product data service</a> through its published interfaces, so every surface shows the same product.',
  'Its availability now depends on that service, so it is load-tested before any client moves.')}
${decision('Return links, let the CDN serve the bytes',
  'The API returns CDN links for every image size and for video. Application servers stop streaming files, popular files come from cache, and video becomes affordable to deliver.',
  'Clients change how they fetch media, which is part of why migration happens client by client.')}
${decision('Batch lookups and reliable change tracking',
  'Clients can fetch many products in one call, and they receive only real changes, deletions included.',
  'A new contract to document, with a migration guide for every change.')}
${decision('Service-based architecture with clear domain boundaries',
  'Content becomes its own service with its own compute, built with domain-driven design. A second service for brand media files was designed the same way, and the two share authentication through one package.',
  'More services to operate than one monolith module.')}
`)}

${section('lessons', 'What I’d flag', `
${lesson('Cross-team dependencies set the pace',
  'Parts of the new API depend on work owned by another team. I raised the dependency with leadership as an explicit prioritisation question rather than hoping it would land in time.',
  'Name cross-team dependencies in the decision document, with an owner and a date, before committing to a timeline.')}
`)}

${section('role', 'My role', `
<ul>
  <li><strong>Lead and architect.</strong> High-level system design, the architecture, and the data contracts.</li>
  <li><strong>Business buy-in.</strong> Made the case for a new version to leadership, and aligned the migration plan with the business.</li>
  <li><strong>Hands-on where it was riskiest:</strong> authentication, scalability and caching.</li>
  <li><strong>Engineering standards.</strong> Service-based architecture and domain-driven design, plus reviews of the team’s code and designs.</li>
</ul>
`)}
`,
};
