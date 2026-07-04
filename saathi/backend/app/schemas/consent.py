from datetime import datetime
from pydantic import BaseModel


class ConsentCreateRequest(BaseModel):
    customer_id: str
    purpose: str
    data_elements: list[str]
    valid_days: int = 30


class ConsentResponse(BaseModel):
    id: str
    customer_id: str
    purpose: str
    status: str
    valid_from: datetime
    valid_until: datetime
