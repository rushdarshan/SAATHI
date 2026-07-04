## ADDED Requirements

### Requirement: System accepts voice input in Hindi
The system SHALL accept voice input via microphone, send to Sarvam-1 ASR (mocked for MVP), and return transcribed text. ASR latency budget: <800ms for 5-second audio clip.

#### Scenario: Hindi voice input transcribed
- **WHEN** user speaks "मुझे पैसे भेजने हैं" into microphone
- **THEN** ASR returns transcribed text "मुझे पैसे भेजने हैं" with confidence 0.92 within 800ms

### Requirement: System responds with TTS in Hindi
The system SHALL convert agent response text to Hindi speech via Sarvam-1 TTS (mocked for MVP). TTS latency budget: <600ms for a 10-word response.

#### Scenario: Hindi TTS response played to user
- **WHEN** agent generates response text "आपका खाता खुल गया है"
- **THEN** TTS generates audio byte stream, frontend plays audio within 600ms

### Requirement: System understands code-mixed Hinglish
The system SHALL accept Romanized Hindi text (Hinglish) as input and process intent correctly. Code-mixed input SHALL NOT be translated to English before intent processing.

#### Scenario: Hinglish input processed directly
- **WHEN** user types "mujhe home loan ke baare mein batana hai"
- **THEN** intent is processed in Hinglish directly, NOT translated to English first, returns response in Hinglish

### Requirement: Language detection with confidence threshold
The system SHALL detect the user's language. If confidence < 0.7, the system SHALL ask the user to confirm or switch language.

#### Scenario: Low confidence language detection
- **WHEN** user types "hello bhai" (ambiguous between English and Hinglish)
- **THEN** language detector returns confidence 0.55, system asks "कृपया भाषा चुनें: (1) Hindi (2) English"
