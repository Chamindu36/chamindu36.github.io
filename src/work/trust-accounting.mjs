import { diagram, figure, nums, decision, lesson, facts, section } from '../lib.mjs';

const arch = diagram({
  w: 760, h: 300, title: 'Agency-by-agency migration',
  groups: [{ x: 200, y: 20, w: 330, h: 260, label: 'One agency at a time' }],
  nodes: [
    { id: 'old', x: 20, y: 60, w: 150, h: 56, label: 'Legacy system', sub: 'single-entry', tone: 'peach' },
    { id: 'hist', x: 230, y: 50, w: 270, h: 56, label: 'Historical data', sub: 'migrated and verified first', tone: 'butter' },
    { id: 'dw', x: 230, y: 130, w: 270, h: 56, label: 'Parallel run', sub: 'both systems receive every write', tone: 'butter' },
    { id: 'gate', x: 230, y: 210, w: 270, h: 56, label: 'Balance reconciliation gate', sub: 'must match before authority moves', tone: 'lav' },
    { id: 'new', x: 580, y: 130, w: 160, h: 56, label: 'Double-entry ledger', sub: 'new platform', tone: 'mint' },
    { id: 'b2b', x: 580, y: 230, w: 160, h: 50, label: 'Partner API', sub: 'B2B integrations' },
  ],
  edges: [
    { from: 'old', to: 'hist', side: 'h', y2: 78 },
    { from: 'hist', to: 'dw', side: 'v' },
    { from: 'dw', to: 'gate', side: 'v' },
    { from: 'gate', to: 'new', side: 'h', y1: 238, y2: 172, label: 'go-live' },
    { from: 'new', to: 'b2b', side: 'v' },
  ],
});

export default {
  slug: 'trust-accounting',
  year: '2022–23',
  earlier: true,
  title: 'A regulated trust-accounting platform, migrated agency by agency',
  short: 'Built a double-entry trust-accounting platform for 10+ agencies, 10,000+ properties and $2M a month in regulated funds, and moved live agencies onto it with no disruption.',
  lede: 'Australian real-estate agencies held tenants’ and landlords’ money in a legacy system with single-entry accounting and no reliable audit trail. I helped build its replacement from the ledger up, then led the team that took it to production and moved live agencies onto it while money kept moving.',
  status: 'Delivered',
  tone: 'butter',
  tags: ['FinTech', 'Migration', 'Team lead'],
  body: () => `
${facts([
  ['Role', 'Senior Software Engineer, leading a team of 3 developers and 2 QA · then Associate Technical Lead'],
  ['Company', 'Different Technologies · Australian real-estate FinTech, remote'],
  ['Timeline', 'Mar 2022 – Jul 2023'],
  ['Stack', 'Node.js · TypeScript · GraphQL · MongoDB · AWS serverless · React'],
])}
${nums([
  ['$2M', 'trust funds a month'],
  ['10,000+', 'properties across 10+ agencies'],
  ['200K', 'transactions a month'],
  ['−50%', 'manual reconciliation effort'],
], 'butter')}
<ul class="toc">
  <li><a href="#context">Context</a></li><li><a href="#architecture">Migration design</a></li><li><a href="#decisions">Key decisions</a></li>
  <li><a href="#timeline">Timeline</a></li><li><a href="#tradeoffs">Trade-offs</a></li><li><a href="#outcome">Outcome</a></li>
</ul>

${section('context', 'Context', `
<p>Trust accounting is regulated. Every dollar held for a landlord or tenant has to be traceable, and a wrong balance is a compliance problem, not a bug. The legacy system used single-entry accounting with no reliable audit trail.</p>
<p>The new platform was double-entry from day one, with ledgers, statements and audit trails built to the state’s real-estate standards. The hard part was getting live agencies onto it, each with years of history and money moving every day. One corrupted balance would have meant regulatory exposure and real losses for clients.</p>
`)}

${section('architecture', 'Migration design', `
${figure(arch, 'Each agency moved on its own: history first, then a parallel run, then a reconciliation gate before the new ledger became the source of truth.')}
`)}

${section('decisions', 'Key decisions', `
${decision('Agency by agency, never big bang',
  'We weighed a single cutover, running both systems indefinitely, and shadow writes with no switch of authority. Each agency moved on its own in a maintenance window, with a rollback path held open until validation passed.',
  'A longer migration overall.')}
${decision('Reconciliation as a gate, not a report',
  'Authority only moved to the new ledger once balances matched. That turned “we think it’s right” into a check that had to pass.',
  'A failed reconciliation delays that agency, by design.')}
${decision('Automate reconciliation and audit reporting in the product',
  'Reconciliation reports for every agency are generated daily and monthly by the platform instead of assembled by hand. That halved the finance team’s manual effort. A separate bank-reconciliation product cut the time spent matching inbound transactions by 75%.',
  'More logic in the core platform to test and keep correct.')}
${decision('Tests as a precondition for financial changes',
  'I helped introduce an integration test suite on the backend API covering about 80% of product workflows, and about 90% of new workflows from then on. Safety rules such as blocking overpayments on active leases went in with tests.',
  'Slower feature delivery at first.')}
`)}

${section('timeline', 'Timeline', `
<ul class="phases">
  <li><span class="when">2022</span><span><b>Senior engineer, leading a small team.</b> Bank reconciliation product, the trust-accounting reconciliation system, a supplier-invoice module, and the integration test suite.</span></li>
  <li><span class="when">2022–23</span><span><b>Payment gateway migration.</b> Led the team that moved the legacy payment gateway, which now processes over $2M in rent.</span></li>
  <li><span class="when">Mar–Jul 2023</span><span><b>Associate Technical Lead.</b> Led the trust-accounting platform: core ledgers, the parallel-run migration, automated audit reporting and the partner API.</span></li>
</ul>
`)}

${section('tradeoffs', 'Trade-offs', `
${lesson('Safety cost time',
  'Moving one agency at a time with a parallel run made every migration safe on its own. It also stretched the overall timeline, and every window needed careful coordination of writes to both systems.',
  'Automate the parity check and the switch earlier, so the safe path is also the fast one.')}
`)}

${section('outcome', 'Outcome', `
<ul>
  <li>10+ agencies and 10,000+ properties on the platform, migrated with <strong>no production disruption</strong> and balances reconciled.</li>
  <li><strong>Half the manual reconciliation effort</strong> removed through automation.</li>
  <li>A partner API let external property-management firms run their finances on the platform. This helped the company move from a B2C to a B2B2C model.</li>
  <li>Introduced grooming and estimation to keep the team’s load sustainable, and mentored junior developers.</li>
</ul>
`)}
`,
};
