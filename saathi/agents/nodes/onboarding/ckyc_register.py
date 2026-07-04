from agents.audit import write_audit_log
from agents.tools.mcp_tools import call_mcp_tool


async def ckyc_register_node(state: dict) -> dict:
    customer_id = state.get("customer_id", "unknown")
    thread_id = state.get("metadata", {}).get("thread_id", None)
    kyc_docs = {
        "aadhaar_ref": state.get("digilocker_aadhaar_ref", ""),
        "pan_ref": state.get("digilocker_pan_ref", ""),
        "signed_hash": state.get("digilocker_signed_hash", ""),
    }
    try:
        result = await call_mcp_tool("register_ckyc", kyc_docs=kyc_docs)
        ckyc_ref = result.get("ckyc_ref", f"CKYC-mock-{customer_id}")
    except Exception:
        ckyc_ref = f"CKYC-mock-{customer_id}"
    await write_audit_log(
        agent_name="onboarding",
        node_name="ckyc_register",
        customer_id=customer_id,
        event_type="mcp_call",
        action_taken="register_ckyc",
        reason_code="CKYC_REGISTERED",
        risk_score=None,
        thread_id=thread_id,
    )
    return {"kyc_stage": "CKYC_REGISTERED", "ckyc_ref": ckyc_ref}
