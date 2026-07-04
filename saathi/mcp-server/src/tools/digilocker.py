import hashlib
from .base import MCPTool


class DigiLockerTool(MCPTool):
    def __init__(self):
        super().__init__("fetch_digilocker")
        self._stored_refs: dict[str, dict] = {}

    def _mock_success(self, **kwargs) -> dict:
        aadhaar_hash = kwargs.get("aadhaar_hash", "unknown")
        ref_id = f"DL-{aadhaar_hash[:8]}-{hashlib.md5(aadhaar_hash.encode()).hexdigest()[:6]}"
        doc = {
            "aadhaar_ref": f"{ref_id}-aadhaar",
            "pan_ref": f"{ref_id}-pan",
            "signed_hash": hashlib.sha256(f"{ref_id}-aadhaar-{aadhaar_hash}".encode()).hexdigest(),
            "timestamp": "2026-06-30T12:00:00Z",
        }
        self._stored_refs[aadhaar_hash] = doc
        return doc

    def _mock_failure(self) -> str:
        return "DIGILOCKER_UNAVAILABLE"
