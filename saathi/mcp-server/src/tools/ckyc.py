from .base import MCPTool


class CKYCTool(MCPTool):
    def __init__(self):
        super().__init__("ckyc")
        self._registrations: dict[str, str] = {}

    def _mock_success(self, **kwargs) -> dict:
        aadhaar_ref = kwargs.get("aadhaar_ref", "unknown")
        if aadhaar_ref in self._registrations:
            return {"status": "DUPLICATE_CKYC", "existing_ref": self._registrations[aadhaar_ref]}
        ref = f"CKYC-{aadhaar_ref[:8]}-2026"
        self._registrations[aadhaar_ref] = ref
        return {"status": "REGISTERED", "ckyc_ref": ref}

    def check_ckyc(self, aadhaar: str) -> dict:
        return {"status": "EXISTS" if aadhaar in self._registrations else "NOT_FOUND", "last_updated": "2026-01-15"}
