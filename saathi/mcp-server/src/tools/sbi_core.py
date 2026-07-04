from .base import MCPTool


class SBICoreTool(MCPTool):
    def __init__(self):
        super().__init__("sbi_core")
        self._accounts: dict[str, dict] = {}

    def _mock_success(self, **kwargs) -> dict:
        action = kwargs.get("action", "create_account")
        if action == "create_account":
            import hashlib
            name = kwargs.get("customer_name", "Customer")
            acc_no = f"SBIN{hashlib.md5(name.encode()).hexdigest()[:10].upper()}"
            acct = {"account_number": acc_no, "ifsc": "SBIN0001234", "status": "ACTIVE", "balance": 0.0}
            self._accounts[acc_no] = acct
            return acct
        if action == "get_balance":
            acc_no = kwargs.get("account_number", "")
            acct = self._accounts.get(acc_no, {"balance": 0.0})
            return {"account_number": acc_no, "balance": acct["balance"]}
        return {"message": "unknown action"}
