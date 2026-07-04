## ADDED Requirements

### Requirement: Chat panel shows agent-user conversation
The frontend SHALL display a chat interface with the user's messages (text or transcribed voice) on the right and agent responses on the left. Agent responses SHALL show the agent's name, a loading indicator during processing, and streaming text as tokens arrive.

#### Scenario: Agent streaming response displayed
- **WHEN** Onboarding agent processes a request and streams response
- **THEN** chat panel shows "Onboarding Agent..." with typing indicator, then displays tokens progressively, then shows completion with agent avatar

### Requirement: Trace DAG visualizes LangGraph execution
The frontend SHALL display a real-time directed acyclic graph of the agent's current workflow. Each node SHALL show: node name, status (pending/running/completed/error/interrupted), and execution time.

#### Scenario: 3-node trace displayed with one active
- **WHEN** Onboarding agent is executing node 2 of 3 (DigiLocker→CKYC→Account)
- **THEN** trace DAG shows node 1 (green, completed), node 2 (yellow, running), node 3 (gray, pending)

### Requirement: Audit overlay scrolls live entries
The frontend SHALL display a bottom-drawer audit log overlay that shows the 20 most recent entries. Entries SHALL be color-coded by event type.

#### Scenario: Audit overlay visible
- **WHEN** demo is running and user clicks on audit drawer toggle
- **THEN** overlay slides up showing timestamped, color-coded audit entries with reason codes highlighted

### Requirement: Compliance checklist shows RBI FREE-AI artifacts
The frontend SHALL display a floating badge showing RBI FREE-AI compliance items. Items SHALL fill as the demo progresses: DPDP consent captured, AA purpose-bound consent, data localized, reason codes logged, kill-switch tested, human re-auth for ₹ actions.

#### Scenario: Compliance checklist progresses
- **WHEN** user accepts consent in onboarding flow
- **THEN** compliance badge updates: "☑ DPDP consent captured & versioned" turns green

### Requirement: KPI dashboard shows real-time metrics
The frontend SHALL display a KPI dashboard panel showing: current session count, onboarding completion rate, cross-sell conversion, fraud blocks, and average vernacular engagement time.

#### Scenario: KPI counters update during demo
- **WHEN** a mock onboarding completes
- **THEN** KPI dashboard updates "Onboarding Completion: 71%" with animated counter

### Requirement: Demo supports 3 scripted journeys
The frontend SHALL support 3 one-click demo journeys that automatically trigger pre-seeded mock flows: (1) Vernacular Onboarding, (2) Product Discovery + Scam Intercept, (3) Audit Log + Compliance. Each journey SHALL play the 5-minute demo automatically with agent reasoning displayed in real-time.

#### Scenario: Demo journey 1 auto-plays
- **WHEN** demo operator clicks "Journey 1: Onboarding"
- **THEN** system auto-sends "मुझे account खोलना है", progresses through DigiLocker→CKYC→VKYC→Account creation with simulated user consents and agent explanations
