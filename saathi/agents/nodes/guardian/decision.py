from agents.audit import write_audit_log


async def decision_node(state: dict) -> dict:
    risk = state.get("risk_score", 0)
    violations = state.get("policy_violations", [])
    signals = state.get("scam_signals", [])
    customer_id = state.get("customer_id", "unknown")
    thread_id = state.get("metadata", {}).get("thread_id", None)
    if violations:
        decision = "blocked"
        reason = "POLICY_VIOLATION"
        human = False
    elif signals:
        decision = "blocked"
        reason = "SCAM_DETECTED"
        human = False
    elif risk > 70:
        decision = "interrupt"
        reason = "HIGH_RISK"
        human = True
    elif risk > 40:
        decision = "step_up_auth"
        reason = "MEDIUM_RISK"
        human = False
    else:
        decision = "allow"
        reason = "LOW_RISK"
        human = False
    await write_audit_log(
        agent_name="guardian",
        node_name="decision",
        customer_id=customer_id,
        event_type=f"decision_{decision}",
        action_taken=decision,
        reason_code=reason,
        risk_score=risk,
        thread_id=thread_id,
    )
    return {
        "decision": decision,
        "decision_reason_code": reason,
        "human_approval_required": human,
    }
