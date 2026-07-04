import httpx
from fastapi import APIRouter
from app.core.config import settings
from app.schemas.agent import AgentInvokeRequest, AgentStatusResponse

router = APIRouter(prefix="/agent", tags=["agents"])

_AGENTS_URL = settings.agents_service_url


@router.post("/invoke")
async def invoke_agent(req: AgentInvokeRequest):
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            f"{_AGENTS_URL}/workflow/{req.agent_name}/invoke",
            json={
                "thread_id": req.thread_id or "",
                "input_state": {
                    "messages": [{"role": "user", "content": req.input_text}],
                    "customer_id": req.customer_id,
                    "language": req.language,
                    "context": {},
                    "metadata": {},
                },
            },
            timeout=30.0,
        )
        resp.raise_for_status()
        data = resp.json()
    return {
        "thread_id": data["thread_id"],
        "status": data["status"],
        "agent": req.agent_name,
    }


@router.get("/status/{thread_id}")
async def get_agent_status(thread_id: str):
    # Try each workflow
    for wf in ["greeter", "onboarding", "guardian"]:
        async with httpx.AsyncClient() as client:
            resp = await client.get(
                f"{_AGENTS_URL}/workflow/{wf}/state/{thread_id}",
                timeout=10.0,
            )
            if resp.status_code == 200:
                data = resp.json()
                return AgentStatusResponse(
                    thread_id=thread_id,
                    status=data["status"],
                    current_node=data["next_nodes"][0] if data["next_nodes"] else "",
                )
    return AgentStatusResponse(thread_id=thread_id, status="unknown")


@router.get("/trace/{thread_id}")
async def get_agent_trace(thread_id: str):
    return {"thread_id": thread_id, "nodes": []}
