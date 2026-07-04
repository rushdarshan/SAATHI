from agents.audit import write_audit_log
from agents.tools.mcp_tools import call_mcp_tool


async def digilocker_pull_node(state: dict) -> dict:
    customer_id = state.get("customer_id", "unknown")
    thread_id = state.get("metadata", {}).get("thread_id", None)
    context = state.get("context", {})
    aadhaar_hash = context.get("aadhaar_hash", f"mock-aadhaar-{customer_id}")
    try:
        doc = await call_mcp_tool("fetch_digilocker", aadhaar_hash=aadhaar_hash, consent_token=state.get("consent_id", ""))
    except Exception:
        doc = {
            "aadhaar_ref": f"DL-mock-{customer_id}-aadhaar",
            "pan_ref": f"DL-mock-{customer_id}-pan",
            "signed_hash": f"mock-sig-{customer_id}",
        }
    await write_audit_log(
        agent_name="onboarding",
        node_name="digilocker_pull",
        customer_id=customer_id,
        event_type="mcp_call",
        action_taken="fetch_digilocker",
        reason_code="DIGILOCKER_FETCHED",
        risk_score=None,
        thread_id=thread_id,
        consent_id=state.get("consent_id"),
    )
    return {
        "kyc_stage": "DIGILOCKER_PULL",
        "digilocker_aadhaar_ref": doc.get("aadhaar_ref"),
        "digilocker_pan_ref": doc.get("pan_ref"),
        "digilocker_signed_hash": doc.get("signed_hash"),
    }
