## ADDED Requirements

### Requirement: Customer initiates onboarding via vernacular input
The system SHALL accept onboarding intent in Hindi, Hinglish, or English via text or voice. The Greeter agent SHALL detect the language and route to the Onboarding agent.

#### Scenario: Hindi voice onboarding request
- **WHEN** user speaks "मुझे account खोलना है" in Hindi
- **THEN** Greeter detects language as Hindi, classifies intent as "onboard", and routes to Onboarding agent

#### Scenario: English text onboarding request
- **WHEN** user types "I want to open an account"
- **THEN** Greeter detects language as English, classifies intent as "onboard", and routes to Onboarding agent

### Requirement: Onboarding fetches KYC documents via DigiLocker
The system SHALL request user consent, then fetch Aadhaar and PAN from DigiLocker using the user's Aadhaar number. The SHALL display a consent modal before any data fetch.

#### Scenario: Successful DigiLocker document fetch
- **WHEN** user provides Aadhaar last 4 digits and consents to DigiLocker fetch
- **THEN** Onboarding agent calls MCP tool `fetch_digilocker` with consent_token and aadhaar_hash, returns signed document references

#### Scenario: DigiLocker fetch failure (network)
- **WHEN** DigiLocker mock returns `timeout` status
- **THEN** Onboarding agent SHALL retry once after 2s, then inform user and offer SMS-based fallback

### Requirement: Onboarding registers customer via CKYC
The system SHALL submit fetched KYC data to CKYC registry and receive a CKYC reference number.

#### Scenario: Successful CKYC registration
- **WHEN** DigiLocker documents are verified
- **THEN** Onboarding agent calls MCP tool `register_ckyc` with KYC data and returns CKYC ref number

### Requirement: Onboarding initiates Video KYC
The system SHALL initiate a Video KYC session. The VKYC SHALL require an officer's review (async). The agent SHALL inform the user that VKYC is pending officer approval.

#### Scenario: VKYC initiated and paused for officer review
- **WHEN** CKYC registration is complete
- **THEN** Onboarding agent initiates VKYC session, agent state enters `VKYC_PENDING` interrupt, user is told "आपका VKYC अधिकारी द्वारा समीक्षा के बाद पूरा होगा"

#### Scenario: VKYC approved by officer
- **WHEN** officer approves VKYC via HIL dashboard
- **THEN** LangGraph thread resumes, Onboarding agent continues to account creation

### Requirement: Onboarding creates account
The system SHALL create a savings account via SBI Core (mock) after KYC is complete.

#### Scenario: Account created successfully
- **WHEN** KYC and VKYC are complete
- **THEN** Onboarding agent calls MCP tool `create_account` with profile and kyc_ref, returns account number, agent displays "आपका खाता खुल गया है! खाता नंबर: XXXXX"

### Requirement: Onboarding can resume after drop-off
The system SHALL persist agent state at every node via LangGraph checkpoints. If the user returns (same session), the agent SHALL resume from the last incomplete node.

#### Scenario: Resume onboarding after DigiLocker step
- **WHEN** user drops off after DigiLocker fetch, returns within 7 days
- **THEN** Greeter recognizes returning user, shows "आपका onboarding वहीं से जारी रखें जहाँ छोड़ा था?" and routes to Onboarding agent at last checkpoint

### Requirement: Onboarding activates UPI
The system SHALL guide the user through UPI PIN setup and UPI ID creation after account opening.

#### Scenario: UPI activation after account creation
- **WHEN** account is created successfully
- **THEN** Onboarding agent offers to activate UPI, calls MCP tool `activate_upi` with account number, guides user through UPI PIN setup
