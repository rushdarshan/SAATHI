from .base import MCPTool


class NPCIUPITool(MCPTool):
    def __init__(self):
        super().__init__("npci_upi")

    def _mock_success(self, **kwargs) -> dict:
        action = kwargs.get("action", "activate")
        account = kwargs.get("account_number", "unknown")
        if action == "activate":
            return {"status": "ACTIVATED", "upi_id": f"{account[:6]}@sbi", "activation_time": "2026-06-30T12:00:00Z"}
        if action == "check_status":
            return {"status": "ACTIVE", "upi_id": f"{account[:6]}@sbi"}
        return {"message": "unknown action"}
