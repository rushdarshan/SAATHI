import operator
from typing import Annotated, Any
from typing_extensions import TypedDict


class OnboardingState(TypedDict):
    messages: Annotated[list[dict[str, Any]], operator.add]
    context: dict[str, Any]
    metadata: dict[str, Any]

    customer_id: str
    language: str

    kyc_stage: str
    digilocker_aadhaar_ref: str | None
    digilocker_pan_ref: str | None
    digilocker_signed_hash: str | None
    ckyc_ref: str | None
    vkyc_status: str
    vkyc_officer_id: str | None
    account_number: str | None
    upi_id: str | None

    consent_granted: bool
    consent_id: str | None
