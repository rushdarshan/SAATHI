from pydantic import BaseModel


class AgentInvokeRequest(BaseModel):
    customer_id: str
    agent_name: str
    input_text: str
    language: str = "hi"
    thread_id: str = ""


class AgentStatusResponse(BaseModel):
    thread_id: str
    status: str
    current_node: str = ""
    completed_nodes: list[str] = []


class AgentTraceResponse(BaseModel):
    thread_id: str
    nodes: list[dict] = []
