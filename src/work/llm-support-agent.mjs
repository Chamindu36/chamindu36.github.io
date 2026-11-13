import { diagram, figure, nums, decision, facts, section } from '../lib.mjs';

const arch = diagram({
  w: 760, h: 360, title: 'LLM support agent',
  groups: [{ x: 360, y: 20, w: 390, h: 320, label: 'Read-only by construction' }],
  nodes: [
    { id: 'u1', x: 20, y: 60, w: 150, h: 50, label: 'Technical support', tone: 'rose' },
    { id: 'u2', x: 20, y: 150, w: 150, h: 50, label: 'Product support', tone: 'rose' },
    { id: 'u3', x: 20, y: 240, w: 150, h: 50, label: 'Employees', sub: 'chat and IDE' },
    { id: 'gw', x: 210, y: 120, w: 120, h: 110, label: 'Gateway', sub: 'personas\npermissions\nbudgets', tone: 'lav' },
    { id: 'cls', x: 390, y: 60, w: 160, h: 56, label: 'Intent router', sub: 'cheap classifier', tone: 'butter' },
    { id: 'llm', x: 580, y: 60, w: 150, h: 56, label: 'Small or large', sub: 'model', tone: 'butter' },
    { id: 'tools', x: 390, y: 160, w: 340, h: 56, label: '20 typed tools', sub: 'fixed queries, validated inputs', tone: 'mint' },
    { id: 'data', x: 390, y: 260, w: 340, h: 56, label: 'Pipeline data', sub: '5 stages · 100M+ documents' },
  ],
  edges: [
    { from: 'u1', to: 'gw', side: 'h', y2: 150 },
    { from: 'u2', to: 'gw', side: 'h' },
    { from: 'u3', to: 'gw', side: 'h', y2: 205 },
    { from: 'gw', to: 'cls', side: 'h', y1: 140, y2: 88 },
    { from: 'cls', to: 'llm' },
    { from: 'llm', to: 'tools', side: 'v', x1: 655, x2: 655, label: 'calls' , dx: 22},
    { from: 'tools', to: 'data', side: 'v', label: 'read only', dx: 34 },
  ],
});

export default {
  slug: 'llm-support-agent',
  year: '2026',
  title: 'An LLM support platform that can’t break production',
  short: 'A tool-calling agent that answers pipeline support questions without hand-written queries, read-only by design: the model calls typed tools and never writes a query.',
  lede: 'Answering one support question, like “why does this product show a different colour?”, took several manual queries across five pipeline stages and deep knowledge of the data model. I built an agent that does it safely, from proof of concept to production.',
  status: 'In production',
  tone: 'rose',
  tags: ['AI agents', 'Platform', 'Designer & builder'],
  body: () => `
${facts([
  ['Role', 'Designer and builder · decision recorded in an ADR'],
  ['Timeline', '2026 · proof of concept to production'],
  ['Users', 'The data-integration team, plus employees through their AI assistants'],
  ['Stack', 'Claude on Bedrock · AgentCore · MCP · Lambda · Terraform'],
])}
${nums([
  ['3–5', 'manual queries per question, before'],
  ['20', 'typed, read-only tools'],
  ['17/20', 'on the first benchmark'],
], 'rose')}
<ul class="toc">
  <li><a href="#context">Context</a></li><li><a href="#architecture">Architecture</a></li><li><a href="#decisions">Key decisions</a></li><li><a href="#outcome">Outcome</a></li>
</ul>

${section('context', 'Context', `
<p>Support questions about product data cross five pipeline stages, in collections with more than 100 million documents. Each answer took 3–5 hand-written queries and someone who knew the schema well. That made the few people who did a bottleneck.</p>
<p>The obvious shortcut, letting an LLM write database queries, was too risky to point at production.</p>
`)}

${section('architecture', 'Architecture', `
${figure(arch, 'Users reach the agent through a gateway that enforces their persona. The model can only call fixed, typed tools; it never sees the database directly.')}
`)}

${section('decisions', 'Key decisions', `
${decision('Read-only by construction, not by prompt',
  'The model never touches the database. It can only call a fixed set of 20 typed tools, each running a known query with validated inputs. Safety doesn’t depend on the model following instructions.',
  'Questions outside the tool set can’t be answered until a tool is added. That is a feature, but it means steady tool work.')}
${decision('Route by intent to a small or a large model',
  'A cheap classifier decides whether a question needs the large model. Simple lookups go to the small one, which keeps token cost down.',
  'One more component that can misroute, so its accuracy matters as much as the model’s.')}
${decision('Personas with their own permissions and budgets',
  'Technical support and product support get separate personas, each with isolated permissions and budget alarms, behind one gateway on a managed agent runtime.',
  'More configuration per persona, and per-persona limits to keep up to date.')}
${decision('Benchmark from day one',
  'A fixed set of real support questions scores every change. The first version answered 17 of 20.',
  'Benchmarks go stale; the question set has to grow with real usage.')}
`)}

${section('outcome', 'Outcome', `
<ul>
  <li>In production with the data-integration team.</li>
  <li>The same product data API is available to employees inside their AI assistants and IDE through MCP.</li>
</ul>
`)}
`,
};
