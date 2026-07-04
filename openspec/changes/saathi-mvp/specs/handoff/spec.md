## ADDED Requirements

### Requirement: Handoff compresses conversation context
The system SHALL generate a structured summary of the entire agent-user conversation including: user identity, completed actions, pending actions, risk flags, recommended next steps, and full agent trace reference.

#### Scenario: Onboarding completion handoff summary
- **WHEN** Onboarding agent completes account creation
- **THEN** Handoff agent generates summary with customer ID, KYC ref, account number, UPI status, and pending actions (if any)

### Requirement: Handoff routes to appropriate target
The system SHALL route the context summary to the appropriate target based on context: branch RM for onboarding completion, compliance officer for flagged transactions, or customer for self-service.

#### Scenario: Escalation to branch RM
- **WHEN** user requests branch assistance or agent cannot resolve
- **THEN** Handoff creates notification for nearest branch RM with full context, and informs user: "आपकी जानकारी branch में भेज दी गई है. जल्द ही आपसे contact करेंगे."
