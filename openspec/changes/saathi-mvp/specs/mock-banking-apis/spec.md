## ADDED Requirements

### Requirement: Mock DigiLocker returns signed documents
The mock SHALL accept an Aadhaar number and return mock Aadhaar and PAN document references with signed hashes. Configurable modes: `success` (returns valid docs), `failure` (returns SERVICE_UNAVAILABLE), `timeout` (delays response >5s).

#### Scenario: Mock DigiLocker success
- **WHEN** onboarding calls `fetch_digilocker(aadhaar_hash="xxxx")` with mode=success
- **THEN** mock returns `{aadhaar_ref, pan_ref, signed_hash, timestamp}` within 500ms

### Requirement: Mock AA returns synthetic cashflow data
The mock SHALL return realistic aggregated cashflow data (deposits, withdrawals, balances over 6 months) that varies by account profile. Configurable modes: `success`, `failure`, `timeout`.

#### Scenario: Mock AA returns high-balance profile
- **WHEN** need-sensing calls `fetch_aa_fip` for profile SALARIED_HIGH
- **THEN** mock returns cashflow with avg monthly balance > ₹2,00,000 and regular salary credits

### Requirement: Mock CKYC returns registration status
The mock SHALL accept KYC document references and return a CKYC reference number. Configurable modes: `success` (returns ref), `failure` (returns DUPLICATE_CKYC or INVALID_DOCS).

#### Scenario: Mock CKYC duplicate detection
- **WHEN** onboarding calls `register_ckyc` with same documents twice
- **THEN** mock returns `{status: "DUPLICATE_CKYC", existing_ref: "CKYC12345"}`

### Requirement: Mock SBI Core supports account lifecycle
The mock SHALL support: account creation, balance query, transaction history, product catalog listing. All operations are idempotent for demo consistency.

#### Scenario: Mock account creation
- **WHEN** onboarding calls `create_account(customer_id, kyc_ref)`
- **THEN** mock returns `{account_number: "SBIN000123456", ifsc: "SBIN0001234", status: "ACTIVE"}`

### Requirement: Mock OTP sends and verifies
The mock SHALL accept a phone number and purpose, "send" an OTP (log it), and verify it against the sent value. For demo mode, OTP SHALL always be `000000`.

#### Scenario: Mock OTP verification
- **WHEN** user enters OTP "000000"
- **THEN** mock verifies and returns `{verified: true, session_token: "xxx"}`
