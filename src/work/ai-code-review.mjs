import { diagram, figure, nums, decision, lesson, facts, section } from '../lib.mjs';

const flow = diagram({
  w: 760, h: 300, title: 'Three levels of review',
  nodes: [
    { id: 'std', x: 20, y: 120, w: 150, h: 64, label: 'One standards file', sub: 'per repo', tone: 'butter' },
    { id: 'l1', x: 230, y: 30, w: 220, h: 56, label: '1 · While coding', sub: 'standards as agent rules', tone: 'lav' },
    { id: 'l2', x: 230, y: 124, w: 220, h: 56, label: '2 · Before the PR', sub: 'AI self-review, size check', tone: 'lav' },
    { id: 'l3', x: 230, y: 218, w: 220, h: 56, label: '3 · On the PR', sub: 'AI reviewer, repo config', tone: 'lav' },
    { id: 'hu', x: 510, y: 124, w: 110, h: 56, label: 'Human', sub: 'approves', tone: 'mint' },
    { id: 'mg', x: 650, y: 124, w: 90, h: 56, label: 'Merge' },
    { id: 'lab', x: 510, y: 218, w: 230, h: 56, label: 'Labels → metrics', sub: 'tune the config weekly', tone: 'sky' },
  ],
  edges: [
    { from: 'std', to: 'l1', side: 'h', y2: 58 },
    { from: 'std', to: 'l2', side: 'h' },
    { from: 'std', to: 'l3', side: 'h', y2: 246 },
    { from: 'l3', to: 'hu', side: 'h', y1: 236, y2: 160 },
    { from: 'hu', to: 'mg' },
    { from: 'l3', to: 'lab', side: 'h' },
  ],
});

export default {
  slug: 'ai-code-review',
  year: '2026',
  title: 'AI-assisted code review across engineering',
  short: 'AI was producing pull requests faster than people could review them. I designed how the whole engineering org reviews with AI, and how we measure whether it helps.',
  lede: 'AI-assisted development was producing pull requests faster than people could review them, review quality differed between teams, and nobody could say whether AI review actually helped. I owned the company-wide answer: an operating model, a pilot, and metrics that decide whether to widen it.',
  status: 'Company-wide',
  tone: 'lav',
  tags: ['Org change', 'Developer productivity', 'Owner'],
  body: () => `
${facts([
  ['Role', 'Research lead and owner, across the whole engineering organisation'],
  ['Timeline', '2026 · trial in my team, then a pilot with two more teams'],
  ['Pilot', 'Two product teams, 2–3 repos each, a technical representative per team'],
  ['Stack', 'AI review tooling · agent rules and skills · GitHub Actions · a metrics skill'],
])}
${nums([
  ['3', 'teams: my own, plus two pilot teams'],
  ['≥50%', 'actionable comments needed before widening'],
  ['1.2h', 'median to first human review, my domain'],
], 'lav')}
<ul class="toc">
  <li><a href="#principle">Principle</a></li><li><a href="#model">Operating model</a></li><li><a href="#metrics">Measuring it</a></li>
  <li><a href="#decisions">Key decisions</a></li><li><a href="#lessons">What we learned</a></li><li><a href="#outcome">Outcome</a></li>
</ul>

${section('principle', 'Principle', `
<div class="callout t-lav"><p>The goal is the best <strong>review process</strong>, not a particular tool. <strong>No pull request merges on AI review alone.</strong> Humans keep merge authority, and existing CI, static analysis and coverage gates stay as they are.</p></div>
`)}

${section('model', 'Operating model', `
${figure(flow, 'One standards file per repo feeds all three levels, so the agent writing code and the reviewer checking it work from the same rules.')}
<ul>
  <li><strong>Level 1, while coding.</strong> Scan the codebase for the practices it already follows, verify them with the tech lead, and encode them as rules the coding agent reads.</li>
  <li><strong>Level 2, before the PR.</strong> An AI self-review against team standards. The PR description states what the AI did and what context it was given, and PRs over about 400 lines of real change get split or justified.</li>
  <li><strong>Level 3, on the PR.</strong> An AI reviewer with a repo-specific config, started small and grown monthly from the label data.</li>
  <li><strong>A technical representative per team</strong> owns the loop, about 2–3 hours a week. Whoever resolves a comment labels it: noise, inaccurate, or a real finding by severity.</li>
</ul>
`)}

${section('metrics', 'Measuring it', `
<div class="tbl-wrap"><table>
  <thead><tr><th>Kind</th><th>Metrics</th></tr></thead>
  <tbody>
    <tr><td>Primary</td><td>Time to review and merge · PR size · review rounds per PR · human comments per PR · post-merge rework</td></tr>
    <tr><td>Guardrail</td><td>Actionable-comment ratio · approvals without comment on non-trivial PRs · reviewer load</td></tr>
    <tr><td>Learning loop</td><td>Weekly label counts: real findings vs noise · corrections captured per review</td></tr>
  </tbody>
</table></div>
<p>Metrics are measured at the process level, <strong>never per person</strong>. Once a metric is tied to an individual it gets gamed, and the data stops meaning anything.</p>
`)}

${section('decisions', 'Key decisions', `
${decision('Baseline first, then a small pilot',
  'Each pilot repo was measured for about a week before anything changed, so results compare a team to its own past, not to another team. A dip in weeks one and two was expected and called out in advance.',
  'Slower than switching it on for everyone.')}
${decision('A go/no-go gate on noise',
  'Noise is the main reason teams abandon AI review. The pilot only widens once at least half of AI comments are actionable. If it doesn’t get there in a month, we go back to the drawing board, and a second tool is tried on one repo against the same labelled data.',
  'A hard gate can stop a rollout leadership wants. That is the point.')}
${decision('Tune weekly, not once per cycle',
  'With a few weeks to earn reviewers’ trust, a noisy config has to be fixed fast. Reps review the labels weekly and feed changes back into the config.',
  'Ongoing time from each team’s representative.')}
`)}

${section('lessons', 'What we learned', `
${lesson('Standards reached the reviewer but not the coding agent',
  'Teams that already had agent rules found the new standards only reached the PR reviewer. The agent writing the code kept its old assumptions, so a repo generated code that its own config then flagged.',
  'Treat it as reconciliation, not generation: one canonical standards file per repo, and a skill that syncs every AI-facing artifact from it and surfaces conflicts instead of duplicating them.')}
`)}

${section('outcome', 'Outcome', `
<ul>
  <li>AI review is a required step on pilot repos; humans still approve every merge.</li>
  <li>A security scan of my domain’s two main repos found no High or Critical issues.</li>
  <li>In my domain, the median time to first human review is <strong>1.2 hours</strong>.</li>
  <li>Led the vendor re-evaluation when pricing changed, using the labelled data rather than impressions. We kept the current tool and are building our own review skills to cover what it does, so the process doesn’t depend on one vendor.</li>
</ul>
`)}
`,
};
