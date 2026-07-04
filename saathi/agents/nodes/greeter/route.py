_INTENT_ROUTE = {
    "onboard": "onboarding_agent",
    "transact": "guardian_agent",
    "inquire": "explainer_agent",
    "complain": "handoff_agent",
    "scam_report": "guardian_agent",
}


async def route_node(state: dict) -> dict:
    intent = state.get("intent", "inquire")
    return {"routed_agent": _INTENT_ROUTE.get(intent, "explainer_agent")}
