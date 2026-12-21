import { diagram, figure, nums, decision, lesson, facts, section } from '../lib.mjs';

const ARTICLE = 'https://cudakara.medium.com/one-agent-many-hats-persona-scoped-ai-assistants-on-aws-agentcore-9ae59f1cf27d';
const REPO = 'https://github.com/Chamindu36/agentcore-peronas-for-llm-chatbots';

const arch = diagram({
  w: 760, h: 330, title: 'Persona-scoped support agent',
  groups: [{ x: 360, y: 20, w: 390, h: 290, label: 'One persona · read-only by default' }],
  nodes: [
    { id: 'u1', x: 20, y: 70, w: 150, h: 50, label: 'Internal teams', sub: 'one persona each', tone: 'rose' },
    { id: 'api', x: 200, y: 62, w: 130, h: 66, label: 'Internal API', sub: 'auth · sessions', tone: 'lav' },
    { id: 'rt', x: 390, y: 60, w: 160, h: 64, label: 'Agent runtime', sub: 'prompt · hints · budget', tone: 'butter' },
    { id: 'llm', x: 580, y: 60, w: 150, h: 64, label: 'Model', sub: 'own inference profile', tone: 'butter' },
    { id: 'tools', x: 390, y: 160, w: 340, h: 56, label: 'Tool gateway (MCP)', sub: 'only this persona’s tools', tone: 'mint' },
    { id: 'data', x: 390, y: 244, w: 340, h: 50, label: 'Existing APIs and MCP servers', sub: 'never a database directly' },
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
  short: 'Persona-scoped AI assistants on a managed agent runtime. Questions reaching engineers dropped ~84%. The model calls read-only tools and never writes a query.',
  lede: 'Answering one support question, like “why does this product show a different colour?”, took several manual queries across many pipeline stages and a deep knowledge of the data model. I built an assistant that answers these questions safely, first as a stateless proof of concept, then as persona-scoped agents on AWS AgentCore, one deployment per team.',
  status: 'In production',
  tone: 'rose',
  tags: ['AI agents', 'Platform', 'Designer & builder'],
  body: () => `
${facts([
  ['Role', 'Designer and builder · decisions recorded in ADRs'],
  ['Timeline', '2026 · proof of concept, then a managed agent runtime'],
  ['Users', 'Internal support and operations teams, one persona each'],
  ['Stack', 'Python (Strands) · AWS AgentCore · Bedrock · MCP · VPC Lattice · Lambda · Terraform'],
])}
${nums([
  ['~84%', 'fewer questions reaching an engineer'],
  ['78.8%', 'right on a 500+ question test set, first run'],
  ['~5×', 'cheaper per question after prompt and tool tuning'],
  ['Hours', 'to add a new persona'],
], 'rose')}
<ul class="toc">
  <li><a href="#context">Context</a></li><li><a href="#options">Options</a></li><li><a href="#architecture">Architecture</a></li>
  <li><a href="#decisions">Key decisions</a></li><li><a href="#lessons">Trade-offs</a></li><li><a href="#outcome">Outcome</a></li><li><a href="#writeup">Write-up</a></li>
</ul>

${section('context', 'Context', `
<p>Support questions about product data cross many pipeline stages, some in collections with more than 100 million documents. Each answer took several hand-written queries and someone who knew the schema well, which made those few people a bottleneck. None of the questions were hard. Each one just cost an engineer a context switch.</p>
`)}

${section('options', 'Options we weighed', `
<div class="tbl-wrap"><table>
  <thead><tr><th>Option</th><th>Verdict</th></tr></thead>
  <tbody>
    <tr><td>Rule-based query builder</td><td>Rejected: too many question shapes, and every new one needs code</td></tr>
    <tr><td>LLM writes database queries</td><td>Rejected: it can produce destructive or expensive queries against production</td></tr>
    <tr><td>LLM calls typed tools</td><td>Chosen: the model picks the tools; deterministic code runs them</td></tr>
  </tbody>
</table></div>
`)}

${section('architecture', 'Architecture', `
${figure(arch, 'Every persona runs the same agent code with its own prompt, tool gateway, IAM role, inference profile, budget and hints file. The model never sees a credential or a database.')}
<p>The proof of concept was a stateless endpoint: a cheap intent classifier narrowed the tools, and simple questions went to a small model while multi-step ones went to a large one. It proved the idea and showed what was missing: memory, an agent loop, cost control and limits. Moving to a managed agent runtime gave us per-session isolation, conversation memory and tracing, and an open-source agent framework replaced 300+ lines of loop code with about 80 lines of configuration.</p>
`)}

${section('decisions', 'Key decisions', `
${decision('Read-only by construction, not by prompt',
  'The model can only call typed tools that wrap the APIs and MCP servers the company already trusts. Write operations are hidden by default, so no prompt can enable them. When a write is needed, exactly one operation is opened for exactly one persona.',
  'A question outside the tool set can’t be answered until someone adds a tool.')}
${decision('A persona is a deployment, not an if statement',
  'When a second team asked for the assistant, adding tools to one shared prompt and role was the obvious trap. Instead each persona gets its own runtime, gateway, IAM role and budget, from one Terraform module. Isolation by IAM beats isolation by code review.',
  'More resources per team. The module makes a new persona a few hours of work.')}
${decision('Own the agent loop instead of the fully managed harness',
  'Running our own agent on the managed runtime kept control over prompts, model routing and hard per-persona spend limits, while still getting sessions, memory and tracing for free.',
  'A small Python island in a TypeScript codebase, contained by a stable response envelope the backend depends on.')}
${decision('Hints, not facts',
  'What a team knows but the data doesn’t say lives in a small per-persona hints file, maintained by the domain owners and synced by CI. The agent adds up to three matching hints per turn, and a tool result always wins over a hint.',
  'Keyword matching holds for tens of hints; past a few hundred it needs vector search.')}
${decision('Cost controls before volume',
  'Each persona calls the model through its own tagged inference profile with its own monthly budget, and an optional kill switch can deny model access at 100%. One team’s spike can’t take another team down.',
  'A hard stop at budget cuts a persona off completely until someone reverts it, so it’s off by default.')}
`)}

${section('lessons', 'What I’d do differently', `
${lesson('Prototype on the managed runtime from day one',
  'Most of what the proof of concept lacked (the loop, sessions, tracing, cost control) was exactly what the runtime already offered.',
  'Start where you will end up, and keep the proof of concept for proving the idea, not the plumbing.')}
${lesson('Add a feedback signal immediately',
  'Without a thumbs-up or thumbs-down, a wrong answer is silent.',
  'Accuracy you can’t measure is accuracy you can’t improve. Capture it per turn from the first user.')}
${lesson('Tool descriptions decide routing',
  'Once the model picks from a full tool list, the quality of each description decides how accurately it routes, and every definition costs tokens on every turn.',
  'Keep a ceiling far below the gateway’s quota and scale sideways into sub-personas, with semantic tool search past a few dozen tools.')}
`)}

${section('outcome', 'Outcome', `
<ul>
  <li><strong>Questions reaching an engineer dropped by about 84%</strong>, and the teams using it gave good feedback.</li>
  <li>Cost per question fell about 5× within a few months, from tighter prompts and smaller tool results.</li>
  <li>Two personas in production; a new one is a Terraform entry plus authentication setup.</li>
</ul>
`)}

${section('writeup', 'Write-up', `
<div class="callout t-rose"><p>I wrote the full story, with Terraform and agent snippets, as <a href="${ARTICLE}"><strong>One Agent, Many Hats: Persona-Scoped AI Assistants on AWS AgentCore</strong></a>. Every snippet links to a <a href="${REPO}">companion repo</a> you can run offline.</p></div>
`)}
`,
};
