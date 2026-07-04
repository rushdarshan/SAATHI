async def language_detect_node(state: dict) -> dict:
    user_input = state.get("messages", [{}])[-1].get("content", "") if state.get("messages") else ""
    if any(c in user_input for c in "अआइईउऊऋएऐओऔ"):
        return {"language": "hi", "language_confidence": 0.92}
    if any(word in user_input.lower() for word in ["mujhe", "mera", "main", "kya", "kaise", "chahiye", "hai"]):
        return {"language": "hi-Latn", "language_confidence": 0.85}
    return {"language": "en", "language_confidence": 0.80}
