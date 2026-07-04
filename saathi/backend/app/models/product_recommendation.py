import uuid
from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column
from app.models.base import Base


class ProductRecommendation(Base):
    __tablename__ = "product_recommendations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    product_name: Mapped[str] = mapped_column(String(255))
    description: Mapped[str] = mapped_column(Text)
    description_embedding: Mapped[str | None] = mapped_column(String(255), nullable=True)
    category: Mapped[str] = mapped_column(String(50))
    eligibility_rules: Mapped[str] = mapped_column(Text, default="{}")
