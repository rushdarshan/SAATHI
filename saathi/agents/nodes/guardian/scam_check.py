from agents.audit import write_audit_log


_SCAM_KEYWORDS = [
    "50% return", "guaranteed return", "investment scheme", "lottery",
    "50% रिटर्न", "गारंटी", "लॉटरी", "जल्दी अमीर",
    "click this link", "urgent action", "account blocked", "click here",
    "लिंक पर क्लिक करें", "खाता ब्लॉक", "तुरंत कार्रवाई",
]


async def scam_check_node(state: dict) -> dict:
    messages = state.get("messages", [])
    text = " ".join(m.get("content", "") for m in messages if isinstance(m, dict)).lower()
    customer_id = state.get("customer_id", "unknown")
    thread_id = state.get("metadata", {}).get("thread_id", None)
    signals = []
    for keyword in _SCAM_KEYWORDS:
        if keyword.lower() in text:
            signals.append(f"scam_keyword_detected: {keyword}")
    await write_audit_log(
        agent_name="guardian",
        node_name="scam_check",
        customer_id=customer_id,
        event_type="scam_analysis",
        action_taken=f"signals_{len(signals)}",
        reason_code="SCAM_SIGNAL_DETECTED" if signals else "NO_SCAM_SIGNAL",
        risk_score=state.get("risk_score", 0),
        thread_id=thread_id,
    )
    return {"scam_signals": signals}
