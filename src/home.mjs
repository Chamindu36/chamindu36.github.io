import { SITE } from './lib.mjs';

export function home(WORK) {
  const featured = WORK.filter((w) => !w.earlier);
  const earlier = WORK.filter((w) => w.earlier);

  const item = (w) => `<li><a class="work-item" href="work/${w.slug}/">
    <span class="yr">${w.year}</span>
    <h3>${w.title}</h3>
    <p>${w.short}</p>
    <span class="tags">${w.tags.map((t) => `<span class="pill t-${w.tone}">${t}</span>`).join('')}</span>
    <span class="go" aria-hidden="true">→</span>
  </a></li>`;

  return `
<section class="hero">
  <div>
    <span class="h-pill"><i></i>Amsterdam, Netherlands · work-authorised</span>
    <h1>Chamindu <span>Rathnaweera</span></h1>
    <p class="h-role"><strong>${SITE.role}</strong> · ${SITE.focus}</p>
    <p class="h-tag">I build and run the platforms that move product data at scale, and move them to new architectures without switching them off. Eight years across API management, FinTech and data platforms.</p>
    <div class="h-skills">
      <div class="h-skill t-mint"><b>System &amp; API design</b><span>APIs serving 400M+ requests a month</span></div>
      <div class="h-skill t-lav"><b>Data platforms</b><span>80M+ records a month through my pipeline</span></div>
      <div class="h-skill t-peach"><b>Live migrations</b><span>50M records moved, no big-bang cutover</span></div>
      <div class="h-skill t-sky"><b>AWS &amp; Terraform</b><span>Solutions Architect Professional</span></div>
    </div>
    <div class="h-ctas">
      <a class="btn solid" href="#work">View my work ↓</a>
      <a class="btn" href="#contact">Get in touch →</a>
    </div>
  </div>
  <div class="h-photo"><img src="assets/profile.jpg" alt="Chamindu Rathnaweera" width="380" height="380" /></div>
</section>

<h2 class="h-sec" id="work">Case studies <small>2026 at Fashion Cloud</small></h2>
<ul class="work-list">${featured.map(item).join('')}</ul>

<h2 class="h-sec">Earlier <small>2022 – 2024</small></h2>
<ul class="work-list">${earlier.map(item).join('')}</ul>

<h2 class="h-sec">Also shipped in 2026</h2>
<ul class="mini-list">
  <li><span class="yr">2026</span><span><strong>AI product enrichment.</strong> Idempotent enrichment runs with per-brand rollout; cut the payload sent to the AI vendor by 95–97%.</span></li>
  <li><span class="yr">2026</span><span><strong>AI image detection.</strong> Provenance flags on every product image, for EU AI-transparency rules.</span></li>
  <li><span class="yr">2026</span><span><strong>Architecture fitness functions.</strong> Dependency rules enforced in CI, with a ratchet: existing violations baselined, new ones blocked.</span></li>
</ul>

<h2 class="h-sec" id="decisions">Decisions I'd make again</h2>
<ol class="dec-list t-lav">
  <li><strong>Orchestrate, don't choreograph.</strong><span>One orchestrator that knows every run beats a chain of services reacting to events. </span><a href="work/live-migration/#decisions">Live migration →</a></li>
  <li><strong>Run old and new side by side, with a switch per customer.</strong><span>Parity checks before go-live, and a way back that is one switch. </span><a href="work/live-migration/#decisions">Live migration →</a></li>
  <li><strong>Do the hardest customers first, by hand.</strong><span>Then turn the boring path into a tool, and only then automate it. </span><a href="work/live-migration/#decisions">Live migration →</a></li>
  <li><strong>Let an LLM call tools, never write queries.</strong><span>Read-only by construction, not by prompt. </span><a href="work/llm-support-agent/#decisions">Support agent →</a></li>
  <li><strong>Make an AI persona a deployment, not an if statement.</strong><span>Its own prompt, tools, role and budget. Isolation by IAM beats isolation by code review. </span><a href="work/llm-support-agent/#decisions">Support agent →</a></li>
  <li><strong>Build the replacement next to the old API.</strong><span>Existing clients see no change; new clients move when it pays off for them. </span><a href="work/content-api/#decisions">Content API →</a></li>
</ol>

<h2 class="h-sec">Kind words</h2>
<div class="quotes">
  <blockquote class="quote"><p>“The expectations set for Chamindu and his team were huge, however through several cycles of design, development and testing they were able to deliver the most faultless software project I have ever been involved with.”</p><footer><b>Paul Nees</b> · Finance · Property · Technology</footer></blockquote>
  <blockquote class="quote"><p>“Chamindu demonstrated exemplary leadership by successfully leading a team in designing, building, and implementing a Trust Accounting system handling $2M/month across 10,000+ properties. His automation reduced manual efforts by 50% and ensured compliance with financial regulations.”</p><footer><b>Haritha Wickremasinghe</b> · Technical Lead · Consultant</footer></blockquote>
  <blockquote class="quote"><p>“When Chamindu is responsible for any activity he gives it his wholehearted attention and energy.”</p><footer><b>Dr. Dilini Thushara Kulawansa</b> · Academic · Researcher</footer></blockquote>
</div>

<h2 class="h-sec" id="about">About</h2>
<div class="about">
  <ol class="timeline" style="margin:0 0 28px">
    <li><b>2018</b>Started in R&amp;D at <em>WSO2</em>, working on API management.</li>
    <li><b>2022</b>Built a regulated <em>trust-accounting platform</em> for Australian real estate.</li>
    <li><b>2023</b>Technical lead for a <em>13-engineer data platform</em> team.</li>
    <li><b>2024</b>Joined <em>Fashion Cloud</em>. Staff Engineer since 2026, owning the product data domain.</li>
  </ol>
  <p>I started in R&amp;D at WSO2 on API management, moved into regulated FinTech, then data platforms. The common thread is <strong>systems other people depend on, changed while they keep running</strong>. I write decisions down, I treat cost as a design input, and I'd rather ship a boring migration than an exciting outage.</p>
  <p>Outside work: calisthenics (still chasing the front lever) and anime.</p>
  <dl class="kv">
    <div><dt>Stack</dt><dd>TypeScript · Node.js · Python · Go · Java</dd></div>
    <div><dt>Data</dt><dd>Dagster · batch and event-driven pipelines · MongoDB · PostgreSQL</dd></div>
    <div><dt>Cloud</dt><dd>AWS (ECS, Lambda, Kinesis, S3, SQS) · Terraform · CI/CD · Datadog</dd></div>
    <div><dt>AI</dt><dd>Tool-calling agents · Bedrock · MCP · AI-assisted delivery</dd></div>
    <div><dt>Certified</dt><dd>AWS Solutions Architect Professional, plus three more AWS · WSO2 API Manager</dd></div>
    <div><dt>Education</dt><dd>BSc (Hons) IT, University of Moratuwa · 2nd highest GPA in faculty</dd></div>
  </dl>
</div>

<h2 class="h-sec" id="writing">Writing</h2>
<ul class="mini-list">
  <li><span class="yr">2026</span><span><a href="https://cudakara.medium.com/two-days-to-five-hours-rebuilding-a-product-data-etl-without-breaking-production-3d77f49efa4c"><strong>Two days to five hours: rebuilding a product-data ETL without breaking production</strong></a>. How we moved 600+ pipelines off a legacy importer on a live system: two speed limits, one chunking rule, and the safety rails that let AI agents finish the long tail.</span></li>
  <li><span class="yr">2026</span><span><a href="https://cudakara.medium.com/one-agent-many-hats-persona-scoped-ai-assistants-on-aws-agentcore-9ae59f1cf27d"><strong>One agent, many hats: persona-scoped AI assistants on AWS AgentCore</strong></a>. One agent deployed once per team, read-only by default, with a budget per persona. Questions reaching engineers dropped ~84%. <a href="https://github.com/Chamindu36/agentcore-peronas-for-llm-chatbots">Companion repo</a>.</span></li>
  <li><span class="yr">Medium</span><span><a href="https://cudakara.medium.com/code-and-component-structure-in-practice-bridging-design-principles-with-real-world-b66b8728df26">Code and component structure in practice</a></span></li>
  <li><span class="yr">Medium</span><span><a href="https://medium.com/@cudakara/solace-broker-integration-with-wso2-api-manager-4f72410c5cba">Solace broker integration with WSO2 API Manager</a></span></li>
  <li><span class="yr">Medium</span><span><a href="https://medium.com/@cudakara/wonder-how-far-the-wso2-api-manager-can-go-with-okta-d12e2e4881d4">How far can WSO2 API Manager go with Okta?</a></span></li>
</ul>

<h2 class="h-sec" id="contact">Contact</h2>
<p class="about"><span style="color:var(--muted)">Open to conversations about backend, platform and data architecture.</span></p>
<div class="contact">
  <span class="email-box"><a href="mailto:${SITE.email}">${SITE.email}</a><button type="button" class="copy" data-copy="${SITE.email}">Copy</button></span>
  <a class="btn" href="${SITE.linkedin}">LinkedIn</a>
  <a class="btn" href="${SITE.github}">GitHub</a>
  <a class="btn" href="${SITE.medium}">Medium</a>
</div>
`;
}
