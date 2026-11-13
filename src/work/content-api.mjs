import { diagram, figure, nums, decision, facts, section } from '../lib.mjs';

const arch = diagram({
  w: 760, h: 360, title: 'Content API v3 and Marketing Materials Service',
  groups: [{ x: 210, y: 20, w: 330, h: 320, label: 'Runs side by side' }],
  nodes: [
    { id: 'ret', x: 20, y: 130, w: 140, h: 56, label: 'Retailers', sub: 'API clients' },
    { id: 'v2', x: 240, y: 52, w: 270, h: 56, label: 'API v2 (unchanged)', sub: 'inside the monolith', tone: 'peach' },
    { id: 'v3', x: 240, y: 150, w: 270, h: 70, label: 'API v3', sub: 'batch lookups · usage metering\nchange sync incl. deletions', tone: 'butter' },
    { id: 'mms', x: 240, y: 262, w: 270, h: 56, label: 'Marketing materials service', sub: 'API + worker fleet', tone: 'rose' },
    { id: 'pds', x: 590, y: 52, w: 150, h: 56, label: 'Product data', sub: 'service', tone: 'sky' },
    { id: 'cdn', x: 590, y: 158, w: 150, h: 56, label: 'CDN', sub: 'images and video' },
    { id: 'auth', x: 590, y: 262, w: 150, h: 56, label: 'Shared auth', sub: 'package', tone: 'lav' },
  ],
  edges: [
    { from: 'ret', to: 'v2', side: 'h', y2: 80 },
    { from: 'ret', to: 'v3', side: 'h', y2: 185, label: 'migrates over', dy: 22, dx: -8 },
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
  short: 'Designed the next version of the retailer-facing content API and the marketing materials service, running next to the old ones so no client breaks.',
  lede: 'The retailer-facing Content API lived inside the backend monolith and served about 450 million requests a month. I wrote the target architecture for its replacement, and for the service that handles brands’ marketing materials.',
  status: 'In delivery',
  tone: 'butter',
  tags: ['API design', 'Strangler pattern', 'Technical lead'],
  body: () => `
${facts([
  ['Role', 'Author of the target architecture and the leadership memo · technical lead'],
  ['Timeline', '2026 · first phases shaped, in delivery'],
  ['Scope', 'Content API v3 and the Marketing Materials Service rewrite'],
  ['Stack', 'NestJS · ECS · Lambda · CDN · Terraform'],
])}
${nums([
  ['~450M', 'requests a month'],
  ['~1,600', 'requests a second at peak'],
  ['87%', 'of calls fetched a single product'],
  ['2,000', 'products per batch call in v3'],
], 'butter')}
<ul class="toc">
  <li><a href="#context">Context</a></li><li><a href="#architecture">Architecture</a></li><li><a href="#decisions">Key decisions</a></li><li><a href="#marketing">Marketing materials</a></li><li><a href="#status">Status</a></li>
</ul>

${section('context', 'Context', `
<p>Four problems, all visible in the traffic:</p>
<ul>
  <li><strong>No batch endpoint.</strong> 87% of calls fetched one product at a time, so clients made a request for every product.</li>
  <li><strong>Images streamed through backend tasks.</strong> That made up a major share of the cloud data-transfer bill.</li>
  <li><strong>No usage metering.</strong> Nobody could say which retailer used how much, so plans couldn’t be priced or enforced.</li>
  <li><strong>API keys in URLs</strong>, where they end up in logs.</li>
</ul>
`)}

${section('architecture', 'Architecture', `
${figure(arch, 'v3 and the marketing materials service run next to the old API. v3 reads product data from the shared service and links media through a CDN.')}
`)}

${section('decisions', 'Key decisions', `
${decision('Build v3 next to v2, not inside it',
  'v2 stays untouched, so no existing client breaks. Retailers move to v3 one by one, starting with those that send the most traffic, where the gain is biggest.',
  'Two APIs to run until the last retailer moves.')}
${decision('Read from the shared product data service',
  'v3 doesn’t keep a third copy of product data. It reads from the <a href="../product-data-service/">product data service</a>, so every surface shows the same product.',
  'v3’s availability now depends on that service’s SLOs.')}
${decision('Batch lookups and CDN links',
  'Up to 2,000 products per call replaces thousands of single calls. Media is served through CDN links, including custom image sizes, instead of streaming through backend tasks.',
  'Clients have to change how they call the API to get the benefit, which is part of why migration is client by client.')}
${decision('Metering in shadow mode before enforcement',
  'Per-retailer usage and plan limits are recorded first without blocking anyone. Limits are only enforced once the numbers have been checked against real traffic.',
  'A period where limits exist but don’t bite, so the data has to be watched.')}
`)}

${section('marketing', 'Marketing materials', `
<p>Brands’ marketing files and videos were also handled inside the monolith, with an inconsistent authorization model: <strong>any user could upload into any brand</strong>. I defined the target architecture and delivered its foundation:</p>
<ul>
  <li>A NestJS API on ECS, a fleet of six workers on Lambda, and the infrastructure in Terraform.</li>
  <li>A <strong>shared authentication and authorization package</strong> now used by both this service and API v3.</li>
  <li>Brand-scoped access checks that <strong>closed the cross-brand upload gap</strong>.</li>
  <li>Plans and usage tracking shared with API v3, so product content and marketing material are priced in one place.</li>
</ul>
`)}

${section('status', 'Status', `
<p>The first phases are shaped into about 50 tickets and in delivery. I’ll update this page as retailers move over.</p>
`)}
`,
};
