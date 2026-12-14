# BUZZMELD: what screeners say they look for, and how to write toward it

Agent-facing style guide. Use it when writing resume bullets, summaries, cover notes or form
answers aimed at a specific kind of role. It collects (1) what companies said outright, in
rejection emails, about the profile they screen for, and (2) the traits that AI Engineer and
AI FDE postings ask for, restated so you can write copy that shows them.

Sources: rejection emails in `build/emails/nos/` (Dec 2026), and the live job-listing pages
(Ashby, Teamtailor, Greenhouse, company careers sites) for the AI roles in
`logs/applied/applications.md`, fetched 2026-12-14. Etlia's listing had closed, so its section
uses the rejection email only. §3.6 adds about 25 AI Engineer / FDE postings from outside the tracked
list (EU and US, Oct–Dec 2026) to show what the wider market repeats. Quoted phrases are the companies' words. The rest
is a summary.

**Ground rule (from `agents/job-applications.md`):** reframe real experience; don't invent
employers, titles, dates, degrees, certifications, numbers or tools. A trait is shown with a
concrete thing that happened, not by saying the adjective. "Owned X from prototype to production"
needs an X.

---

## How to use this doc

1. Find the role archetype below (§3). Read its **search image**: the picture the hiring manager
   has in mind before they open a resume.
2. Pick 3–5 traits from that archetype. For each, find a real fact about the candidate (see
   §5, evidence bank) that shows it.
3. Write each bullet as **verb + what was built + for whom/why + the result or proof**. Put the
   strongest word first: readers scan the first 2–3 words of each line (F-pattern).
4. Use the posting's own nouns once each (e.g. "evals", "tool calling", "RAG", "forward
   deployed") in real context. Don't stack them into a keyword list.
5. Check against §4 (anti-patterns) before shipping.

---

## 1. Engineering (generic): what screeners told us

### Ashby (product engineering): stated rejection reasons
The most explicit list we have. Treat it as a checklist for any product-engineering resume:

- **Tenure > 2 years somewhere.** They want someone who "experienced the consequences of their
  decisions" and iterated. *Write:* show a feature or system you lived with after launch: what you
  changed because of how it was used.
- **Not only consulting/agency.** They read agency work as low ownership. *Write:* stress product
  decisions you made and users you served, not "delivered for client".
- **Fast-paced early-stage startup experience.** *Write:* name early-stage contexts ("joined as one
  of the first engineers") and shipping speed.
- **Specific individual contributions.** Vague verbs like "achieved performance improvements"
  are rejected outright. *Write:* say what *you* built and how, in one concrete clause.
- **Breadth: "wear many hats".** Generalists who do "a bit of design, a bit of infrastructure,
  improve DevEx, track metrics". A resume that reads as only frontend (or only backend) loses.
  *Write:* make sure each role shows at least one non-core hat (infra, design, metrics, DevEx).

### Wolt: stated likely reasons
- A required work location. Make location and work rights unmissable in the header.
- Specific skills from the posting that weren't found in the CV. Mirror the posting's terms.
- Seniority mismatch.
- Experience in a specific domain or industry.

### Futurice: location
Rejected because they believed the candidate was **based outside Finland** ("unable to proceed
with hiring candidates who are based outside of Finland, including those within the EU/EEA").
The resume had a +49 phone number and no city. **Always print "Helsinki, Finland" in the
header.** Finnish employers filter on it.

### Codento (Senior AI Engineer): the skills list from the rejection
- Broad hands-on software development, with systems delivered to production (Python or TypeScript).
- **Daily hands-on use of AI coding agents (e.g. Claude Code) on real work.**
- Developer-tool security basics: secrets handling, commit guardrails.
- Has built something with an LLM API "beyond a demo".
- Can diagnose a problem and **write the fix up clearly** so others can find it later.
- Willing and able to **train developers and run workshops**.
- Strong practical experience with a major cloud (GCP focus; strong Azure/AWS accepted).
- Understands the consulting/service business; works well with many stakeholders.
- Clear English; Finnish/Norwegian/Swedish preferred.

### Etlia (Lead AI Engineer, via Ilmiö): the stated bar
- Has "designed, built and taken AI or agentic solutions **into production in client
  environments**".
- Extensive consultative, client-facing work, "from identifying where AI creates value to owning
  solutions end to end".
- Priority to people who built AI solutions **on cloud and data platforms**.

### Eficode (Lead AI Consultant): the stated reason
"In this role, you will bring the technical credibility to the sales meeting and **prior pre-sales experience is
important**." Advisory/consulting AI roles screen on pre-sales. The candidate has said no to pre-sales
(`logs/particulars.md`). Don't imply it; deprioritise consulting roles that lead with pre-sales.

### Generic engineering vocabulary that recurs
ownership end to end · shipped to production · fast iteration · product judgment · user-focused ·
pragmatic ("separate cool from useful") · quality, maintainability, security · observability ·
clear written communication · works with non-technical people · fast learner, comfortable with
unknowns · takes over and runs systems others built · documents so others can run it.

---

## 2. Reading the screen (resume mechanics that matter)

Evidence-based points (Ladders eye-tracking 2012/2018; Jobscan 2025; recruiter surveys 2026):

- First pass is **~6–8 seconds**, mostly spent on: name, current title + company + dates,
  previous title + company + dates, education. Make these findable in one sweep: bold, same
  position on every entry, dates right-aligned.
- **Single column, clear section headings, bold role lines, bulleted accomplishments** held
  attention. Multi-column layouts, dense paragraphs and little white space lost it.
- Resumes whose **headline title matches the posting** got far more interviews. Put the target
  title (e.g. "AI Engineer") under the name.
- A **2–3 line summary** works only if it names the target role and the strongest evidence. A
  summary you could have written without reading the posting is wasted space.
- Hiring managers say they spot AI-written resumes by unnatural phrasing, repetition and inflated
  vague claims. Write plainly, vary sentence shapes, prefer nouns the reader can check.
- ATS keyword search is mostly a recruiter-side database search, and hard knockouts are
  usually form questions (work rights, degree, location). Keywords belong **in context** in bullets.
  A short grouped skills block is fine. A 40-term keyword dump is not.

---

## 3. AI Engineer / AI FDE archetypes

Read from these postings: Codento Senior AI Engineer, QuTwo AI Engineer, Ruby Labs Senior AI
Engineer, Truvio AI Engineer, Mastra AI Engineer, Brillian AI Engineer, Siili AI Forward Deployed
Engineer, WhiteTech FDE / AI Solutions Engineer, Etlia Lead AI Engineer, Eficode Lead AI
Consultant, Solita AI Full-Stack Developer, Modirum Technical AI Engineer, Wonderful AI Enablement Engineer, Frends AI
Integration Engineer, Sofigate AI Agent Engineer, Hoxhunt GTM AI Engineer, Aiven GTM AI
Engineer. (VAELLA Vision AI is a computer-vision/deep-learning role, a different archetype; not used.)

### 3.0 Traits shared by almost all of them

| Trait | What the screener is checking | How copy shows it |
|---|---|---|
| **Production, not demos** | Has an LLM feature or agent run for real users or real workflows, and kept it running. ("beyond a demo", "not just demos that look good in a slide deck") | Name who used it and what it did. Mention running it after launch: monitoring, failures fixed, iterations. |
| **Verifies before trusting** | Treats model output as unproven: evals, test sets, review points, guardrails. ("you do not ship on vibes", "verifies before trusting") | Describe the checking mechanism concretely: dry runs, test datasets, judge/scoring, human review gates, screenshots, assertions. |
| **Agent mechanics fluency** | Knows tool/function calling, structured outputs (JSON schema, Zod), multi-step workflows, retrieval (RAG, embeddings, vector DBs), context design. Has an honest view of where they break. | Use these terms in bullets about real systems, and say one failure mode handled (retries, fallbacks, schema repair, human hand-off). |
| **AI-native daily workflow** | Uses coding agents (Claude Code, Cursor, Codex) for real work, beyond chat. Writes skills/MCP/tooling for agents. | "Work daily with Claude Code; build the scripts, skills and checks the agent runs with." |
| **End-to-end ownership** | Takes a problem from understanding the workflow → design → build → evals → production → iteration. | Bullets that span the whole arc, not one slice. |
| **Business judgment** | Picks problems by impact, can explain trade-offs (accuracy vs cost vs latency) to non-engineers. | Tie work to a business outcome: who saved time, what sales could demo, what adoption looked like. |
| **Works with non-technical people** | PMs, sellers, consultants, finance teams, customer success. Gets them to adopt the tool. | Name the non-technical users and that they adopted or praised it. |
| **Teaches / enables** | Workshops, onboarding, pairing, playbooks, docs that let others run it. | Mentoring, knowledge sharing, docs, internal talks, unblocking teams. |
| **Full-stack + cloud base** | Python and/or TypeScript; APIs; containers; one cloud done properly; CI/CD. | A compact skills block plus one infra clause per relevant role. |
| **Learns fast, pragmatic** | GenAI moves fast; stays current without chasing hype. | Show range across domains and a quick pick-up of new stacks. |
| **Runs what it ships** | Owns the agent after launch: tracing, per-agent quality/cost/latency, reviewing live outputs, turning failures into test cases. (Market-wide; see §3.6) | "Reviewed real runs, turned each failure into a fix or a check." Say what was watched after launch. |
| **Starts from the workflow, not the tool** | Maps how the work is actually done before building; knows when a rule, a process change or plain code beats an agent. | "Mapped how X actually worked with the people doing it" / "kept deterministic steps in code, used the model only for …". |
| **Bounded autonomy** | Guardrails and permissions in code, not in the prompt; approval points; human hand-off; least privilege; log every decision. | Name the hard limit and who approves: "stop flag", "never guesses personal answers", "human confirms before submit". |

### 3.1 Product AI Engineer (inside a product company)
*Ruby Labs, Truvio, Mastra, Brillian (partly), QuTwo.*
Search image: a strong product engineer who owns the **AI layer** of a product and is
accountable for **quality, cost and reliability** of LLM features after release.
- Prompt systems with injected context; structured outputs with validation and repair loops.
- Evaluation pipelines: test datasets (incl. synthetic), LLM-as-a-judge, metrics that drive
  accuracy/cost/latency decisions; release on benchmarks, not intuition.
- Observability: tracing chains, finding cost/latency/context bottlenecks.
- Model selection via gateways, fallbacks, rate limits.
- Domain patience: learns how users (e.g. finance teams) work, designs **human review points**.
- Mastra-specific: tools that help developers **understand agent traces and evaluate agent
  behaviour**. Moves between experiments, benchmarks and product code. Requirements are only
  three: shipped agents to production, "tuned and tweaked them to improve accuracy", and
  benchmarked against existing or self-built datasets.
- QuTwo adds seniority signals: leads cross-functional work, deep code/architecture reviews,
  levels up teams, "humble learner".

Write toward: "owned", "evaluated", "traced", "release gate", "human-in-the-loop", "accuracy,
cost and latency", "after launch".

### 3.2 AI Forward Deployed Engineer / AI Solutions / AI consultant
*Siili, WhiteTech, Etlia, Codento, Eficode, Brillian, Modirum, Solita.*
Search image: an engineer who is **credible in front of customers**, can **turn a vague business
need into a working AI solution in the customer's environment**, and stays close to the code.
- Discovery: understands business processes, finds what is worth automating.
- Builds fast prototypes, tests them with users, iterates on feedback.
- Integrates with existing systems, data and infra (cloud or on-prem). Respects enterprise
  constraints: data quality, governance, security, compliance.
- Pilot → production ownership on 1–2 accounts at a time. Feeds field learnings back to
  the product and into reusable patterns.
- Often expects workshops/training and pre-sales help.
- Cloud specifics vary: GCP (Codento), Azure AI/ML + Azure OpenAI + AI Search + Foundry and
  ML fundamentals such as drift monitoring (Modirum), Azure/AWS/Databricks/Snowflake (Siili),
  AWS Bedrock / Google AI / LangChain / MCP / AI Foundry (Solita).
- Eficode leans advisory: AI-readiness assessments, roadmaps, ROI talk, pre-sales proposals, POCs
  with client teams. It accepts "deep in either architecture or advisory, pragmatic in the other".
- Solita is the plain version: 5+ years full-stack (Java/TS/C#/Python), **agentic coding
  assistants in daily work**, "consultative mindset", "bridge software development and AI".

Write toward: "worked directly with customers/users", "turned requirements into", "prototype
in days, iterated with users", "integrated with", "handed over with docs", "made sales/CS
successful".

### 3.3 AI Enablement Engineer
*Wonderful, Codento (partly), Frends (partly), Hoxhunt team context.*
Search image: a hands-on AI engineer who **teaches by building**: runs workshops, onboards
engineers, writes playbooks and certification paths, and keeps doing real delivery.
- Makes complex things clear for mixed technical and business audiences.
- Measures whether the training worked. Aim is people becoming **self-sufficient**.

Write toward: mentoring, onboarding, knowledge sharing, internal docs/talks, "so teams could
ship without me", "unblocked".

### 3.4 AI Integration / AI Agent Engineer
*Frends, Sofigate.*
Search image: backend/integration developer who builds **agent tooling** (skills, scripts,
prompts, tests, MCP) that consultants and customers use. Comfortable with APIs, data formats,
messaging, and reading unfamiliar code fast.
- Owns tooling quality: regression tests, versioning, release notes.
- Tracks estimates against actuals. Turns project failures into tooling fixes.
- Sofigate: Copilot/Google/OpenAI agent platforms, Azure, MCP integrations. Open to earlier-career.

Write toward: "built the tooling others use", "MCP", "agent skills", "regression tests for
prompts/agents", "APIs and data pipelines".

### 3.5 GTM AI Engineer (revenue-side)
*Hoxhunt, Aiven.*
Search image: someone who can **find where the revenue engine leaks** and build agents
that sellers actually use. Commercial judgment counts as much as depth in AI building.
- Agents in production with an owner's quality bar: define "good", review outputs, catch wrong
  answers, answer for **quality, cost and permissions**. Person-in-the-loop where customers,
  prices or pay are affected.
- Works with sales data (CRM/Salesforce, usage data), defines metrics, ranks accounts.
- **Takes over a system someone else built** and runs it, or documents one so another team can.
- **Gets non-technical users (sellers) to adopt** what was built. Delivers in their tools
  (Slack, Salesforce).
- Hoxhunt's phrasing is worth reusing in spirit: "value first, not tool first" (sometimes the
  answer is a process change or a rule, not an agent); "fix the workflow rather than the single
  record"; "success is adoption and a result you can measure, not a demo"; show "something you
  built with AI that automated part of your own work" and explain how you check the output is right.
- Hoxhunt wants ~2–5 years in RevOps/sales ops and a CRM data-model grasp. A pure engineer is a
  stretch there.

Write toward: "sales used it in demos", "adopted by", "took over and ran", "business metrics",
"pipeline/retention".

---

### 3.6 Market-wide signals (postings outside the tracked list)

Read 2026-12-14 via Keenable from employer pages and a16z/aggregator mirrors: Superbo, Félix
(Senior AI Engineer, Agentic Systems), MVF, HelloFresh (Staff ML/AI), Tiber Lake, INFUSE, Hilbert,
SDG Group, Endava, Mondia, BHSG, Caterpillar, Compound Law (Berlin), Advania (Stockholm), Redpine
(Stockholm), bunch (Berlin), Resonance (Berlin), Mistral (Applied AI / FDE), OpenAI (Applied AI,
FDE), Databricks (AI FDE), ServiceNow (FDE), SAP (FDE), Verizon (FDE), Murphy (FDE, Berlin), Lio
(FDE), Kong (FDE), Zyter (FDE), Phylo (FDE).

What the wider market adds to, or stresses more than, the tracked list:

- **Ownership after launch is the main dividing line.** "Run what you ship" (MVF). "Supported and
  evaluated them after launch" (Superbo). "At least one … capability you took end to end and still
  owned once it was live" (bunch). "Review live conversations every week, find what went wrong
  and ship the fixes" (Tiber Lake). "Turn production failures into test cases" (Hilbert).
  *Write:* every AI bullet should say what happened after first release.
- **Evals as engineering, not a buzzword.** Golden sets, regression gates in CI, trajectory-level
  correctness for multi-step agents, task success, faithfulness, latency and cost, human review
  where correctness is non-negotiable. "Define measurable quality criteria and build evaluation
  sets before features are released" (Advania). "Tell the difference between a model that improved
  and a benchmark that got easier" (bunch). *Write:* name the check, the data it ran on, and what it gated.
- **Start from the workflow; push back on agents.** "Sit with the operators, map how the work is
  actually done … not the process as documented" (MVF). "Push back when something doesn't need an
  agent" (INFUSE). "When a simpler approach does the job better" (Redpine). *Write:* show one
  decision where you chose plain code, a rule or a UI over a model.
- **Autonomy in steps, with limits enforced in code.** Recommend → act with approval → act alone;
  "permissions and guardrails in the code, not the prompt"; log context, choice and whether a
  person accepted or overrode it (MVF). Scoped permissions, approval points, least privilege,
  stopping conditions, escalation, human hand-offs (BHSG). Source citations showing the exact
  evidence behind each output (Zyter). *Write:* describe the gate and the hand-off.
- **Context engineering vocabulary.** Tool contracts, memory, state and checkpointing, idempotent
  external calls, retries, recovery paths, loop and cost controls, model routing and provider
  fallback, prompt and model versioning, LLM gateways. MCP shows up in most 2026 postings
  (building MCP servers, scoping tool access, identity through tool calls: Kong, INFUSE, Superbo).
- **AI-native means supervising the agent.** "Coding agents do most of your typing. You know how
  to brief them, check their work, and stand behind what ships" (Redpine). "You drive the tool,
  verify its output and catch its mistakes" (INFUSE). Claude Code is often named as the default.
  Mondia asks for 6+ months of it. *Write:* "brief, verify, stand behind" beats "use AI tools".
- **Data safety.** PII anonymisation, EU data residency, prompt-injection defence, EU AI Act,
  OWASP Top 10 for LLM Applications (Superbo, Tiber Lake, Advania, bunch).
- **FDE specifics.** Own the customer outcome through go-live *and after* (Murphy, Lio). "Not a
  demo. Not a proof of concept that quietly dies" (Kong). Each deployment "should leave behind
  patterns, tools and tests that make the next one faster" (Murphy); "built for one customer,
  live at many" (Lio). Hand over so the customer team can run and extend it (Kong).
  Reference implementations and playbooks (ServiceNow, SAP, Verizon).
- **Seniority signals.** Mentoring others "on writing solid code around non-deterministic outputs"
  (Félix). RFCs/ADRs, code and architecture reviews (HelloFresh). A PhD/MSc counts in favour
  (Advania, Mistral).
- **Show something built.** Resonance asks for GitHub and "a short note about an AI system you
  are proud to have shipped and its impact". Hoxhunt runs a "builder interview". A concrete
  project section with a link earns its space.
- **Common hard filters to watch for** (often unmet here): LLM fine-tuning with PyTorch/HF (Mistral,
  Databricks, Advania senior), native German/French for FDE (Murphy), US-only locations,
  LangGraph production experience named as a must (SDG, Félix).

Verbs and nouns that recur (use them about real work): own, ship, run, evaluate, trace, gate,
golden set, regression, hand-off, escalate, scope, map the workflow, guardrail, permission,
recover, fallback, route, cost per task, adoption, handover, playbook, reference implementation.

## 4. Anti-patterns (each cost us a screen or is flagged by recruiters)

- Vague outcomes: "significant business impact", "improved performance", "empowered teams".
  Name the mechanism and the beneficiary instead.
- Keyword walls (40+ comma-separated terms). Group into 4–5 labelled rows at most.
- Generic summary bullets ("strong proponent of rapid prototyping"). The summary must name the
  target role and evidence.
- Missing location / ambiguous country (Futurice).
- Frontend-only framing for AI or product roles (Ashby breadth reason). Every role should show
  one hat beyond the core.
- AI bullets that stop at "built". The market screens on what happened after launch (§3.6).
- Calling everything an agent. Postings reward knowing when not to use one.
- "Interest in" / "familiar with" AI. Postings want "built", "shipped", "ran", "evaluated".
- Claiming production LLM apps for paying customers when the work was personal or internal.
  State the real scope ("used for real submissions", "internal") and let the rigour carry it.

---

## 5. Evidence bank (real facts about the candidate, mapped to traits)

Use these. Don't extend them with invented numbers or tools.

| Fact (source: user, `content/`, `logs/particulars.md`) | Traits it can show |
|---|---|
| Built an end-to-end agentic job-application pipeline: Claude Code + Keenable web-search API + Playwright driving real Chrome; finds and verifies roles on ATS boards, tailors a LaTeX resume and rebuilds/checks it fits one page, drafts notes, fills forms; headless dry runs with screenshot review and issue lists before submit; confirms success from post-submit page; never guesses personal/legal answers (asks once, stores); human handles CAPTCHAs; one-per-company policy, stop flag, de-dup lessons; used for 60+ real submissions. Failures seen and fixed: success pages with unexpected wording (stricter detection), false "Required" alarms, several roles queued at one company (one-per-company rule + stop flag added). | Production-ish agent, verification/evals, human-in-the-loop, browser automation, AI-native workflow, ownership, honest failure analysis |
| Hands-on retrieval over embeddings with vector/graph DBs (particulars). | RAG |
| Uses LLM/agentic systems daily in Python and TypeScript; works AI-native with coding agents. | AI-native workflow |
| Ultimate.ai (conversational AI / customer-service automation; acquired by Zendesk, 2024): among the first few engineering hires; built a substantial part of the product UI; automation UI + business-insight dashboards; sole FE engineer on each project; widely praised by PM and Customer Success; sales used the visuals to demo business impact; teams used the tools to train chatbots (pre-ChatGPT). | Early-stage, ownership, conversational-AI domain, human-in-the-loop training tooling, business impact, non-technical users, breadth |
| Cloudera (enterprise data platform): launched UIs for new cloud products; PM, sales and managers very happy: easy, fast, immediate business value; quickly promoted; build automation, reusable data-bound components, evangelised practices across teams, admin tools for distributed computing. | Shipped to production, time-to-value, data platforms, cross-team enablement, promotion = trust |
| ResearchGate: design systems engineering; brought systems thinking into engineering to support the design team; worked with design leadership + Frontend Core; enabled designers and engineers to experiment at scale. | Platform thinking, building tools others use, cross-functional, breadth (design) |
| Vivy (digital health): platform engineering; unblocked teams; improved dev infra and knowledge sharing; led end-to-end migration of product features; well liked by colleagues, informal mentor to junior and peer developers. | Enablement/teaching, taking over systems others built, DevEx, seniority |
| University of Helsinki, doctoral researcher in CS (2023–): containerised full-stack apps on cloud Kubernetes; large-scale data-intensive digital-humanities projects. | Cloud/K8s, data pipelines, research rigour |
| Education: PhD CS (in progress, Helsinki); MSc ICT Innovation (TU Berlin); MSc Tech HCI & Design (Aalto); BSc Linguistics (Macquarie), exchange in Psychology (Jyväskylä). | Linguistics/NLP grounding, HCI = human-AI interaction, research |
| Languages: English (native/C2), German; basic Finnish. Based in Helsinki; German citizen (EU), so work rights across the EU. | Knockouts, consulting roles |

Things the candidate has said **no** to (don't imply them): Go, Terraform in production,
distributed model training, formal team lead/people management, pre-sales, commercial fintech,
LLM apps in production for external customers (personal/internal only), n8n workflows.
