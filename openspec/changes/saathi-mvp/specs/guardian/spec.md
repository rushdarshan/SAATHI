## ADDED Requirements

### Requirement: Guardian assesses transaction risk
The system SHALL compute a risk score (0–100) for every monetary action. Factors: amount, beneficiary history, device match, location match, velocity (transactions in last 15 min), time since account creation.

#### Scenario: Low-risk transaction to known beneficiary
- **WHEN** user sends ₹1,000 to an existing beneficiary from a known device
- **THEN** Guardian risk score is < 30, transaction proceeds with standard OTP

#### Scenario: High-risk transaction to new beneficiary
- **WHEN** user sends ₹2,00,000 to a new beneficiary from a new device
- **THEN** Guardian risk score is > 70, transaction is interrupted for human approval

### Requirement: Guardian detects scam patterns
The system SHALL use LLM-based social engineering classification on the transaction context. The LLM SHALL analyze the user's stated reason for the transaction against known scam patterns.

#### Scenario: Scam investment link detected
- **WHEN** user says "50% return वाली scheme में invest करना है" and provides a UPI ID
- **THEN** Guardian classifies as potential investment scam (score >= 80), blocks transaction, displays "यह एक scam हो सकता है. कृपया ऐसे लिंक पर भरोसा न करें." in Hindi

#### Scenario: Safe transaction reason
- **WHEN** user says "बेटे का school fees भेजना है" to known beneficiary
- **THEN** Guardian does not flag as scam, transaction continues

### Requirement: Guardian enforces RBI FREE-AI policy rules
The system SHALL check configured policy rules before allowing any action. Rules SHALL include: maximum single transaction limit, maximum daily cumulative limit, cooling period for new beneficiaries, and minimum account age for high-value transfers.

#### Scenario: Transaction exceeds single limit
- **WHEN** user attempts a ₹15,00,000 transfer (limit: ₹10,00,000)
- **THEN** Guardian policy check returns violation, transaction is blocked, user is informed of limit

#### Scenario: New beneficiary cooling period
- **WHEN** user adds a new beneficiary and immediately attempts a transfer > ₹1,000
- **THEN** Guardian enforces 24h cooling period, transaction blocked, user informed "यह नया beneficiary है. 24 घंटे में transfer होगा."

### Requirement: Guardian supports human-in-loop interrupt
The system SHALL pause the LangGraph workflow and persist state when a transaction requires human approval. The HIL queue SHALL surface on the officer dashboard.

#### Scenario: High-risk transaction sent to HIL queue
- **WHEN** Guardian risk score > 70 and policy check passes
- **THEN** Guardian node returns `interrupt`, state persists, transaction appears in officer HIL queue with context

#### Scenario: Officer approves transaction from HIL queue
- **WHEN** officer clicks "Approve" on HIL dashboard
- **THEN** LangGraph thread resumes, Guardian proceeds to execute, audit log records officer approval with timestamp

### Requirement: Guardian kill-switch halts all agent actions
The system SHALL support a kill-switch that, when triggered, prevents any agent from performing financial actions. Kill-switch state SHALL be checked by every agent node before executing a monetary action.

#### Scenario: Kill-switch activated
- **WHEN** kill-switch is toggled ON from admin dashboard
- **THEN** any subsequent agent node attempting a monetary action returns "KILL_SWITCH_ACTIVE" and refuses execution
