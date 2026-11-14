import { diagram, figure, nums, decision, lesson, facts, section } from '../lib.mjs';

const srcs = ['Helpdesk', 'Case management', 'Telephony', 'Workforce', 'Identity', 'HR'];
const arch = diagram({
  w: 760, h: 380, title: 'Central data lake',
  nodes: [
    ...srcs.map((l, i) => ({ id: 's' + i, x: 20, y: 20 + i * 58, w: 150, h: 44, label: l })),
    { id: 'etl', x: 230, y: 130, w: 140, h: 80, label: 'Ingestion', sub: 'per source\nstreams + batch', tone: 'sky' },
    { id: 'dlq', x: 230, y: 250, w: 140, h: 56, label: 'Dead-letter queue', sub: 'automatic recovery', tone: 'peach' },
    { id: 'lake', x: 420, y: 140, w: 140, h: 64, label: 'Data lake', sub: 'raw, kept', tone: 'mint' },
    { id: 'norm', x: 600, y: 80, w: 140, h: 64, label: 'Normalised', sub: 'one schema', tone: 'lav' },
    { id: 'bi', x: 600, y: 210, w: 140, h: 64, label: 'BI reports', sub: 'just queries', tone: 'butter' },
  ],
  edges: [
    ...srcs.map((_, i) => ({ from: 's' + i, to: 'etl', side: 'h', y2: 140 + i * 12 })),
    { from: 'etl', to: 'dlq', side: 'v', dashed: true, label: 'failures', dx: 30 },
    { from: 'etl', to: 'lake' },
    { from: 'lake', to: 'norm', side: 'h', y1: 160, y2: 112 },
    { from: 'norm', to: 'bi', side: 'v' },
  ],
});

export default {
  slug: 'data-lake',
  year: '2023–24',
  earlier: true,
  title: 'One data lake instead of point-to-point integrations',
  short: 'Led 13 engineers building a data lake that unified six SaaS platforms for a UK professional-services firm. BI reports went from hours to minutes.',
  lede: 'A UK professional-services firm ran its business across six SaaS platforms and made decisions from spreadsheet exports. As technical lead for a consultancy, I led the team that gave them one place to ask questions, and owned the AWS architecture behind it.',
  status: 'Delivered',
  tone: 'sky',
  tags: ['Data platform', 'AWS', 'Technical lead'],
  body: () => `
${facts([
  ['Role', 'Technical Lead · 13 engineers across software, data, QA and DevOps · 5 direct reports'],
  ['Company', 'Allion Technologies · client project, remote'],
  ['Timeline', 'Aug 2023 – Apr 2024'],
  ['Stack', 'Node.js · NestJS · Go · Python · AWS (Kinesis, Firehose, Glue, Step Functions, Lambda, SQS, DMS) · Parquet'],
])}
${nums([
  ['6', 'platforms unified'],
  ['13', 'engineers led'],
  ['hours → min', 'BI report generation'],
  ['0', 'downtime on the API migration'],
], 'sky')}
<ul class="toc">
  <li><a href="#context">Context</a></li><li><a href="#architecture">Architecture</a></li><li><a href="#decisions">Key decisions</a></li>
  <li><a href="#leading">Leading the team</a></li><li><a href="#tradeoffs">Trade-offs</a></li><li><a href="#outcome">Outcome</a></li>
</ul>

${section('context', 'Context', `
<p>The firm’s data sat in six tools: helpdesk, case management, telephony, workforce tracking, identity and HR. Reports were built by querying each tool’s API directly. That was already breaking with two sources, and each source had its own rate limits, authentication and schema changes.</p>
<p>At six sources, building every report against every system would have meant N×M integrations to maintain.</p>
`)}

${section('architecture', 'Architecture', `
${figure(arch, 'Each source is integrated once. Failed records go to a dead-letter queue and are retried automatically. Reports query one normalised schema and never call a source directly.')}
`)}

${section('decisions', 'Key decisions', `
${decision('Absorb the complexity once, in one integration layer',
  'We compared bespoke per-report integrations, webhooks into separate databases, an off-the-shelf integration platform, and central ETL into a lake. The lake turned N×M integrations into N+M: a new report is a query, and a new source never touches the reporting layer.',
  'More engineering up front, and an ETL to maintain whenever a source changes its schema.')}
${decision('Incremental sync with a full-refresh fallback',
  'Nightly batch jobs were replaced with incremental loads, with a full refresh for when a source misbehaves. That took report generation from hours to minutes.',
  'Two load paths to keep correct.')}
${decision('Recover automatically, trace everything',
  'A dead-letter queue catches failed records and retries them, so a bad payload never silently drops data. Serverless components have distributed tracing, and I wrote the disaster recovery plan and the guidelines for provisioning on AWS.',
  'More infrastructure to own for a small client team.')}
${decision('Local-first development for serverless',
  'I moved the team onto a framework for running and testing serverless functions locally, so bugs were caught before deployment rather than in the cloud.',
  'A learning curve for engineers new to it.')}
`)}

${section('leading', 'Leading the team', `
<ul>
  <li>Ran sprint planning, reviews, retrospectives and demos, and turned product owners’ requirements into architecture and sprint goals.</li>
  <li>Led PR reviews, design reviews and architecture discussions, and set the coding standards.</li>
  <li>Evaluated, mentored and coached five direct reports.</li>
  <li>Handled production support and unblocked infrastructure and data issues across teams.</li>
</ul>
`)}

${section('tradeoffs', 'Trade-offs', `
${lesson('A lake is an investment before it is a saving',
  'The first reports took longer to arrive than a quick per-report integration would have. Every schema change in a source also became a maintenance task for the ingestion layer.',
  'Put schema-change detection on each source from day one, so a broken feed is an alert, not a wrong report.')}
`)}

${section('outcome', 'Outcome', `
<ul>
  <li>Moved an on-premises warehouse to a cloud data lake on AWS.</li>
  <li>BI report generation went <strong>from hours to minutes</strong>, and on-demand analytics became possible for the first time.</li>
  <li>Migrated the client’s REST APIs and data to new implementations with <strong>zero downtime</strong>.</li>
  <li>New sources can be added with no change to the reporting layer.</li>
</ul>
`)}
`,
};
