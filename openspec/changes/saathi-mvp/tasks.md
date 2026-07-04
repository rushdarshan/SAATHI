## 1. Project Structure & Build System

- [x] 1.1 Create directory structure for new services: `mcp-server/`, `temporal/`, expand `agents/` with node/tool/workflow subdirectories
- [x] 1.2 Add new service packages to Docker Compose: agents, mcp-server, temporal
- [x] 1.3 Add dependencies to `backend/pyproject.toml`: temporalio, mcp-sdk-client
- [x] 1.4 Add dependencies to `agents/pyproject.toml`: temporalio, mcp-sdk-client, sarvam-ai-client
- [x] 1.5 Create `mcp-server/pyproject.toml` with FastAPI, pydantic, httpx
- [x] 1.6 Create `temporalio/pyproject.toml` with temporalio sdk
- [x] 1.7 Update dockerfiles for new services
- [x] 1.8 Create `.env.example` additions for MCP, Temporal, Sarvam/Bhashini config

## 2. Database Models (Backend)

- [x] 2.1 Create `customer` model: id, name, phone, email, aadhaar_hash, pan, language_pref, created_at, updated_at
- [x] 2.2 Create `kyc_record` model: id, customer_id, digilocker_ref, ckyc_ref, vkyc_status, vkyc_officer_id, completed_at
- [x] 2.3 Create `account` model: id, customer_id, account_number, account_type, status, balance, opened_at
- [x] 2.4 Create `consent_artifact` model: id, customer_id, consent_version, purpose, data_elements, valid_from, valid_until, status, signed_hash
- [x] 2.5 Create `agent_thread` model: id, customer_id, agent_name, thread_id, state JSONB, checkpoints JSONB, created_at, completed_at
- [x] 2.6 Create `audit_log` model: id, timestamp, event_type, agent_name, node_name, customer_id, action_taken, reason_code, risk_score, consent_id, thread_id, checksum, prev_checksum
- [x] 2.7 Create `transaction` model: id, customer_id, account_id, type, amount, payee, status, risk_score, guardian_decision, human_approval_ref, audit_ref
- [x] 2.8 Create `fraud_signal` model: id, customer_id, transaction_id, signal_type, severity, signal_detail, detected_by_agent, created_at
- [x] 2.9 Create `product_recommendation` model with pgvector embedding column: id, product_name, description_embedding, category, eligibility_rules
- [ ] 2.10 Run initial Alembic migration for all models
- [x] 2.11 Register pgvector extension in migration

## 3. Backend API Routes

- [x] 3.1 Create auth routes: POST /auth/otp/send, POST /auth/otp/verify, POST /auth/refresh
- [x] 3.2 Create onboarding routes: POST /onboarding/start, GET /onboarding/status/{thread_id}, POST /onboarding/resume/{thread_id}
- [x] 3.3 Create agent routes: POST /agent/invoke, GET /agent/status/{thread_id}, GET /agent/trace/{thread_id}
- [x] 3.4 Create consent routes: POST /consent/create, GET /consent/{id}, POST /consent/{id}/revoke, GET /consent/customer/{customer_id}
- [x] 3.5 Create audit routes: GET /audit/recent, GET /audit/thread/{thread_id}, GET /audit/verify-chain
- [x] 3.6 Create mock data routes: POST /mock/config (set mock mode), GET /mock/status, POST /mock/reset
- [x] 3.7 Create demo routes: POST /demo/journey/{journey_id}, GET /demo/kpi
- [x] 3.8 Create product routes: GET /products, GET /products/{id}, POST /products/query (RAG search)
- [x] 3.9 Add JWT middleware to protected routes

## 4. MCP Tool Gateway

- [x] 4.1 Create MCP server skeleton with FastAPI: POST /mcp/tool/{name}, GET /mcp/health
- [x] 4.2 Implement tool schema validation using Pydantic models for all tools
- [x] 4.3 Implement consent check middleware before PII-accessing tool calls
- [x] 4.4 Implement audit hook that logs every tool call
- [x] 4.5 Implement mock DigiLocker tool: fetch_digilocker(aadhaar_hash, consent_token)
- [x] 4.6 Implement mock CKYC tool: register_ckyc(kyc_docs), check_ckyc(aadhaar)
- [x] 4.7 Implement mock AA tool: fetch_aa_fip(consent_token, period_months)
- [x] 4.8 Implement mock SBI Core tool: create_account(profile, kyc_ref), get_balance(account_number)
- [x] 4.9 Implement mock NPCI UPI tool: activate_upi(account_number), check_upi_status(account_number)
- [x] 4.10 Implement mock OTP gateway: send_otp(phone, purpose), verify_otp(session_id, otp)
- [x] 4.11 Implement mock Bhashini tool: transcribe(audio_bytes, language), synthesize(text, language), detect_language(text)

## 5. Agent Workflows (LangGraph)

- [x] 5.1 Define all agent state TypedDicts with reducer patterns
- [x] 5.2 Implement Greeter workflow: language_detect node, intent_classify node, route node
- [x] 5.3 Implement Greeter's returning-user recognition (check existing active threads)
- [x] 5.4 Implement Onboarding workflow: check_existing → digilocker_pull → ckyc_register → vkyc_session → account_create
- [x] 5.5 Implement Onboarding checkpoint resume logic (load thread, replay from last incomplete node)
- [x] 5.6 Implement Guardian workflow: parse_intent → risk_score → scam_check → policy_check → decision
- [x] 5.7 Implement Guardian risk scoring engine (thresholds, velocity, new beneficiary detection)
- [x] 5.8 Implement Guardian scam pattern LLM classifier with few-shot examples
- [x] 5.9 Implement Guardian human-in-loop interrupt and resume
- [x] 5.10 Implement Guardian kill-switch check on every node
- [ ] 5.11 Implement Need-Sensing workflow: consent_request → aa_fetch → cashflow_analysis → recommendation
- [ ] 5.12 Implement Explainer workflow: embed_query → pgvector_search → format_response_with_citations
- [ ] 5.13 Implement Handoff workflow: summarize_context → assign_target → notify
- [x] 5.14 Implement Agent Router: receives dispatch from Greeter, loads correct workflow, returns thread reference
- [x] 5.15 Wire Postgres checkpointer to all workflows (LangGraph Checkpointer)
- [x] 5.16 Create agent service entry point (FastAPI + background worker)

## 6. Vernacular Pipeline

- [ ] 6.1 Create vernacular service module in backend: ASR wrapper, TTS wrapper, language detection
- [ ] 6.2 Implement simulated ASR: audio blob → text (mock with env-configurable latency)
- [ ] 6.3 Implement simulated TTS: text → audio bytes (mock with env-configurable latency)
- [ ] 6.4 Implement language detection: text → ISO code + confidence (rule-based + LLM fallback)
- [ ] 6.5 Create Hinglish normalization utility (Romanized Hindi → normalized intent)
- [ ] 6.6 Create Hindi/English prompt templates for Greeter and Explainer agents

## 7. Frontend Demo Application

- [x] 7.1 Create application shell with layout (chat panel + trace sidebar + audit drawer)
- [ ] 7.2 Create chat panel component with message bubbles, language indicator, streaming text, voice input button
- [ ] 7.3 Create voice input component (mic button, recording indicator, audio visualization)
- [ ] 7.4 Create trace DAG component (node states, animated edges, execution time badges)
- [ ] 7.5 Create audit log overlay component (scrollable, color-coded, reason code highlighting)
- [ ] 7.6 Create consent modal component (purpose, data elements, accept/deny, version display)
- [x] 7.7 Create compliance checklist badge (RBI FREE-AI items, progressive fill)
- [ ] 7.8 Create KPI dashboard component (animated counter cards: onboarding %, fraud blocks, etc.)
- [x] 7.9 Create demo journey launcher (3 one-click journey buttons with progress indicators)
- [x] 7.10 Create language selector component
- [x] 7.11 Build frontend API client (auth, agent invoke, consent, audit, demo)
- [ ] 7.12 Wire SSE streaming for agent responses from backend to chat panel
- [ ] 7.13 Create welcome/landing screen with language selection and demo mode entry

## 8. Mock Banking APIs

- [x] 8.1 Create mock provider base class with success/failure/timeout modes
- [x] 8.2 Implement mock DigiLocker provider (Aadhaar + PAN document generation)
- [x] 8.3 Implement mock CKYC provider (registration, duplicate detection)
- [x] 8.4 Implement mock AA provider (synthetic cashflow generation by profile type)
- [x] 8.5 Implement mock SBI Core provider (account CRUD, balance, transaction history)
- [x] 8.6 Implement mock NPCI UPI provider (activation, PIN setup, UPI ID)
- [x] 8.7 Implement mock OTP provider (send, verify with demo code 000000)
- [x] 8.8 Implement mock Bhashini provider (ASR, TTS, language detection)
- [ ] 8.9 Create seed data scripts for demo journeys (3 seeded customer profiles)
- [x] 8.10 Create configurable mock state endpoint (POST /mock/config sets mode per provider)

## 9. Compliance Layer

- [x] 9.1 Implement consent artifact generation (create, store, hash, revoke)
- [x] 9.2 Implement append-only audit log writer with SHA256 chaining
- [ ] 9.3 Implement daily Merkle root computation script
- [x] 9.4 Implement audit chain verification endpoint
- [x] 9.5 Implement kill-switch (global toggle + per-agent check)
- [x] 9.6 Implement reason code taxonomy (define all codes, map to events)
- [ ] 9.7 Create DPDP consent UI flow in frontend
- [ ] 9.8 Create model card placeholder (document model, training data, bias assessment)

## 10. Temporal Durable Workflows (Post-MVP, Wire for Architecture)

- [ ] 10.1 Create Temporal worker with workflow registration
- [ ] 10.2 Implement onboarding durable workflow (wraps LangGraph with Temporal)
- [ ] 10.3 Implement fraud hold/auto-release durable workflow (24h cooling)
- [ ] 10.4 Wire Temporal client in backend (feature-flagged behind TEMPORAL_ENABLED)

## 11. Demo Scripts & Journeys

- [ ] 11.1 Create Journey 1 script: Vernacular Onboarding (Hindi voice → DigiLocker → CKYC → VKYC → Account → UPI)
- [ ] 11.2 Create Journey 2 script: Product Discovery + Scam Intercept (Hinglish → AA consent → Home Loan → Scam link → Guardian blocks)
- [ ] 11.3 Create Journey 3 script: Audit + Compliance (show audit overlay, compliance checklist, kill-switch, reason codes)
- [ ] 11.4 Create seed data for all 3 journeys (customer profiles, mock states, expected outputs)
- [ ] 11.5 Create automated demo script runner (one-click from frontend)
- [ ] 11.6 Create pitch deck alignment document (map demo moments to slides)

## 12. Docker, CI/CD & Testing

- [x] 12.1 Write Dockerfiles for mcp-server and temporal services
- [x] 12.2 Update docker-compose.yml with all 6 services: postgres, backend, frontend, agents, mcp-server, temporal
- [ ] 12.3 Configure Nginx for demo (proxy / → frontend, /api/ → backend)
- [ ] 12.4 Add CI pipeline jobs for mcp-server and temporal
- [ ] 12.5 Write unit tests for: language detection, intent classification, risk scoring, consent validation, audit chain
- [ ] 12.6 Write integration tests for: full onboarding flow (mock), guardian block/approve flow, agent resume flow
- [ ] 12.7 Write load test (k6 or locust) for 10k concurrent sessions
- [ ] 12.8 Add pre-commit hooks (ruff, mypy, typecheck)
