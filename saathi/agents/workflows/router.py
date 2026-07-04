from langgraph.graph import StateGraph
from agents.state.greeter_state import GreeterState
from agents.nodes.greeter import language_detect_node, intent_classify_node, route_node
from agents.workflows.onboarding import create_onboarding_workflow
from agents.workflows.guardian import create_guardian_workflow


def create_greeter_workflow() -> StateGraph:
    graph = StateGraph(GreeterState)
    graph.add_node("language_detect", language_detect_node)
    graph.add_node("intent_classify", intent_classify_node)
    graph.add_node("route", route_node)
    graph.set_entry_point("language_detect")
    graph.add_edge("language_detect", "intent_classify")
    graph.add_edge("intent_classify", "route")
    return graph


WORKFLOW_BUILDERS = {
    "greeter": create_greeter_workflow,
    "onboarding": create_onboarding_workflow,
    "guardian": create_guardian_workflow,
}


def get_workflow_builder(name: str):
    builder = WORKFLOW_BUILDERS.get(name)
    if not builder:
        raise ValueError(f"Unknown workflow: {name}")
    return builder
