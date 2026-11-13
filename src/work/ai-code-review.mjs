import { diagram, figure, nums, decision, facts, section } from '../lib.mjs';

const flow = diagram({
  w: 760, h: 260, title: 'AI-assisted review flow',
  nodes: [
    { id: 'pr', x: 20, y: 40, w: 130, h: 56, label: 'Pull request' },
    { id: 'ai', x: 200, y: 40, w: 170, h: 56, label: 'AI review', sub: 'repo-level rules', tone: 'lav' },
    { id: 'hu', x: 420, y: 40, w: 150, h: 56, label: 'Human review', sub: 'focus on design', tone: 'mint' },
    { id: 'mg', x: 620, y: 40, w: 120, h: 56, label: 'Merge', sub: 'gated', tone: 'butter' },
    { id: 'met', x: 200, y: 165, w: 370, h: 72, label: 'Metrics', sub: 'labels · actionable comments\nreview rounds · time to first review', tone: 'sky' },
  ],
  edges: [
    { from: 'pr', to: 'ai' }, { from: 'ai', to: 'hu' }, { from: 'hu', to: 'mg' },
    { from: 'ai', to: 'met', side: 'v', dashed: true, x1: 285, x2: 285 },
    { from: 'hu', to: 'met', side: 'v', dashed: true, x1: 495, x2: 495 },
  ],
});

export default {
  slug: 'ai-code-review',
  year: '2026',
  title: 'AI-assisted code review across engineering',
  short: 'AI was producing pull requests faster than people could review them. I set up how the whole engineering org reviews with AI, and how we measure whether it helps.',
  lede: 'AI-assisted development was producing pull requests faster than people could review them, review quality differed from team to team, and nobody could say whether AI review was actually helping. I owned the company-wide answer.',
  status: 'Company-wide',
  tone: 'lav',
  tags: ['Org change', 'Developer productivity', 'Owner'],
  body: () => `
${facts([
  ['Role', 'Research lead and owner, across the whole engineering organisation'],
  ['Timeline', '2026'],
  ['Pilots', 'Three product teams'],
  ['Stack', 'AI review tooling · GitHub Actions · a metrics skill'],
])}
${nums([
  ['3', 'pilot teams'],
  ['1.2h', 'median time to first human review'],
  ['0', 'High or Critical findings in the security scan'],
], 'lav')}
<ul class="toc">
  <li><a href="#approach">Approach</a></li><li><a href="#decisions">Key decisions</a></li><li><a href="#outcome">Outcome</a></li>
</ul>

${section('approach', 'Approach', `
<p>Rolling out a tool is the easy part. Changing how a whole engineering organisation reviews code takes an operating model, a setup that is easy to copy, and numbers that show whether it is working.</p>
${figure(flow, 'AI review runs first so human reviewers can focus on design. Both feed the same metrics.')}
<ul>
  <li><strong>Operating model:</strong> what the AI reviews, what humans still own, and when a comment blocks a merge.</li>
  <li><strong>Repo setup guide</strong>, so any team can switch it on in one sitting.</li>
  <li><strong>A reusable metrics skill</strong> that reports, per repo and time window, how comments are labelled, how many were actionable, how many review rounds a PR needed, and how long it waited for a human.</li>
</ul>
`)}

${section('decisions', 'Key decisions', `
${decision('Measure before scaling',
  'Pilots with three product teams came first, with the same metrics everywhere. The decision to go wider was made on those numbers, not on how the tool felt.',
  'Slower rollout than switching it on for everyone.')}
${decision('Let AI review block merges on pilot repos',
  'Advisory comments are easy to ignore. Making them part of the merge gate on pilot repos showed whether the comments were worth acting on.',
  'Noisy rules block real work, so they had to be tuned per repo.')}
${decision('Re-evaluate vendors when pricing changes',
  'When the vendor raised prices, I ran a new evaluation instead of renewing by default. The metrics made the comparison concrete.',
  'Evaluation time, on top of running the pilots.')}
`)}

${section('outcome', 'Outcome', `
<ul>
  <li>AI review now blocks merges on pilot repos.</li>
  <li>A security scan of the domain’s two main repos found no High or Critical issues.</li>
  <li>In my home domain, the median time to first human review is <strong>1.2 hours</strong>.</li>
</ul>
`)}
`,
};
