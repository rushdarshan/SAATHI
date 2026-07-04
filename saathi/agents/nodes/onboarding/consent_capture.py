import uuid
from agents.audit import write_audit_log


async def consent_capture_node(state: dict) -> dict:
    customer_id = state.get("customer_id", "unknown")
    thread_id = state.get("metadata", {}).get("thread_id", None)
    consent_id = str(uuid.uuid4())
    await write_audit_log(
        agent_name="onboarding",
        node_name="consent_capture",
        customer_id=customer_id,
        event_type="consent_granted",
        action_taken="digilocker_kyc_consent",
        reason_code="CONSENT_GRANTED_AUTO",
        risk_score=None,
        thread_id=thread_id,
        consent_id=consent_id,
    )
    return {
        "consent_granted": True,
        "consent_id": consent_id,
        "context": {"consent_id": consent_id, "consent_purpose": "DIGILOCKER_KYC"},
    }
