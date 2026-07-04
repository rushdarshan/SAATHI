from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.db.session import get_session

router = APIRouter(prefix="/audit", tags=["audit"])


@router.post("/log")
async def write_audit_log(body: dict, session: AsyncSession = Depends(get_session)):
    await session.execute(
        text("""
            INSERT INTO audit_log (id, timestamp, event_type, agent_name, node_name,
                customer_id, action_taken, reason_code, risk_score, consent_id,
                thread_id, checksum, prev_checksum)
            VALUES (:id, :timestamp, :event_type, :agent_name, :node_name,
                :customer_id, :action_taken, :reason_code, :risk_score, :consent_id,
                :thread_id, :checksum, :prev_checksum)
        """),
        body,
    )
    await session.commit()
    return {"status": "logged"}


@router.get("/recent")
async def get_recent_logs(limit: int = 20, session: AsyncSession = Depends(get_session)):
    result = await session.execute(
        text("SELECT * FROM audit_log ORDER BY timestamp DESC LIMIT :limit"),
        {"limit": limit},
    )
    rows = result.mappings().all()
    return {"logs": [dict(r) for r in rows]}


@router.get("/thread/{thread_id}")
async def get_thread_logs(thread_id: str, session: AsyncSession = Depends(get_session)):
    result = await session.execute(
        text("SELECT * FROM audit_log WHERE thread_id = :tid ORDER BY timestamp"),
        {"tid": thread_id},
    )
    rows = result.mappings().all()
    return {"thread_id": thread_id, "logs": [dict(r) for r in rows]}


@router.get("/verify-chain")
async def verify_audit_chain(session: AsyncSession = Depends(get_session)):
    result = await session.execute(
        text("SELECT id, checksum, prev_checksum FROM audit_log ORDER BY timestamp")
    )
    rows = result.mappings().all()
    if not rows:
        return {"status": "valid", "rows_checked": 0}
    import hashlib, json

    for i, row in enumerate(rows):
        expected_prev = "GENESIS" if i == 0 else rows[i - 1]["checksum"]
        if row["prev_checksum"] != expected_prev:
            return {"status": "tampered", "rows_checked": i, "failed_at": row["id"]}
    return {"status": "valid", "rows_checked": len(rows)}
