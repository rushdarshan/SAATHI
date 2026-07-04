async def intent_classify_node(state: dict) -> dict:
    user_input = state.get("messages", [{}])[-1].get("content", "") if state.get("messages") else ""
    text = user_input.lower()
    if any(w in text for w in ["open", "kholna", "khol", "account", "खाता", "खोलना"]):
        return {"intent": "onboard", "intent_confidence": 0.9}
    if any(w in text for w in ["send", "bhej", "transfer", "pay", "भेज", "पैसे"]):
        return {"intent": "transact", "intent_confidence": 0.85}
    if any(w in text for w in ["loan", "home loan", "insurance", "fd", "product", "recommend", "चाहिए"]):
        return {"intent": "inquire", "intent_confidence": 0.8}
    if any(w in text for w in ["complaint", "problem", "shikayat", "issue", "fail", "शिकायत"]):
        return {"intent": "complain", "intent_confidence": 0.85}
    if any(w in text for w in ["scam", "fraud", "link", "suspicious", "fake", "धोखा", "लिंक"]):
        return {"intent": "scam_report", "intent_confidence": 0.9}
    return {"intent": "inquire", "intent_confidence": 0.5}
