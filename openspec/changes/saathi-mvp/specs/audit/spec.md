## ADDED Requirements

### Requirement: Every agent action is logged
The system SHALL log every agent node execution to the audit_log table. Each log entry SHALL include: timestamp (immutable, set by DB), event_type, agent_name, node_name, customer_id, action_taken, reason_code, risk_score (if applicable), consent_id, thread_id, checksum, prev_checksum.

#### Scenario: Agent decision logged with reason code
- **WHEN** Guardian agent blocks a high-risk transaction
- **THEN** audit log entry: `{event_type: "agent_action", agent: "guardian", node: "risk_score", reason_code: "HIGH_AMOUNT_NEW_BENEFICIARY", risk_score: 85, action: "blocked"}`

### Requirement: Audit log is append-only and tamper-evident
The system SHALL use a SHA256 chain: each row's checksum = SHA256(content + prev_checksum). Rows SHALL NOT be updatable (SQL-level restriction). A daily Merkle root SHALL be computed and stored in a separate table.

#### Scenario: Audit log chain verification
- **WHEN** admin requests audit chain verification
- **THEN** system recomputes SHA256 chain from first row to last, compares against stored daily Merkle roots, reports any mismatch

### Requirement: Frontend displays live audit log
The system SHALL stream audit log entries to the frontend in real-time via SSE or polling. The frontend SHALL display an overlay showing the 20 most recent entries with color-coded event types.

#### Scenario: Audit overlay shows agent trace
- **WHEN** Onboarding agent executes 5 nodes during a session
- **THEN** audit overlay displays 5 color-coded entries (green for success, red for blocked, yellow for pending approval) scrolling in real-time
