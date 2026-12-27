from datetime import datetime, timezone

from sqlalchemy import DateTime, Float, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Report(Base):
    __tablename__ = "reports"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    image_url: Mapped[str] = mapped_column(String(500), nullable=False)
    latitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    longitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    damage_type: Mapped[str] = mapped_column(String(50), nullable=False, default="unknown", index=True)
    confidence: Mapped[float | None] = mapped_column(Float, nullable=True)
    status: Mapped[str] = mapped_column(String(30), nullable=False, default="pending", index=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    user: Mapped["User"] = relationship(back_populates="reports")  # noqa: F821
    detections: Mapped[list["Detection"]] = relationship(  # noqa: F821
        back_populates="report",
        cascade="all, delete-orphan",
    )
    status_history: Mapped[list["StatusHistory"]] = relationship(  # noqa: F821
        back_populates="report",
        cascade="all, delete-orphan",
        order_by="StatusHistory.updated_at",
    )
