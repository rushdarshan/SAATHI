import uuid
from datetime import datetime, timezone
from sqlalchemy import String, DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class KYCRecord(Base):
    __tablename__ = "kyc_records"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    customer_id: Mapped[str] = mapped_column(String(36), ForeignKey("customers.id"), index=True)
    digilocker_ref: Mapped[str | None] = mapped_column(String(255), nullable=True)
    ckyc_ref: Mapped[str | None] = mapped_column(String(255), nullable=True)
    vkyc_status: Mapped[str] = mapped_column(String(20), default="pending")
    vkyc_officer_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
