from pydantic import BaseModel


class OnboardingStartRequest(BaseModel):
    customer_id: str
    language: str = "hi"


class OnboardingStatusResponse(BaseModel):
    thread_id: str
    customer_id: str
    status: str
    current_node: str = ""
    completed_nodes: list[str] = []
