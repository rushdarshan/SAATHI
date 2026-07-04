from datetime import datetime
from pydantic import BaseModel


class AuditLogResponse(BaseModel):
    id: str
    timestamp: datetime
    event_type: str
    agent_name: str = ""
    reason_code: str = ""
    action_taken: str = ""
    risk_score: float = 0.0
