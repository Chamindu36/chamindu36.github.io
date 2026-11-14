import { diagram, figure, nums, decision, lesson, facts, section } from '../lib.mjs';

const arch = diagram({
  w: 760, h: 330, title: 'LLM support agent',
  groups: [{ x: 360, y: 20, w: 390, h: 290, label: 'Read-only by construction' }],
  nodes: [
    { id: 'u1', x: 20, y: 70, w: 150, h: 50, label: 'Support engineers', tone: 'rose' },
    { id: 'api', x: 200, y: 62, w: 130, h: 66, label: 'Internal API', sub: 'sessions', tone: 'lav' },
    { id: 'rt', x: 390, y: 60, w: 160, h: 64, label: 'Agent runtime', sub: 'managed, per session', tone: 'butter' },
    { id: 'llm', x: 580, y: 60, w: 150, h: 64, label: 'Model', tone: 'butter' },
    { id: 'tools', x: 390, y: 160, w: 340, h: 56, label: 'Typed tools', sub: 'fixed, read-only queries', tone: 'mint' },
    { id: 'data', x: 390, y: 244, w: 340, h: 50, label: 'Pipeline data', sub: 'many stages · 100M+ documents' },
  ],
  edges: [
    { from: 'u1', to: 'api', side: 'h', y2: 95 },
    { from: 'api', to: 'rt', side: 'h', y1: 92, y2: 92 },
    { from: 'rt', to: 'llm' },
    { from: 'rt', to: 'tools', side: 'v', x1: 470, x2: 470 },
    { from: 'tools', to: 'data', side: 'v', label: 'read only', dx: 52, dy: 4 },
  ],
});

export default {
  slug: 'llm-support-agent',
  year: '2026',
  title: 'An LLM support platform that can’t break production',
  short: 'A read-only tool-calling agent that cut ad-hoc support questions to engineers by 56%. The model calls typed tools and never writes a query.',
  lede: 'Answering one support question, like “why does this product show a different colour?”, took several manual queries across many pipeline stages and a deep knowledge of the data model. I built an agent that answers these questions safely: first as a proof of concept, then on a managed agent platform in production.',
  status: 'In production',
  tone: 'rose',
  tags: ['AI agents', 'Platform', 'Designer & builder'],
  body: () => `
${facts([
  ['Role', 'Designer and builder · decisions recorded in ADRs'],
  ['Timeline', '2026 · proof of concept, then a managed platform'],
  ['Users', 'Internal support engineers'],
  ['Stack', 'LLM tool calling · MCP · AWS managed agent runtime · Lambda · Terraform'],
])}
${nums([
  ['−56%', 'ad-hoc support questions to engineers'],
  ['30–45', 'chats a week'],
  ['17/20', 'on the first benchmark'],
], 'rose')}
<ul class="toc">
  <li><a href="#context">Context</a></li><li><a href="#options">Options</a></li><li><a href="#architecture">Architecture</a></li>
  <li><a href="#decisions">Key decisions</a></li><li><a href="#lessons">Trade-offs</a></li><li><a href="#outcome">Outcome</a></li>
</ul>

${section('context', 'Context', `
<p>Support questions about product data cross many pipeline stages, some in collections with more than 100 million documents. Each answer took several hand-written queries and someone who knew the schema well, which made those few people a bottleneck.</p>
`)}

${section('options', 'Options we weighed', `
<div class="tbl-wrap"><table>
  <thead><tr><th>Option</th><th>Verdict</th></tr></thead>
  <tbody>
    <tr><td>Rule-based query builder</td><td>Rejected: too many question shapes, and every new one needs code</td></tr>
    <tr><td>LLM writes database queries</td><td>Rejected: it can produce destructive or expensive queries against production</td></tr>
    <tr><td>LLM calls typed tools</td><td>Chosen: the model picks the tools; our code runs them</td></tr>
  </tbody>
</table></div>
`)}

${section('architecture', 'Architecture', `
${figure(arch, 'The model can only call typed, read-only tools. It never sees the database or its credentials.')}
<p>The proof of concept ran the agent loop inside our own API. Moving to a managed agent platform removed hundreds of lines of hand-maintained loop code, and added conversation memory and managed tracing.</p>
`)}

${section('decisions', 'Key decisions', `
${decision('Read-only by construction, not by prompt',
  'The model can only call typed tools, each running a known read query. Write operations don’t exist in the tool layer, so no configuration or prompt can enable them.',
  'A question outside the tool set can’t be answered until someone adds a tool.')}
${decision('Least privilege between every component',
  'Each part of the system can only call the next one it needs, and only the tool layer can reach the data.',
  'More permissions to keep in sync with the code.')}
${decision('Keep raw documents out of the model’s context',
  'Every tool trims its results and caps their size. That kept us under token rate limits and cut cost.',
  'The model sometimes needs a field we trimmed, which shows up as a request for a new tool.')}
${decision('Keep the old endpoint as the rollback',
  'The new version was added next to the original, which stayed as a fallback. Rolling back means pointing the caller back, with no flag needed.',
  'Two code paths until the old one is retired.')}
${decision('Cost controls before volume',
  'A per-session token cap and a monthly model budget went in before the agent was rolled out, so the worst case is bounded rather than discovered.',
  'A capped session can be cut off mid-investigation.')}
`)}

${section('lessons', 'Trade-offs I’m watching', `
${lesson('Tool descriptions now decide routing',
  'The proof of concept narrowed the tools with a cheap classifier before the main model saw them. On the managed platform the model picks from all of them, so the quality of each tool’s description decides how accurately it routes.',
  'Bring narrowing back as a smarter pre-router once there is enough real conversation data to test it against.')}
${lesson('Latency is seconds, not milliseconds',
  'Answers take tens of seconds, depending on how many tools a question needs. That’s fine for support work, not for a synchronous screen.',
  'Stream partial answers before putting the agent behind any customer-facing screen.')}
`)}

${section('outcome', 'Outcome', `
<ul>
  <li><strong>Ad-hoc support questions to engineers dropped 56%.</strong> The agent now handles 30–45 chats a week.</li>
  <li>Internal data questions get a first answer from the agent before a person picks them up.</li>
</ul>
`)}
`,
};
