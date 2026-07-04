from langgraph.graph import StateGraph
from agents.state.onboarding_state import OnboardingState
from agents.nodes.onboarding import (
    check_existing_node,
    consent_capture_node,
    digilocker_pull_node,
    ckyc_register_node,
    vkyc_session_node,
    account_create_node,
)


def create_onboarding_workflow() -> StateGraph:
    graph = StateGraph(OnboardingState)
    graph.add_node("check_existing", check_existing_node)
    graph.add_node("consent_capture", consent_capture_node)
    graph.add_node("digilocker_pull", digilocker_pull_node)
    graph.add_node("ckyc_register", ckyc_register_node)
    graph.add_node("vkyc_session", vkyc_session_node)
    graph.add_node("account_create", account_create_node)
    graph.set_entry_point("check_existing")
    graph.add_edge("check_existing", "consent_capture")
    graph.add_edge("consent_capture", "digilocker_pull")
    graph.add_edge("digilocker_pull", "ckyc_register")
    graph.add_edge("ckyc_register", "vkyc_session")
    graph.add_edge("vkyc_session", "account_create")
    return graph
