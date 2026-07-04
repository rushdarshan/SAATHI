import hashlib
import json
import uuid
from datetime import datetime, timezone
import httpx
from agents.config import settings

_AUDIT_ENDPOINT = settings.audit_endpoint


async def write_audit_log(
    agent_name: str,
    node_name: str,
    customer_id: str | None,
    event_type: str,
    action_taken: str | None,
    reason_code: str | None,
    risk_score: float | None,
    thread_id: str | None,
    consent_id: str | None = None,
):
    entry_id = str(uuid.uuid4())
    ts = datetime.now(timezone.utc)
    payload = {
        "id": entry_id,
        "timestamp": ts.isoformat(),
        "event_type": event_type,
        "agent_name": agent_name or "",
        "node_name": node_name or "",
        "customer_id": customer_id,
        "action_taken": action_taken,
        "reason_code": reason_code,
        "risk_score": risk_score,
        "consent_id": consent_id,
        "thread_id": thread_id,
    }
    raw = json.dumps(payload, sort_keys=True, default=str)
    payload["prev_checksum"] = "GENESIS"
    payload["checksum"] = hashlib.sha256(f"GENESIS{raw}".encode()).hexdigest()
    try:
        async with httpx.AsyncClient() as client:
            await client.post(_AUDIT_ENDPOINT, json=payload, timeout=5.0)
    except Exception:
        pass
