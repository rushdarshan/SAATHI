import httpx
from fastapi import APIRouter, HTTPException
from app.core.config import settings
from app.schemas.onboarding import OnboardingStartRequest, OnboardingStatusResponse

router = APIRouter(prefix="/onboarding", tags=["onboarding"])

_AGENTS_URL = settings.agents_service_url


@router.post("/start")
async def start_onboarding(req: OnboardingStartRequest):
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"{_AGENTS_URL}/workflow/onboarding/invoke",
            json={
                "input_state": {
                    "messages": [],
                    "customer_id": req.customer_id,
                    "language": req.language,
                    "kyc_stage": "INIT",
                    "digilocker_aadhaar_ref": None,
                    "digilocker_pan_ref": None,
                    "digilocker_signed_hash": None,
                    "ckyc_ref": None,
                    "vkyc_status": "not_started",
                    "vkyc_officer_id": None,
                    "account_number": None,
                    "upi_id": None,
                    "consent_granted": False,
                    "consent_id": None,
                    "context": {"phone": req.customer_id, "language": req.language},
                    "metadata": {},
                },
            },
            timeout=30.0,
        )
        resp.raise_for_status()
        data = resp.json()
    return {
        "thread_id": data["thread_id"],
        "customer_id": req.customer_id,
        "status": data["status"],
    }


@router.get("/status/{thread_id}")
async def get_onboarding_status(thread_id: str):
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{_AGENTS_URL}/workflow/onboarding/state/{thread_id}",
            timeout=10.0,
        )
        if resp.status_code != 200:
            raise HTTPException(status_code=404, detail="Onboarding thread not found")
        data = resp.json()
    values = data.get("values", {})
    return OnboardingStatusResponse(
        thread_id=thread_id,
        customer_id=values.get("customer_id", ""),
        status=data["status"],
        current_node=data["next_nodes"][0] if data.get("next_nodes") else "",
        completed_nodes=[],
    )


@router.post("/resume/{thread_id}")
async def resume_onboarding(thread_id: str, body: dict = {}):
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"{_AGENTS_URL}/workflow/onboarding/resume/{thread_id}",
            json={"state_update": body.get("state_update", {})},
            timeout=30.0,
        )
        resp.raise_for_status()
        data = resp.json()
    return {"thread_id": thread_id, "status": data["status"], "next_nodes": data.get("next_nodes", [])}
