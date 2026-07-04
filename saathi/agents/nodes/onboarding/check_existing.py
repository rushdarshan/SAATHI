from agents.audit import write_audit_log
from agents.tools.mcp_tools import call_mcp_tool


async def check_existing_node(state: dict) -> dict:
    customer_id = state.get("customer_id", "unknown")
    phone = state.get("context", {}).get("phone", "")
    existing = False
    if phone:
        try:
            result = await call_mcp_tool("check_ckyc", aadhaar=state.get("context", {}).get("aadhaar", ""))
            existing = result.get("exists", False)
        except Exception:
            existing = False
    thread_id = state.get("metadata", {}).get("thread_id", None)
    await write_audit_log(
        agent_name="onboarding",
        node_name="check_existing",
        customer_id=customer_id,
        event_type="node_execution",
        action_taken="checked_existing_records",
        reason_code="NEW_CUSTOMER" if not existing else "EXISTING_CUSTOMER",
        risk_score=None,
        thread_id=thread_id,
    )
    return {
        "kyc_stage": "CHECK_EXISTING",
        "context": {"stage": "check_existing", "status": "new_customer", "existing": existing},
    }
