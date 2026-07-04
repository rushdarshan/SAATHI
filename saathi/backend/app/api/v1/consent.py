import uuid
from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import text
from app.db.session import get_session
from app.schemas.consent import ConsentCreateRequest, ConsentResponse

router = APIRouter(prefix="/consent", tags=["consent"])


@router.post("/create")
async def create_consent(req: ConsentCreateRequest, session: AsyncSession = Depends(get_session)):
    consent_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc)
    valid_until = now + timedelta(days=req.valid_days)
    data_elements_str = ",".join(req.data_elements)
    await session.execute(
        text("""
            INSERT INTO consent_artifacts (id, customer_id, consent_version, purpose,
                data_elements, valid_from, valid_until, status)
            VALUES (:id, :customer_id, '1.0', :purpose, :data_elements, :valid_from, :valid_until, 'active')
        """),
        {
            "id": consent_id,
            "customer_id": req.customer_id,
            "purpose": req.purpose,
            "data_elements": data_elements_str,
            "valid_from": now,
            "valid_until": valid_until,
        },
    )
    await session.commit()
    return ConsentResponse(
        id=consent_id,
        customer_id=req.customer_id,
        purpose=req.purpose,
        status="active",
        valid_from=now,
        valid_until=valid_until,
    )


@router.get("/{consent_id}")
async def get_consent(consent_id: str, session: AsyncSession = Depends(get_session)):
    result = await session.execute(
        text("SELECT * FROM consent_artifacts WHERE id = :id"),
        {"id": consent_id},
    )
    row = result.mappings().one_or_none()
    if not row:
        return ConsentResponse(id=consent_id, customer_id="", purpose="", status="not_found",
                               valid_from=datetime.now(timezone.utc), valid_until=datetime.now(timezone.utc))
    return ConsentResponse(
        id=row["id"], customer_id=row["customer_id"], purpose=row["purpose"],
        status=row["status"], valid_from=row["valid_from"], valid_until=row["valid_until"],
    )


@router.post("/{consent_id}/revoke")
async def revoke_consent(consent_id: str, session: AsyncSession = Depends(get_session)):
    await session.execute(
        text("UPDATE consent_artifacts SET status = 'revoked' WHERE id = :id"),
        {"id": consent_id},
    )
    await session.commit()
    return {"id": consent_id, "status": "revoked"}


@router.get("/customer/{customer_id}")
async def list_customer_consents(customer_id: str, session: AsyncSession = Depends(get_session)):
    result = await session.execute(
        text("SELECT * FROM consent_artifacts WHERE customer_id = :cid ORDER BY valid_from DESC"),
        {"cid": customer_id},
    )
    rows = result.mappings().all()
    return {"customer_id": customer_id, "consents": [dict(r) for r in rows]}
