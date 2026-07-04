from fastapi import APIRouter
from app.api.v1 import auth, onboarding, agents, consent, audit, mock_data

router = APIRouter()

router.include_router(auth.router)
router.include_router(onboarding.router)
router.include_router(agents.router)
router.include_router(consent.router)
router.include_router(audit.router)
router.include_router(mock_data.router)


@router.get("/ping")
async def ping():
    return {"message": "pong"}
