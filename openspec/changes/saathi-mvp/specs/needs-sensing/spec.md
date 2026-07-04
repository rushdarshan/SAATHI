## ADDED Requirements

### Requirement: Need-Sensing requests AA consent
The system SHALL request the user's consent to fetch cashflow data from their Account Aggregator (Sahamati). The consent request SHALL specify purpose ("product_recommendation"), data elements ("deposits", "withdrawals", "balances"), and duration ("last_6_months").

#### Scenario: User grants AA consent
- **WHEN** user wants product recommendation and agrees to AA data fetch
- **THEN** Need-Sensing agent calls MCP tool `fetch_aa_fip` with consent artifact, receives aggregated cashflow JSON

#### Scenario: User denies AA consent
- **WHEN** user declines AA data sharing
- **THEN** Need-Sensing agent proceeds with rule-based recommendation based on declared income and occupation only

### Requirement: Need-Sensing analyzes cashflow for product fit
The system SHALL analyze the AA cashflow data to determine: average monthly balance, income regularity, spending patterns, and existing product overlap. The analysis SHALL be performed by a structured LLM call with schema-validated output.

#### Scenario: Cashflow analysis returns product recommendation
- **WHEN** AA cashflow shows average monthly balance > ₹50,000 and no existing FD
- **THEN** Need-Sensing returns recommendation: Fixed Deposit ("आपके balance के लिए FD अच्छा रहेगा")

### Requirement: Need-Sensing passes recommendation to Explainer
The system SHALL pass the product recommendation (product_name, rationale, confidence) to the Explainer agent for detailed explanation.

#### Scenario: Recommendation handed to Explainer
- **WHEN** Need-Sensing generates a product recommendation
- **THEN** Agent dispatch routes to Explainer with context: product_name, customer_profile, recommendation_rationale
