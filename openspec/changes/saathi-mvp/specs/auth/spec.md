## ADDED Requirements

### Requirement: User authenticates via mobile OTP
The system SHALL authenticate users via OTP sent to their registered mobile number. The OTP SHALL be 6 digits, valid for 5 minutes. Rate limit: maximum 3 OTP requests per phone per hour.

#### Scenario: Successful OTP login
- **WHEN** user enters phone number and OTP
- **THEN** system validates OTP, issues JWT token with 60-minute expiry, returns customer profile

#### Scenario: OTP rate limit exceeded
- **WHEN** user requests OTP 4 times within an hour
- **THEN** system returns `{"error": "OTP_RATE_LIMITED", "retry_after_minutes": 45}`

### Requirement: JWT secures all API endpoints
The system SHALL require a valid JWT bearer token for all authenticated endpoints. The JWT SHALL contain: customer_id, role (customer/officer/admin), session_id, iat, exp.

#### Scenario: Authenticated API call with valid JWT
- **WHEN** request includes valid JWT in Authorization header
- **THEN** middleware validates token, extracts customer_id, passes to route handler
