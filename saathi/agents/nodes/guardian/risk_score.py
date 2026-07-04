from agents.audit import write_audit_log


async def risk_score_node(state: dict) -> dict:
    amount = state.get("amount", 0)
    is_new = state.get("is_new_beneficiary", False)
    velocity = state.get("velocity_count_15min", 0)
    customer_id = state.get("customer_id", "unknown")
    thread_id = state.get("metadata", {}).get("thread_id", None)
    score = 0.0
    if amount > 100000:
        score += 30
    elif amount > 10000:
        score += 15
    if is_new:
        score += 25
    if velocity > 3:
        score += 20
    if not state.get("device_known", True):
        score += 15
    score = min(score, 100)
    await write_audit_log(
        agent_name="guardian",
        node_name="risk_score",
        customer_id=customer_id,
        event_type="risk_assessment",
        action_taken=f"scored_{score}",
        reason_code=f"RISK_{'HIGH' if score > 70 else 'MEDIUM' if score > 40 else 'LOW'}",
        risk_score=score,
        thread_id=thread_id,
    )
    return {"risk_score": score}
