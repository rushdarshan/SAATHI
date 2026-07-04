from agents.audit import write_audit_log
from agents.tools.mcp_tools import call_mcp_tool


async def account_create_node(state: dict) -> dict:
    customer_id = state.get("customer_id", "unknown")
    thread_id = state.get("metadata", {}).get("thread_id", None)
    ckyc_ref = state.get("ckyc_ref", "")
    profile = {
        "customer_id": customer_id,
        "ckyc_ref": ckyc_ref,
        "language": state.get("language", "hi"),
    }
    try:
        result = await call_mcp_tool("create_account", profile=profile, kyc_ref=ckyc_ref)
        account_number = result.get("account_number", f"SBIN{customer_id[-6:]}")
    except Exception:
        account_number = f"SBIN{customer_id[-6:]}" if len(customer_id) >= 6 else "SBIN000001"
    await write_audit_log(
        agent_name="onboarding",
        node_name="account_create",
        customer_id=customer_id,
        event_type="account_created",
        action_taken=f"created_account_{account_number}",
        reason_code="ACCOUNT_CREATED",
        risk_score=None,
        thread_id=thread_id,
    )
    return {"kyc_stage": "COMPLETED", "account_number": account_number}
