import os
import time
from .base import MCPTool

_LANGUAGE_MAP = {
    "hi": "Hindi", "en": "English", "ta": "Tamil", "te": "Telugu",
    "bn": "Bengali", "mr": "Marathi", "gu": "Gujarati", "kn": "Kannada",
    "ml": "Malayalam", "pa": "Punjabi", "or": "Odia", "ur": "Urdu",
}


class BhashiniTool(MCPTool):
    def __init__(self):
        super().__init__("bhashini")
        self.asr_latency_ms = int(self._getenv("ASR_LATENCY_MS", "800"))
        self.tts_latency_ms = int(self._getenv("TTS_LATENCY_MS", "600"))

    def _mock_success(self, **kwargs) -> dict:
        action = kwargs.get("action", "detect")
        if action == "transcribe":
            lang = kwargs.get("language", "hi")
            time.sleep(self.asr_latency_ms / 1000)
            return {"text": f"Transcribed text in {lang}", "confidence": 0.92, "language": lang}
        if action == "synthesize":
            text = kwargs.get("text", "")
            lang = kwargs.get("language", "hi")
            time.sleep(self.tts_latency_ms / 1000)
            return {"audio_url": f"/audio/{lang}/{hash(text)}.wav", "duration_ms": len(text) * 80}
        if action == "detect":
            text = kwargs.get("text", "")
            for code, name in _LANGUAGE_MAP.items():
                if code in text[:20] or name[:2] in text[:10]:
                    return {"language": code, "confidence": 0.85, "language_name": name}
            return {"language": "hi", "confidence": 0.5, "language_name": "Hindi"}
        return {"message": "unknown action"}

    @staticmethod
    def _getenv(key: str, default: str) -> str:
        return os.environ.get(key, default)
