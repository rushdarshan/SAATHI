## Context

SAATHI is built on top of an existing scaffold (Next.js + FastAPI + LangGraph stubs + PostgreSQL) that has zero business logic — only health/ping endpoints, empty model layers, and stubbed agent workflows. The hackathon deadline is September 2026 but MVP must be demo-ready in 30 days. The system must demonstrate 3 complete banker-acceptable journeys with visible RBI FREE-AI compliance, vernacular voice, agent trace visualization, and human-in-loop gating.

The prime constraint: **no PII leaves Indian data centers**. All LLM inference runs on-prem (simulated via local Llama/Sarvam), and all external system calls are mocked with configurable success/failure modes.

## Goals / Non-Goals

**Goals:**
- 6 LangGraph agents with checkpoint-resume + human-in-loop interrupts
- MCP-structured tool gateway wrapping all external system calls
- Full demo frontend with chat, trace, audit, and compliance overlay
- 15+ PostgreSQL models covering the banking domain
- Vernacular voice pipeline (ASR → LLM → TTS) in Hindi + Hinglish
- 3 scripted demo journeys, each <2 min, reproducible on demand
- Append-only audit log with reason codes
- DPDP consent artifact management

**Non-Goals:**
- Production-hardened security (no real HSM, no production KMS)
- Real SBI/AA/DigiLocker integration (mocked for demo)
- Full 12-language coverage (MVP: Hindi + Hinglish + English)
- Load handling beyond 10k concurrent simulated users
- SEBI RIA-compliant investment advice (explicitly excluded)
- Mobile app delivery (MVP runs in browser targeting YONO Webview)

## Decisions

### Decision 1: LangGraph over CrewAI or AutoGen
LangGraph's stateful graph model maps directly to regulated banking workflows. Its built-in checkpoint/interrupt mechanism is the only framework-native way to implement RBI's human-in-loop requirement without polling hacks. CrewAI's role-based model is faster for demo scripting but lacks audit determinism. AutoGen lacks audit trails entirely.

### Decision 2: Agents as a standalone FastAPI service (not embedded in backend)
Agent workflows can outlive HTTP request cycles (LangGraph interrupts pause for hours). Running agents in the same process as API routes would block workers. The agents service exposes its own `/agent/*` endpoints; the backend calls these asynchronously. This also lets agents scale independently — important when a single user session spawns 3–6 agent hops.

### Decision 3: MCP-structured tool wrappers (in-process, not a separate server)
Full MCP server protocol adds a network hop and serialization layer. For MVP, each agent tool is a callable class with the same MCP contract (schema-validated I/O, audit hook, consent check). The interface mirrors MCP so swapping to a true MCP server in Week 3 requires no agent code changes. This is gated by `MCP_ACTIVE=false` in env — flip to `true` to deploy the external server.

### Decision 4: LangGraph checkpoints for state (Temporal deferred)
LangGraph's built-in Postgres checkpointer handles session persistence and resume without Temporal's deployment complexity. Temporal would add value for multi-hour workflows (24h cooling holds, delayed fraud release) but adds a service to deploy and learn. Temporal is in the architecture but gated behind a feature flag for post-MVP. The state schema is designed so Temporal can take over checkpointing without migration.

### Decision 5: Sarvam-1 for ASR/TTS, Llama-3.3-70B for reasoning
Sarvam-1 (4B params) runs on a single GPU for voice tasks. Llama-3.3-70B handles reasoning on a separate node. Both can run on-prem. For the MVP, both are mocked: ASR is a simulated voice→text endpoint with latency budget of 800ms, TTS is a text→audio endpoint at 600ms, and Llama is replaced by a local Llama-3.2-8B or GPT-4o-mini call gated behind `LLM_PROVIDER=local` (no PII in prompts). Real on-prem inference is the Week 4 hardening target.

### Decision 6: Append-only audit log with SHA256 chain
Every agent node execution and every MCP tool call writes to `audit_log` with a SHA256 of the row content chained to the previous row's hash. This gives tamper-evidence without a blockchain. The hash chain root is computed daily and logged to a separate `audit_merkle_root` table. For the demo, we display the audit log as a scrollable overlay with reason codes highlighted.

### Decision 7: pgvector for two distinct use cases
- **Product embeddings**: SBI product docs chunked and embedded (1536-dim) for the Explainer agent's RAG
- **Agentic memory**: Previous conversation embeddings for the Greeter to recognize returning users and their last intent
These are separate vector collections with separate indexes (IVFFlat for product RAG, HNSW for memory recall).

### Decision 8: Consent artifacts as versioned JSON stored in SQL
DPDP requires consent to be specific, revocable, and auditable. Each consent is a JSON artifact with: `consent_id`, `customer_id`, `purpose`, `data_elements`, `valid_from`, `valid_until`, `status` (active/revoked/expired), `hash`. The hash is signed with a demo key for tamper evidence. The frontend shows an explicit consent modal before any agent action that accesses PII.

### Decision 9: Mock layer with tri-state responses
Every external integration (DigiLocker, CKYC, AA, SBI Core, NPCI UPI, OTP, Bhashini) wraps a mock provider with three modes: `success`, `failure`, `timeout`. The demo script seeds specific mock states per journey. This lets us demonstrate (a) happy path, (b) graceful degradation on failure, and (c) edge case recovery without touching real APIs.

### Decision 10: Frontend demo architecture
The frontend is not a production app — it's a demo shell with three views:
1. **Chat panel**: Left side, vernacular voice/text input + agent responses. Shows thinking indicator during agent hops.
2. **Trace DAG**: Right sidebar, real-time LangGraph node execution visualization with color-coded node states (pending→running→done/error/interrupted).
3. **Audit overlay**: Bottom drawer, scrollable append-only log with reason codes + compliance badges.
4. **Compliance checklist**: Floating badge showing RBI FREE-AI checkmarks that fill as the demo progresses.

The demo deliberately shows the compliance layer as a *visible feature*, not infrastructure — judges score this.

## Risks / Trade-offs

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| LLM hallucinates account number or amount | Medium | Critical | Structured tool outputs enforce schema on all ₹ fields; Guardian node validates before any action materializes |
| Sarvam/Bhashini accuracy on rural Hindi/Bhojpuri | High | High | Fallback to text Hinglish input; voice confidence threshold — below 70% prompts user to re-speak or type |
| AA sandbox mock doesn't match real AA behavior | Medium | High | Mock returns synthetic but realistic cashflow data; architecture isolates mock behind `INTEGRATION_PROVIDER` flag — real swap requires no flow changes |
| 30-day timeline slips | High | Medium | P0 tasks must lock by Day 21; P1-P2 are demo-enhancement only. Demo must work with just P0 — even if it's scripted |
| Judge asks "where does the LLM run?" | High | High | Prepared answer: "MVP uses local Llama-3.2-8B; production target is on-prem Llama-3.3-70B on SBI's H100 cluster. No PII leaves India." |
| Agent orchestration latency exceeds 3s | Medium | High | ASR streamed (800ms), LLM streaming (1.2s first token), TTS streamed (600ms). UI shows token-by-token for perceived speed. Temporal not in critical path for MVP |
| Prompt injection via AA cashflow data | Low | Critical | AA JSON consumed through schema-validated Pydantic models only; never concatenated into prompt strings |
| "Not enough AI" perception by judges | Medium | Medium | Demo opens with vernacular voice ASR→LLM→TTS loop (visible AI); shows code-mixed Hinglish reasoning; agent refuses risky action live |

## Migration Plan

Phase 1 — Core Skeleton (Week 1):
1. Create directory structure for new services (agents/, mcp-server/, temporal/)
2. Port existing LangGraph stubs to 6-agent architecture with router
3. Define all DB models and run initial migration
4. Implement MCP tool wrappers with mock providers
5. Create FastAPI route stubs for all endpoints
6. Build docker-compose with all services
7. Create frontend demo shell with chat panel + trace sidebar

Phase 2 — Two Working Flows (Week 2):
1. Implement Onboarding Agent: DigiLocker→CKYC→VKYC→Account with checkpoint resume
2. Implement Guardian Agent: risk scoring → scam check → policy → block/allow/interrupt
3. Wire consent flow + audit logging
4. Frontend: audit overlay + compliance checklist + consent modal
5. Script demo journey 1 (onboarding) and journey 3 (audit)

Phase 3 — Vernacular + Demo Polish (Week 3):
1. Implement Sarvam/Bhashini ASR→TTS pipeline
2. Hindi + Hinglish code-mixed demo
3. Implement Explainer Agent: product RAG
4. Frontend: trace DAG visualization + KPI dashboard
5. Script demo journey 2 (product discovery + scam intercept)
6. Rehearse full 5-minute demo

Phase 4 — Edge Cases + Hardening (Week 4):
1. Load test (10k concurrent with k6)
2. Edge case: network failure → agent resume
3. Edge case: partial KYC drop → SMS resume link
4. Kill-switch demonstration
5. Model card generation
6. Final demo script freeze + rehearsal

Rollback: Each Phase ends with a tag. If Phase N+1 fails, `git checkout tags/phase-N` restores a working demo state.

## Open Questions

1. Should the Explainer Agent's product RAG use static pre-computed embeddings (simpler, faster) or live retrieval from pgvector (more demo-wowing)? Decision: live retrieval for the demo, but pre-seed the 3 demo products' embeddings so retrieval is deterministic.

2. What specific SBI products should be in the demo RAG corpus? Proposal: Savings Account, Home Loan, Personal Loan, PPF, SBI Life Insurance — the 5 products most relevant to SBI's cross-sell strategy.

3. Should the demo use real Bhashini ASR or a simulated voice→text pipeline? Decision: simulated with a realistic latency model. Real Bhashini API requires network access and has variable quality — too risky for a live demo. Show a recording of real Bhashini in the pitch deck.

4. Temporal: include in MVP or defer to Week 4? Decision: defer. No MVP flow requires >5 minute delays. Add Temporal only if a 24h cooling-period demo is essential.
