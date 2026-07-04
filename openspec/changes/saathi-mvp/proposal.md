## Why

SBI's YONO 2.0 faces 40–60% onboarding drop-off, ~30% dormant accounts, and a 3.3★ Play Store rating driven by vernacular gaps, login/KYC friction, and fraud anxiety. Meanwhile, RBI's FREE-AI framework (Aug 2025) now explicitly requires auditability, human-in-loop for monetary actions, and data localization — making generic LLM chatbots non-compliant. SBI's 50cr+ semi-urban and rural customer base needs a **vernacular, audit-by-design, multi-agent copilot** that acquires, adopts, and protects — not a chatbot.

SAATHI is the winning archetype: a 6-agent LangGraph crew embedded in YONO 2.0 that solves all three hackathon tracks (Acquisition, Adoption, Engagement) in one product, with visible RBI FREE-AI + DPDP compliance on every screen.

## What Changes

- Build a **6-agent LangGraph crew** (Greeter, Onboarding, Need-Sensing, Explainer, Guardian, Handoff) with checkpoint-based state persistence and human-in-loop interrupt capability
- Implement an **MCP tool gateway** brokering access to SBI Core (mock), Account Aggregator/Sahamati (mock), DigiLocker (mock), CKYC (mock), NPCI UPI (mock), OTP gateway, Bhashini ASR/TTS, and append-only audit log
- Create a **FastAPI backend** with ~20 endpoints covering auth, onboarding, agent invocation, consent management, audit queries, and demo utilities
- Build a **Next.js demo frontend** with vernacular chat panel, LangGraph trace visualization, audit log overlay, compliance checklist, and KPI dashboard
- Establish **15+ PostgreSQL models** (customer, kyc, account, consent, audit_log, agent_thread, transaction, fraud_signal, product_recommendation, etc.) with pgvector for semantic memory
- Add **Sarvam-1/Bhashini vernacular integration** for ASR (voice→text), TTS (text→voice), and language detection across 12 Indian languages
- Create **mock banking APIs** for all external systems (DigiLocker, CKYC, AA, SBI Core, NPCI UPI) with configurable success/failure modes for demo edge cases
- Wire **Temporal** for durable money-state workflows (fraud holds, multi-hour cooling periods)
- Deliver **3 demo journeys** at 5 minutes: (1) vernacular onboarding, (2) product discovery + scam intercept, (3) audit log + compliance overlay

## Capabilities

### New Capabilities
- `onboarding`: End-to-end digital onboarding via DigiLocker→CKYC→VKYC→Account creation, with resume-on-drop via LangGraph checkpoints
- `greeter`: Language detection (12 Indian languages), intent classification (onboard/transact/inquire/complain/scam-report), and agent routing
- `guardian`: Pre-transaction risk scoring, scam pattern detection (LLM + signal DB), RBI policy enforcement, and human-in-loop interrupt
- `needs-sensing`: AA-consented cashflow analysis → product eligibility and recommendation
- `explainer`: Vernacular RAG over SBI product documents with citations and confidence display
- `handoff`: Context-summarized escalation to RM/branch with full agent trace
- `mcp-gateway`: Standardized, tokenized, audited tool layer wrapping all external system calls
- `auth`: JWT + OTP + biometric authentication for YONO integration
- `consent`: DPDP-compliant consent artifact management (versioned, purpose-bound, revocable)
- `audit`: Append-only audit log with reason codes, SHA256 chain, and LangGraph checkpoint integration
- `vernacular`: Sarvam-1/Bhashini ASR, TTS, and language detection pipeline
- `mock-banking-apis`: Configurable mock implementations for SBI Core, AA, DigiLocker, CKYC, NPCI UPI
- `demo-ux`: Frontend demo shell with chat panel, trace DAG, audit overlay, compliance checklist, KPI dashboard

### Modified Capabilities
None — this is a greenfield build.

## Impact

- **New services**: `agents/` (LangGraph workflows as standalone service), `mcp-server/` (MCP tool server), `temporal/` (durable workflows)
- **Significant expansion**: `backend/` (15+ models, 20+ routes, 10+ services), `frontend/` (20+ components, 3 demo pages)
- **Docker Compose**: adds 3 new services (agents, mcp-server, temporal) + existing postgres, backend, frontend
- **New dependencies**: langgraph, langchain, temporalio, pydantic, sarvam-ai, bhashini-client, mcp-sdk
- **Mock infrastructure**: 8 mock banking APIs with seeding scripts
- **Compliance layer**: consent artifacts, audit trail, reason codes, kill-switch, model card
- **Cost target**: <₹0.40 per active session via on-prem Llama-3.3-70B + Sarvam-1
