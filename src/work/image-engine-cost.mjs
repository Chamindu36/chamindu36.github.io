import { diagram, figure, nums, decision, facts, section } from '../lib.mjs';

const before = diagram({
  w: 760, h: 150, title: 'Before: third-party image service',
  groups: [{ x: 10, y: 10, w: 740, h: 130, label: 'Before' }],
  nodes: [
    { id: 'job', x: 40, y: 54, w: 160, h: 56, label: 'Image job', tone: 'peach' },
    { id: 'nat', x: 300, y: 54, w: 160, h: 56, label: 'Network gateway', sub: 'paid per GB', tone: 'butter' },
    { id: 'ven', x: 560, y: 54, w: 170, h: 56, label: 'Image service', sub: 'third party', tone: 'peach' },
  ],
  edges: [
    { from: 'job', to: 'nat', label: '8 calls per image' },
    { from: 'nat', to: 'ven' },
  ],
});
const after = diagram({
  w: 760, h: 150, title: 'After: in-house image engine',
  groups: [{ x: 10, y: 10, w: 740, h: 130, label: 'After' }],
  nodes: [
    { id: 'job', x: 40, y: 54, w: 250, h: 56, label: 'Image job + engine', sub: 'reusable package, runs in-process', tone: 'mint' },
    { id: 'st', x: 400, y: 54, w: 160, h: 56, label: 'File store', sub: 'size variants' },
    { id: 'use', x: 610, y: 54, w: 120, h: 56, label: 'Consumers' },
  ],
  edges: [{ from: 'job', to: 'st', label: 'write once' }, { from: 'st', to: 'use' }],
});

export default {
  slug: 'image-engine-cost',
  year: '2026',
  title: 'Replacing a paid image service, and closing the cost leaks',
  short: 'Built an in-house image engine with 0% failures against the vendor’s 23.6% at 59% lower cost, then went after the rest of the domain’s cloud bill.',
  lede: 'Image processing was the biggest network cost in the pipeline and failed on almost a quarter of images. Replacing the vendor was the first step of a wider push to make the domain’s cloud costs visible and smaller.',
  status: 'Phase 1 delivered',
  tone: 'peach',
  tags: ['Cost', 'Performance', 'Design & build lead'],
  body: () => `
${facts([
  ['Role', 'Discovery, design and implementation lead · cost investigation lead'],
  ['Timeline', '2026'],
  ['Partners', 'Platform team and finance; three other teams for the vendor exit'],
  ['Stack', 'Node.js · Sharp · ECS · S3 · VPC · Terraform · cost tagging'],
])}
${nums([
  ['0%', 'failures, vs 23.6% with the vendor'],
  ['−59%', 'processing cost'],
  ['745K', 'production images in the test (2.24 TB)'],
], 'peach')}
<ul class="toc">
  <li><a href="#engine">The image engine</a></li><li><a href="#decisions">Key decisions</a></li><li><a href="#cost">The wider cost work</a></li>
</ul>

${section('engine', 'The image engine', `
<p>Each image needed <strong>eight HTTPS calls</strong> to a third-party service to produce its size variants, and every call went through the network gateway, which charges per gigabyte. It was the largest network cost in image processing, and it failed on a meaningful share of images.</p>
${figure(before)}
${figure(after, 'The engine runs inside the image job, so images never leave the network to be resized.')}
`)}

${section('decisions', 'Key decisions', `
${decision('Prove it on real data before arguing for it',
  'Rather than a benchmark on sample images, I ran the engine against 745K production images, 2.24 TB, side by side with the vendor. The result left little to debate: 0 processing failures against 23.6%, at 59% lower cost.',
  'A large test run costs time and money before anything ships.')}
${decision('A reusable package, not a service',
  'The engine runs in-process wherever images are handled. No extra network hop, nothing new to deploy and monitor.',
  'Every consumer upgrades the package itself instead of getting fixes from one central deploy.')}
${decision('Plan the exit with the other teams',
  'The vendor was removed from our pipeline first. The remaining uses sit with three other teams, so I planned those phases with them, so the subscription can actually be cancelled rather than half-used.',
  'The full saving arrives only when the last team moves.')}
`)}

${section('cost', 'The wider cost work', `
<p>Large migrations had caused unexplained spikes in network and storage cost, and there was no breakdown of cost per system. What I changed:</p>
<ul>
  <li><strong>Found a recurring network cost leak</strong>: monitoring sidecars were pulling their images over the public internet. I shipped a fix using a private image registry the same day.</li>
  <li><strong>Moved download-heavy jobs to public subnets</strong>, so they no longer pay gateway fees. The decision is recorded in an ADR.</li>
  <li><strong>Added cost tagging per system</strong>, so the bill can be split by what caused it.</li>
  <li><strong>Deleted 393K stale product documents and 92K orphaned images.</strong></li>
  <li>Co-own the domain’s cost-reduction plan: about a fifth of the monthly infrastructure bill is saved so far, with a further quarter targeted.</li>
</ul>
<div class="callout t-peach"><p><strong>The lesson I took from it:</strong> cost has to be visible before the expensive work starts, not after. Tagging and a cost model now come before any large migration, alongside the data parity check.</p></div>
`)}
`,
};
