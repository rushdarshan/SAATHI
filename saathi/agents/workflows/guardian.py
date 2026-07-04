from langgraph.graph import StateGraph
from agents.state.guardian_state import GuardianState
from agents.nodes.guardian import risk_score_node, scam_check_node, policy_check_node, decision_node


def create_guardian_workflow() -> StateGraph:
    graph = StateGraph(GuardianState)
    graph.add_node("risk_score", risk_score_node)
    graph.add_node("scam_check", scam_check_node)
    graph.add_node("policy_check", policy_check_node)
    graph.add_node("decision", decision_node)
    graph.set_entry_point("risk_score")
    graph.add_edge("risk_score", "scam_check")
    graph.add_edge("scam_check", "policy_check")
    graph.add_edge("policy_check", "decision")
    return graph
