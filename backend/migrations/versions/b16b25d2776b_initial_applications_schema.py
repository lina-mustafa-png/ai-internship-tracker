"""Initial applications schema

Revision ID: b16b25d2776b
Revises: 
Create Date: 2026-12-29 11:22:33.618492

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'b16b25d2776b'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

# applies a schema change
def upgrade() -> None:
    op.create_table(
        "applications",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("company", sa.String(255), nullable=False),
        sa.Column("job_title", sa.String(255), nullable=False),
        sa.Column("status", sa.String(20), nullable=False),
        sa.CheckConstraint(
            "status IN ('Saved', 'Applied', 'Interview', 'Offer', 'Rejected')",
            name="valid_application_status"
        )
    )
# reverses a schema change
def downgrade() -> None:
    op.drop_table("applications")