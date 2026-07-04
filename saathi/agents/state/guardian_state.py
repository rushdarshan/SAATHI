import operator
from typing import Annotated, Any
from typing_extensions import TypedDict


class GuardianState(TypedDict):
    messages: Annotated[list[dict[str, Any]], operator.add]
    context: dict[str, Any]
    metadata: dict[str, Any]

    customer_id: str
    transaction_type: str
    amount: float
    payee: str | None
    is_new_beneficiary: bool
    device_known: bool
    location_known: bool
    velocity_count_15min: int
    account_age_days: int

    risk_score: float
    scam_signals: list[str]
    policy_violations: list[str]
    decision: str
    decision_reason_code: str
    human_approval_required: bool
    human_approval_ref: str | None
