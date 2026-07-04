## ADDED Requirements

### Requirement: Greeter detects user language
The system SHALL detect the user's spoken or written language from the first input. Supported MVP languages: Hindi, Hinglish (Romanized Hindi), English.

#### Scenario: Hindi language detection from text
- **WHEN** user types "मुझे loan चाहिए" in Devanagari Hindi
- **THEN** Greeter language detector returns `hi` with confidence >= 0.9

#### Scenario: Hinglish language detection
- **WHEN** user types "mujhe home loan chahiye" in Romanized Hindi
- **THEN** Greeter language detector returns `hi-Latn` (Hinglish) with confidence >= 0.8

### Requirement: Greeter classifies user intent
The system SHALL classify the user's input into one of: `onboard`, `transact`, `inquire`, `complain`, `scam_report`. Classification SHALL use a lightweight LLM call with few-shot examples.

#### Scenario: Transaction intent classification
- **WHEN** user says "5000 bhej do"
- **THEN** Greeter intent classifier returns `transact` with confidence >= 0.8

#### Scenario: Scam report intent classification
- **WHEN** user says "mujhe ek suspicious link mila hai"
- **THEN** Greeter intent classifier returns `scam_report` with confidence >= 0.8

### Requirement: Greeter routes to the correct agent
The system SHALL route the user to the appropriate agent based on intent classification. Unknown intents SHALL default to the Explainer agent.

#### Scenario: Route onboard intent to Onboarding agent
- **WHEN** intent is `onboard`
- **THEN** Router dispatch returns `onboarding_agent` with language and session context

### Requirement: Greeter recognizes returning users
The system SHALL check for an existing active LangGraph thread for the user. If found, the Greeter SHALL offer to resume.

#### Scenario: Offer resume for returning user
- **WHEN** user returns within 7 days and has an incomplete onboarding thread
- **THEN** Greeter displays "आपका onboarding अधूरा है. वहीं से जारी रखें?" with resume prompt
