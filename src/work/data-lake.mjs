import { diagram, figure, nums, decision, facts, section } from '../lib.mjs';

const srcs = ['Helpdesk', 'Case management', 'Telephony', 'Workforce', 'Identity', 'HR'];
const arch = diagram({
  w: 760, h: 380, title: 'Central data lake',
  nodes: [
    ...srcs.map((l, i) => ({ id: 's' + i, x: 20, y: 20 + i * 58, w: 150, h: 44, label: l })),
    { id: 'etl', x: 230, y: 150, w: 140, h: 64, label: 'ETL per source', sub: 'incremental sync', tone: 'sky' },
    { id: 'lake', x: 420, y: 150, w: 140, h: 64, label: 'Data lake', sub: 'raw, kept', tone: 'mint' },
    { id: 'norm', x: 600, y: 90, w: 140, h: 64, label: 'Normalised', sub: 'one schema', tone: 'lav' },
    { id: 'bi', x: 600, y: 216, w: 140, h: 64, label: 'BI reports', sub: 'just queries', tone: 'butter' },
  ],
  edges: [
    ...srcs.map((_, i) => ({ from: 's' + i, to: 'etl', side: 'h', y2: 160 + i * 9 })),
    { from: 'etl', to: 'lake' },
    { from: 'lake', to: 'norm', side: 'h', y1: 170, y2: 122 },
    { from: 'norm', to: 'bi', side: 'v' },
  ],
});

export default {
  slug: 'data-lake',
  year: '2023–24',
  earlier: true,
  title: 'One data lake instead of point-to-point integrations',
  short: 'Led 13 engineers building a data lake that unified six SaaS platforms for a UK conveyancing firm. BI reports went from hours to minutes.',
  lede: 'A UK conveyancing firm ran its business across six SaaS platforms and made decisions from spreadsheet exports. I was technical lead for the team that gave them one place to ask questions.',
  status: 'Delivered',
  tone: 'sky',
  tags: ['Data platform', 'AWS', 'Technical lead'],
  body: () => `
${facts([
  ['Role', 'Technical Lead · 13 engineers across software, data, QA and DevOps'],
  ['Company', 'Allion Technologies · client project, remote'],
  ['Timeline', 'Aug 2023 – May 2024'],
  ['Stack', 'Node.js · NestJS · AWS · MySQL · MongoDB'],
])}
${nums([
  ['6', 'platforms unified'],
  ['13', 'engineers led'],
  ['hours → min', 'BI report generation'],
], 'sky')}
<ul class="toc">
  <li><a href="#context">Context</a></li><li><a href="#architecture">Architecture</a></li><li><a href="#decisions">Key decisions</a></li><li><a href="#outcome">Outcome</a></li>
</ul>

${section('context', 'Context', `
<p>The firm’s data sat in six tools: helpdesk, case management, telephony, workforce tracking, identity and HR. Reports were built by querying each tool’s API directly. That was already breaking with two sources, and each source had its own rate limits, authentication and schema changes.</p>
<p>At six sources, building every report against every system would have meant N×M integrations to maintain.</p>
`)}

${section('architecture', 'Architecture', `
${figure(arch, 'Each source is integrated once. Reports query one normalised schema and never call a source directly.')}
`)}

${section('decisions', 'Key decisions', `
${decision('Absorb the complexity once, in one integration layer',
  'We compared bespoke per-report integrations, webhooks into separate databases, an off-the-shelf integration platform and a central ETL into a lake. The lake turned N×M integrations into N+M: a new report is a query, and a new source never touches the reporting layer.',
  'More engineering up front, and an ETL to maintain whenever a source changes its schema.')}
${decision('Incremental sync with a full-refresh fallback',
  'Nightly batch jobs were replaced with incremental loads, plus a full refresh for when a source misbehaves. That is what took report generation from hours to minutes.',
  'Two load paths to keep correct.')}
${decision('Keep raw data, normalise on top',
  'Raw data is kept in the lake and a normalised layer sits on top, so history stays queryable and a schema mistake can be fixed by reprocessing, not re-extracting.',
  'Extra storage, and two layers to explain to report authors.')}
`)}

${section('outcome', 'Outcome', `
<ul>
  <li>Moved an on-premises warehouse to a cloud data lake on AWS.</li>
  <li>BI report generation went <strong>from hours to minutes</strong>, and on-demand analytics became possible for the first time.</li>
  <li>New sources can be added with no change to the reporting layer.</li>
</ul>
`)}
`,
};
