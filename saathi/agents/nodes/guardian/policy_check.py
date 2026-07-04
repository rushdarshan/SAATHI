from agents.audit import write_audit_log


_MAX_SINGLE_TRANSACTION = 1000000
_DAILY_CUMULATIVE_LIMIT = 2000000


async def policy_check_node(state: dict) -> dict:
    amount = state.get("amount", 0)
    customer_id = state.get("customer_id", "unknown")
    thread_id = state.get("metadata", {}).get("thread_id", None)
    violations = []
    if amount > _MAX_SINGLE_TRANSACTION:
        violations.append(f"EXCEEDS_SINGLE_LIMIT: max={_MAX_SINGLE_TRANSACTION}, requested={amount}")
    await write_audit_log(
        agent_name="guardian",
        node_name="policy_check",
        customer_id=customer_id,
        event_type="policy_evaluation",
        action_taken=f"violations_{len(violations)}",
        reason_code="POLICY_VIOLATION" if violations else "POLICY_OK",
        risk_score=state.get("risk_score", 0),
        thread_id=thread_id,
    )
    return {"policy_violations": violations}
