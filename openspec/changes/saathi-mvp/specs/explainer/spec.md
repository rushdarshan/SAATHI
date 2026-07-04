## ADDED Requirements

### Requirement: Explainer retrieves product information via RAG
The system SHALL retrieve relevant product information from the product knowledge base (pgvector embeddings of SBI product documents). The retrieval SHALL use semantic similarity to the user's question.

#### Scenario: Product RAG query for home loan
- **WHEN** user asks "home loan ki interest rate kya hai?"
- **THEN** Explainer queries pgvector with embedding of the question, returns top-3 chunks from Home Loan product documents

### Requirement: Explainer responds in user's language
The system SHALL generate the explanation in the same language the user is conversing in. Explanations SHALL include specific citations to the source document.

#### Scenario: Home loan explanation in Hindi
- **WHEN** user asked in Hindi about home loan rates
- **THEN** Explainer responds in Hindi: "होम लोन की ब्याज दर 8.5% से शुरू होती है (SBI Home Loan Brochure 2026, पृष्ठ 3)"

### Requirement: Explainer displays confidence and disclaimers
The system SHALL display a confidence indicator with every explanation. Explanations SHALL include an "informational, not investment advice" disclaimer.

#### Scenario: Explanation with confidence and disclaimer
- **WHEN** Explainer returns a product explanation
- **THEN** Response includes confidence badge (High/Medium/Low), citation, and text "यह जानकारी केवल सूचना के लिए है, निवेश सलाह नहीं"
