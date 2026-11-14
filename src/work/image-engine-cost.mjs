import { diagram, figure, nums, decision, lesson, facts, section } from '../lib.mjs';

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
    { from: 'nat', to: 'ven', label: '~2× size back' },
  ],
});
const after = diagram({
  w: 760, h: 250, title: 'After: in-house image engine',
  groups: [{ x: 10, y: 10, w: 740, h: 230, label: 'After · everything stays inside the network' }],
  nodes: [
    { id: 'orc', x: 40, y: 50, w: 180, h: 56, label: 'Orchestrator', sub: 'per-brand rollout flag' },
    { id: 'fac', x: 290, y: 50, w: 200, h: 56, label: 'Processor factory', sub: 'picks a strategy per brand', tone: 'lav' },
    { id: 'eng', x: 290, y: 160, w: 200, h: 64, label: 'Image engine', sub: 'engine interface\nlibrary behind an adapter', tone: 'mint' },
    { id: 'old', x: 550, y: 50, w: 180, h: 56, label: 'Old service', sub: 'fallback during rollout', tone: 'peach' },
    { id: 'st', x: 550, y: 166, w: 180, h: 52, label: 'File store', sub: '8 size variants' },
  ],
  edges: [
    { from: 'orc', to: 'fac' },
    { from: 'fac', to: 'eng', side: 'v' },
    { from: 'fac', to: 'old', dashed: true },
    { from: 'eng', to: 'st', label: 'write' },
  ],
});

export default {
  slug: 'image-engine-cost',
  year: '2026',
  title: 'Replacing a paid image service, and closing the cost leaks',
  short: 'Built an in-house image engine with 0% failures against the vendor’s 23.6% at 59% lower cost per migration, then went after the rest of the domain’s cloud bill.',
  lede: 'Product images were resized by a third-party service. It throttled us during large migrations, failed on almost a quarter of images, and every image crossed the paid network gateway twice. Replacing it was the first step of a wider push to make the domain’s cloud costs visible and smaller.',
  status: 'Phase 1 delivered',
  tone: 'peach',
  tags: ['Cost', 'Performance', 'Design & build lead'],
  body: () => `
${facts([
  ['Role', 'Discovery, design and implementation lead · cost investigation lead'],
  ['Timeline', '2026 · phase 1 delivered; phases 2–3 with three other teams'],
  ['Partners', 'Platform team and finance; three teams for the vendor exit'],
  ['Stack', 'Node.js · Sharp (libvips) · ECS Fargate · S3 · VPC endpoints · Terraform'],
])}
${nums([
  ['0%', 'failures, vs 23.6% with the vendor'],
  ['−59%', 'cost of a 745K-image migration'],
  ['−80%', 'vendor usage so far'],
], 'peach')}
<ul class="toc">
  <li><a href="#context">Context</a></li><li><a href="#architecture">Architecture</a></li><li><a href="#decisions">Key decisions</a></li>
  <li><a href="#results">Results</a></li><li><a href="#lessons">What went wrong</a></li><li><a href="#cost">The wider cost work</a></li>
</ul>

${section('context', 'Context', `
<ul>
  <li><strong>Reliability at scale.</strong> During large migrations the vendor rate-limited us. In a 1,000-image production benchmark, 236 failed outright, so every large migration needed retries and manual work.</li>
  <li><strong>Cost from the architecture.</strong> Each image left the network through a gateway that charges per gigabyte, and came back as eight variants at roughly twice the original size, through the same gateway.</li>
  <li><strong>A quality cap.</strong> Output was fixed at about 90% JPEG quality, for a business where product imagery drives purchases.</li>
</ul>
`)}

${section('architecture', 'Architecture', `
${figure(before)}
${figure(after, 'A factory picks the processor per brand, so rollout was one brand at a time with the old service as a fallback. Images go from storage to the job and back without leaving the network.')}
`)}

${section('decisions', 'Key decisions', `
${decision('Sharp, in-process, on the same runtime as the pipeline',
  'We compared ImageMagick (slower, more memory, no native streaming), Lambda with Sharp (package limits and cold starts make bulk work impractical) and a Python service (a separate runtime for a Node pipeline). Sharp on libvips is the fastest option in the Node ecosystem and supports streaming.',
  'More compute on our side. We now pay for CPU the vendor used to provide.')}
${decision('The library sits behind an interface',
  'The core only knows an engine interface; the library is isolated in one adapter. Tests run without real image processing, and the engine can be swapped (WebAssembly, GPU) without touching the pipeline.',
  'One more layer to understand when debugging.')}
${decision('A strategy per brand, with the old service as fallback',
  'The job calls a processor interface; a factory chooses the new engine or the vendor per brand. Rollout was a config change, and keeping the vendor as fallback needed no change to the job’s logic.',
  'Two code paths in production during rollout.')}
${decision('Measure native memory, not the JavaScript heap',
  'The library decodes images outside the JavaScript heap: a 10 MB JPEG becomes about 60 MB of raw pixels. The engine watches resident memory and switches a single image to streaming when it predicts pressure. In a batch of 1,000, the few largest stream and the rest stay fast.',
  'A heuristic (about 6× the file size) that needs revisiting for unusual formats.')}
${decision('Prove it on real data before arguing for it',
  'The engine ran against 745K production images (2.24 TB) side by side with the vendor before anything switched.',
  'A large test run costs time and money before any saving shows up.')}
`)}

${section('results', 'Results', `
<div class="tbl-wrap"><table>
  <thead><tr><th>Measure</th><th>Vendor</th><th>In-house engine</th></tr></thead>
  <tbody>
    <tr><td>Failures (1,000-image benchmark)</td><td>23.6%</td><td>0%</td></tr>
    <tr><td>Network-gateway cost for processing</td><td>about two-thirds of the migration bill</td><td>zero</td></tr>
    <tr><td>Total cost, 745K-image migration</td><td>baseline</td><td>59% lower</td></tr>
    <tr><td>Wall-clock time per 1,000 images</td><td>~10 min, adjusted for retries</td><td>~25 min, still being tuned</td></tr>
  </tbody>
</table></div>
<p>Across the company, use of the vendor is down to about 20% of what it was; the rest moves as the other teams finish their phases. The engine is slower per batch today, and the table says so. It is cheaper, it doesn’t fail, and the remaining gap came down from 6× to 2.4× through configuration alone.</p>
`)}

${section('lessons', 'What went wrong', `
${lesson('The first production run took 48 seconds per image',
  'Three settings multiplied: images in parallel × sizes per image × library threads gave 40 concurrent operations on 2 vCPUs. The container also reported the host’s 64 CPUs, not its own 2, so thread counts were sized for the wrong machine.',
  'Model concurrency as separate, explicit levels from the start, and never size threads from the CPU count a container reports.')}
`)}

${section('cost', 'The wider cost work', `
<p>Large migrations caused network and storage spikes that nobody could explain, and there was no cost breakdown per system. What I changed:</p>
<ul>
  <li><strong>Found a recurring network cost leak</strong>: monitoring sidecars were pulling their images over the public internet. I shipped a fix using a private image registry the same day.</li>
  <li><strong>Moved download-heavy jobs to public subnets</strong>, so they no longer pay gateway fees, and recorded the decision in an ADR.</li>
  <li><strong>Added cost tagging per system</strong>, so the bill can be split by what caused it.</li>
  <li><strong>Deleted 393K stale product documents and 92K orphaned images.</strong></li>
  <li>Co-own the domain’s cost-reduction plan: about a fifth of the monthly infrastructure bill saved so far, with a further quarter targeted.</li>
</ul>
<div class="callout t-peach"><p><strong>The lesson I took from it:</strong> cost has to be visible before the expensive work starts, not after. Tagging and a cost model now come before any large migration, alongside the data parity check.</p></div>
`)}
`,
};
