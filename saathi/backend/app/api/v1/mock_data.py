from fastapi import APIRouter

router = APIRouter(prefix="/mock", tags=["mock"])

_mock_states: dict[str, str] = {}


@router.post("/config")
async def set_mock_config(provider: str, mode: str):
    _mock_states[provider] = mode
    return {"provider": provider, "mode": mode}


@router.get("/status")
async def get_mock_status():
    return {"providers": _mock_states or {}}


@router.post("/reset")
async def reset_mocks():
    _mock_states.clear()
    return {"status": "reset"}
