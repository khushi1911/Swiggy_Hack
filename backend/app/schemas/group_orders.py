
from pydantic import BaseModel, Field
from datetime import datetime
from decimal import Decimal


class GroupOrderCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)


class GroupOrderJoin(BaseModel):
    invite_code: str


class GroupOrderResponse(BaseModel):
    id: int
    creator_id: int
    campus_id: int
    name: str
    invite_code: str
    is_open: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class GroupMemberResponse(BaseModel):
    student_id: int
    student_name: str
    order_count: int
    total_contribution: Decimal


class GroupSummaryResponse(BaseModel):
    group_id: int
    group_name: str
    invite_code: str
    is_open: bool
    total_orders: int
    total_amount: Decimal
    members: list[GroupMemberResponse]
