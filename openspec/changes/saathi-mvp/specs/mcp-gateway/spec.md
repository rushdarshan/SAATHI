## ADDED Requirements

### Requirement: MCP gateway validates all tool inputs and outputs
The system SHALL validate all tool call inputs against Pydantic schemas and verify all return values conform to expected types. Invalid input SHALL return a structured error, never propagate to the LLM prompt.

#### Scenario: Structured validation on amount field
- **WHEN** an agent tool call includes `amount: "fifty thousand"` (string)
- **THEN** MCP gateway rejects with schema validation error, returns `{"error": "INVALID_AMOUNT", "message": "Amount must be a number"}`, agent reformats to `amount: 50000`

### Requirement: MCP gateway audits every tool call
The system SHALL log every tool call to the audit system: tool name, input parameters (sensitive fields masked), caller agent, thread ID, timestamp, success/failure, duration.

#### Scenario: Tool call audit logged
- **WHEN** an agent calls `fetch_digilocker` tool
- **THEN** audit log records: `{event_type: "mcp_call", tool: "fetch_digilocker", agent: "onboarding", thread_id: "...", timestamp: "...", success: true}`

### Requirement: MCP gateway enforces consent before PII access
The system SHALL check for a valid, active consent artifact before allowing any tool call that accesses PII. If no valid consent exists, the gateway SHALL return a consent-required error.

#### Scenario: Consent check passes
- **WHEN** agent calls PII-accessing tool and user has valid consent on file
- **THEN** MCP gateway allows the call, includes consent_id in audit record

#### Scenario: Consent check fails
- **WHEN** agent calls PII-accessing tool and no valid consent exists
- **THEN** MCP gateway returns `{"error": "CONSENT_REQUIRED", "consent_purpose": "digilocker_fetch"}`, agent pauses and requests consent

### Requirement: MCP gateway provides mock implementations
The system SHALL provide mock implementations for all banking tools: SBI Core (read), AA/Sahamati, DigiLocker, CKYC, NPCI UPI, OTP Gateway. Each mock SHALL support `success`, `failure`, and `timeout` modes controlled by environment variable or API parameter.

#### Scenario: Mock returns failure gracefully
- **WHEN** mock mode is set to `failure` for DigiLocker
- **THEN** MCP gateway returns `{"error": "DIGILOCKER_UNAVAILABLE", "retryable": true}` instead of crashing
