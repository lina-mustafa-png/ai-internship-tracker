from sqlalchemy import String, CheckConstraint
from sqlalchemy.orm import Mapped, mapped_column
from database import Base
from sqlalchemy import String, CheckConstraint, Text
from datetime import date
from sqlalchemy import Date

class Application(Base):
    __tablename__ = "applications"

    id: Mapped[int] = mapped_column(primary_key=True)
    company: Mapped[str] = mapped_column(String(255))
    job_title: Mapped[str] = mapped_column(String(255))
    status: Mapped[str] = mapped_column(String(20))
    job_description: Mapped[str | None] = mapped_column(Text, nullable=True)

    __table_args__ = (
        CheckConstraint(
            "status IN ('Saved', 'Applied', 'Interview', 'Offer', 'Rejected')",
            name=" valid_application_status".strip()
        ),
    )

    job_url: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )

    deadline: Mapped[date | None] = mapped_column(
        Date, nullable=True
    )

    application_date: Mapped[date | None] = mapped_column(
        Date, nullable=True
    )

    notes: Mapped[str | None] = mapped_column(
        Text, nullable=True
    )
