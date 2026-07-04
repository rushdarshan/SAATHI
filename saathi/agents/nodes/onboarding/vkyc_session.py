from agents.audit import write_audit_log


async def vkyc_session_node(state: dict) -> dict:
    customer_id = state.get("customer_id", "unknown")
    thread_id = state.get("metadata", {}).get("thread_id", None)
    await write_audit_log(
        agent_name="onboarding",
        node_name="vkyc_session",
        customer_id=customer_id,
        event_type="node_execution",
        action_taken="vkyc_scheduled",
        reason_code="VKYC_PENDING",
        risk_score=None,
        thread_id=thread_id,
    )
    return {
        "kyc_stage": "VKYC_PENDING",
        "vkyc_status": "pending",
        "vkyc_officer_id": None,
    }
