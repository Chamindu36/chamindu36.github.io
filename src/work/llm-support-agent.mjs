import { diagram, figure, nums, decision, lesson, facts, section } from '../lib.mjs';

const arch = diagram({
  w: 760, h: 380, title: 'LLM support agent',
  groups: [{ x: 360, y: 20, w: 390, h: 340, label: 'Read-only by construction' }],
  nodes: [
    { id: 'u1', x: 20, y: 70, w: 150, h: 50, label: 'Support engineers', sub: 'chat', tone: 'rose' },
    { id: 'u3', x: 20, y: 230, w: 150, h: 50, label: 'Developers', sub: 'own IDE, signed proxy' },
    { id: 'api', x: 210, y: 70, w: 120, h: 80, label: 'Internal API', sub: 'owns sessions\nand chat history', tone: 'lav' },
    { id: 'rt', x: 390, y: 60, w: 160, h: 64, label: 'Agent runtime', sub: 'one isolated VM\nper session', tone: 'butter' },
    { id: 'llm', x: 580, y: 60, w: 150, h: 64, label: 'Model', sub: 'EU-hosted', tone: 'butter' },
    { id: 'gw', x: 390, y: 160, w: 340, h: 50, label: 'Tool gateway (MCP)', sub: 'signed calls only', tone: 'lav' },
    { id: 'tools', x: 390, y: 230, w: 340, h: 50, label: '27 typed tools in 7 groups', sub: 'one function per group', tone: 'mint' },
    { id: 'data', x: 390, y: 298, w: 340, h: 46, label: 'Pipeline data', sub: '5 stages · 100M+ documents' },
  ],
  edges: [
    { from: 'u1', to: 'api', side: 'h', y2: 95 },
    { from: 'api', to: 'rt', side: 'h', y1: 92, y2: 92 },
    { from: 'rt', to: 'llm' },
    { from: 'rt', to: 'gw', side: 'v', x1: 470, x2: 470 },
    { from: 'u3', to: 'gw', side: 'h', y2: 195, dashed: true },
    { from: 'gw', to: 'tools', side: 'v' },
    { from: 'tools', to: 'data', side: 'v', label: 'read only', dx: 52, dy: 4 },
  ],
});

export default {
  slug: 'llm-support-agent',
  year: '2026',
  title: 'An LLM support platform that can’t break production',
  short: 'A read-only tool-calling agent that cut ad-hoc support questions to engineers by 56% and gives every internal data ticket a first answer. The model calls typed tools and never writes a query.',
  lede: 'Answering one support question, like “why does this product show a different colour?”, took several manual queries across five pipeline stages and deep knowledge of the data model. I built an agent that does it safely, first as a proof of concept and then on a managed agent platform in production.',
  status: 'In production',
  tone: 'rose',
  tags: ['AI agents', 'Platform', 'Designer & builder'],
  body: () => `
${facts([
  ['Role', 'Designer and builder · decisions recorded in ADRs'],
  ['Timeline', '2026 · proof of concept, then migration to a managed agent platform'],
  ['Users', 'The data-integration team; the internal helpdesk; developers through their own AI tools'],
  ['Stack', 'Claude on Bedrock · AgentCore Runtime, Gateway and Memory · MCP · Lambda · DynamoDB · Terraform'],
])}
${nums([
  ['−56%', 'ad-hoc support questions to engineers'],
  ['30–45', 'chats a week with the technical-support agent'],
  ['27', 'typed, read-only tools in 7 groups'],
  ['17/20', 'on the first benchmark'],
], 'rose')}
<ul class="toc">
  <li><a href="#context">Context</a></li><li><a href="#options">Options</a></li><li><a href="#architecture">Architecture</a></li>
  <li><a href="#decisions">Key decisions</a></li><li><a href="#cost">Cost and safety controls</a></li><li><a href="#lessons">Trade-offs</a></li><li><a href="#outcome">Outcome</a></li>
</ul>

${section('context', 'Context', `
<p>Support questions about product data cross five pipeline stages, plus images, enrichment and rules, all in separate collections, some with more than 100 million documents. Each answer took 3–5 hand-written queries and someone who knew the schema well, which made those few people a bottleneck.</p>
`)}

${section('options', 'Options we weighed', `
<div class="tbl-wrap"><table>
  <thead><tr><th>Option</th><th>Verdict</th></tr></thead>
  <tbody>
    <tr><td>Rule-based query builder</td><td>Rejected: 50+ question shapes, and every new one needs code</td></tr>
    <tr><td>LLM writes database queries</td><td>Rejected: it can produce destructive or unindexed queries against production</td></tr>
    <tr><td>LLM calls typed tools</td><td>Chosen: the model picks tools; our code runs them</td></tr>
  </tbody>
</table></div>
`)}

${section('architecture', 'Architecture', `
${figure(arch, 'The model can only call typed tools through a signed gateway. Database credentials exist only inside the tool functions.')}
<p>The proof of concept ran the agent loop inside our own API. Moving it to a managed agent platform removed hundreds of lines of hand-maintained loop code, and added conversation memory, managed tracing and EU-region model hosting.</p>
`)}

${section('decisions', 'Key decisions', `
${decision('Read-only by construction, not by prompt',
  'The model never touches the database. It can only call typed tools, each running a known read query. Write helpers don’t exist in the tool layer, so no configuration or prompt can enable writes.',
  'A question outside the tool set can’t be answered until someone adds a tool.')}
${decision('Least privilege at every hop',
  'Four separate roles: the API may only invoke the agent; the agent may only call the model and the gateway; the gateway may only invoke the tool functions; only the tool functions hold the database secret. Each tool function also rejects tools outside its own group.',
  'More roles and permissions to keep in sync with the code.')}
${decision('Keep raw documents out of the model’s context',
  'Every tool strips the large attribute blobs and caps its results. Early on, raw documents pushed us into the token rate limit; projection fixed it and cut cost.',
  'The model sometimes needs a field we projected away, which shows up as a tool-gap request.')}
${decision('Keep the old endpoint as the rollback',
  'The new chat endpoint was added next to the original one, which stayed as a fallback. Rollback is pointing the caller back, with no feature flag needed.',
  'Two code paths until the old one is retired.')}
`)}

${section('cost', 'Cost and safety controls', `
<p>Model inference is the dominant cost, so the controls went in before the volume:</p>
<ul>
  <li><strong>A per-session token cap.</strong> It is checked before each turn and fails open, so a storage hiccup never drops an answer that has already been paid for.</li>
  <li><strong>A monthly model budget</strong> on a cost-allocation tag, with an optional kill switch.</li>
  <li><strong>Per-session usage</strong> recorded for visibility, never for enforcement.</li>
  <li><strong>Prompt-injection guard:</strong> the model ignores instructions in a message that ask it to change data or step outside its tools.</li>
</ul>
`)}

${section('lessons', 'Trade-offs I’m watching', `
${lesson('Every tool is exposed on every question',
  'The proof of concept used a cheap classifier to narrow the tools before the main model saw them. On the managed platform the model picks from all 27, so tool descriptions now decide routing accuracy.',
  'Bring narrowing back as a smarter pre-router once there is enough captured conversation data to train and test it.')}
${lesson('Latency is seconds, not milliseconds',
  'Answers take 10–45 seconds depending on how many tools a question needs. That is fine for support work, not for a synchronous UI without streaming.',
  'Stream partial answers before putting the agent behind any customer-facing screen.')}
`)}

${section('outcome', 'Outcome', `
<ul>
  <li><strong>Ad-hoc support questions to engineers dropped 56%.</strong> The technical-support agent now handles 30–45 chats a week.</li>
  <li><strong>Connected to the internal helpdesk:</strong> every internal data ticket gets a first response from the agent before a person picks it up.</li>
  <li>Developers query the same read-only tools from their own AI tools through a signed local proxy, with no database credentials on their laptops.</li>
</ul>
`)}
`,
};
