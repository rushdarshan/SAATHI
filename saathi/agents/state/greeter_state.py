import operator
from typing import Annotated, Any
from typing_extensions import TypedDict


class GreeterState(TypedDict):
    messages: Annotated[list[dict[str, Any]], operator.add]
    context: dict[str, Any]
    metadata: dict[str, Any]

    language: str
    language_confidence: float
    intent: str
    intent_confidence: float
    routed_agent: str
    existing_thread_id: str | None
    is_returning_user: bool
