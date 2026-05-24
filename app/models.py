from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import String
from sqlalchemy import Float
from sqlalchemy import UniqueConstraint

from app.database import Base


class BacklogRecord(Base):

    __tablename__ = "backlog_records"

    __table_args__ = (

        UniqueConstraint(
            "month",
            "employee_name",
            name="unique_employee_month"
        ),

    )

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    month = Column(String)

    employee_name = Column(String)

    branch = Column(String)

    team_leader = Column(String)

    target = Column(Float)

    prev_backlog = Column(Float)

    disbursed = Column(Float)

    cashback = Column(Float)

    effective_disbursed = Column(Float)

    new_backlog = Column(Float)