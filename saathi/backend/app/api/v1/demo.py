import httpx
from fastapi import APIRouter
from app.core.config import settings

router = APIRouter(prefix="/demo", tags=["demo"])

_AGENTS_URL = settings.agents_service_url


@router.post("/journey/{journey_id}")
async def run_demo_journey(journey_id: int):
    if journey_id == 1:
        async with httpx.AsyncClient() as client:
            resp = await client.post(
                f"{_AGENTS_URL}/workflow/onboarding/invoke",
                json={
                    "input_state": {
                        "messages": [],
                        "customer_id": "demo-customer-1",
                        "language": "hi",
                        "kyc_stage": "INIT",
                        "consent_granted": False,
                        "context": {"phone": "9999999999", "demo": True},
                        "metadata": {},
                    },
                },
                timeout=30.0,
            )
            data = resp.json()
        return {"journey_id": 1, "status": data["status"], "thread_id": data["thread_id"], "name": "Vernacular Onboarding"}
    elif journey_id == 2:
        async with httpx.AsyncClient() as client:
            resp = await client.post(
                f"{_AGENTS_URL}/workflow/guardian/invoke",
                json={
                    "input_state": {
                        "messages": [{"role": "user", "content": "I want to send ₹50,000 to a new beneficiary for guaranteed 50% return investment"}],
                        "customer_id": "demo-customer-2",
                        "transaction_type": "transfer",
                        "amount": 50000,
                        "payee": "new-beneficiary-abc",
                        "is_new_beneficiary": True,
                        "device_known": True,
                        "location_known": True,
                        "velocity_count_15min": 1,
                        "account_age_days": 120,
                        "metadata": {},
                    },
                },
                timeout=30.0,
            )
            data = resp.json()
        return {"journey_id": 2, "status": data["status"], "thread_id": data["thread_id"], "name": "Product + Scam Intercept"}
    return {"journey_id": journey_id, "status": "not_implemented", "thread_id": ""}


@router.get("/kpi")
async def get_demo_kpi():
    return {"onboarding_completion": 0.55, "cross_sell_rate": 1.3, "fraud_blocks": 0, "dormant_reactivation": 0.03}
