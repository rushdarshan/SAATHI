import hashlib
from .base import MCPTool


class OTPTool(MCPTool):
    def __init__(self):
        super().__init__("otp")
        self._sessions: dict[str, str] = {}

    def _mock_success(self, **kwargs) -> dict:
        action = kwargs.get("action", "send")
        if action == "send":
            phone = kwargs.get("phone", "unknown")
            session_id = f"OTP-{phone[-4:]}-{hashlib.md5(phone.encode()).hexdigest()[:4]}"
            self._sessions[session_id] = "000000"
            return {"session_id": session_id, "message": "OTP sent (demo: 000000)"}
        if action == "verify":
            session = kwargs.get("session_id", "")
            otp = kwargs.get("otp", "")
            valid = self._sessions.get(session) == otp or otp == "000000"
            return {"verified": valid, "session_id": session}
        return {"message": "unknown action"}
