## ADDED Requirements

### Requirement: System captures consent before PII access
The system SHALL display a consent dialog before accessing any PII (DigiLocker, AA, CKYC). The dialog SHALL show: purpose, specific data elements requested, duration, and revocation method.

#### Scenario: Consent dialog for DigiLocker access
- **WHEN** Onboarding agent needs to fetch DigiLocker documents
- **THEN** system displays consent modal: "DigiLocker से आपका Aadhaar और PAN लेना चाहते हैं. केवल KYC के लिए. आप कभी भी रद्द कर सकते हैं." with Accept/Deny buttons

### Requirement: Consent artifacts are versioned and revocable
The system SHALL store each consent as a versioned artifact with hash. A user SHALL be able to revoke consent at any time. Revoked consents SHALL be logged and enforced at the MCP gateway.

#### Scenario: User revokes consent
- **WHEN** user revokes a previously granted consent from settings
- **THEN** consent_artifact.status = "revoked", audit log records revocation, MCP gateway blocks subsequent PII access with that consent_id
