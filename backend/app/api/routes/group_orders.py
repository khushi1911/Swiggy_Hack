
import secrets
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.database import get_db
from app.models.entities import (
    User, UserRole, GroupOrder, Order
)
from app.schemas.group_orders import (
    GroupOrderCreate,
    GroupOrderResponse,
    GroupSummaryResponse,
    GroupMemberResponse
)
from app.api.deps import require_roles

router = APIRouter(prefix="/groups", tags=["Group Ordering"])


@router.post("/", response_model=GroupOrderResponse, status_code=201)
def create_group(
    data: GroupOrderCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(UserRole.STUDENT))
):
    if not user.campus_id:
        raise HTTPException(400, "Student has no campus assigned")

    group = GroupOrder(
        creator_id=user.id,
        campus_id=user.campus_id,
        name=data.name,
        invite_code=secrets.token_urlsafe(6)[:10].upper()
    )

    db.add(group)
    db.commit()
    db.refresh(group)

    return group


@router.get("/join/{invite_code}", response_model=GroupOrderResponse)
def find_group(
    invite_code: str,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(UserRole.STUDENT))
):
    group = db.query(GroupOrder).filter(
        GroupOrder.invite_code == invite_code.upper(),
        GroupOrder.campus_id == user.campus_id,
        GroupOrder.is_open == True
    ).first()

    if not group:
        raise HTTPException(404, "Group not found or closed")

    return group


@router.get("/{group_id}/summary", response_model=GroupSummaryResponse)
def group_summary(
    group_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(UserRole.STUDENT))
):
    group = db.query(GroupOrder).filter(
        GroupOrder.id == group_id,
        GroupOrder.campus_id == user.campus_id
    ).first()

    if not group:
        raise HTTPException(404, "Group not found")

    results = db.query(
        User.id,
        User.full_name,
        func.count(Order.id),
        func.coalesce(func.sum(Order.total_amount), 0)
    ).join(
        Order, Order.student_id == User.id
    ).filter(
        Order.group_order_id == group_id
    ).group_by(
        User.id, User.full_name
    ).all()

    members = [
        GroupMemberResponse(
            student_id=row[0],
            student_name=row[1],
            order_count=row[2],
            total_contribution=row[3]
        )
        for row in results
    ]

    total_amount = sum(
        (member.total_contribution for member in members),
        Decimal("0.00")
    )

    return GroupSummaryResponse(
        group_id=group.id,
        group_name=group.name,
        invite_code=group.invite_code,
        is_open=group.is_open,
        total_orders=sum(m.order_count for m in members),
        total_amount=total_amount,
        members=members
    )


@router.patch("/{group_id}/close")
def close_group(
    group_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(UserRole.STUDENT))
):
    group = db.query(GroupOrder).filter(
        GroupOrder.id == group_id,
        GroupOrder.creator_id == user.id
    ).first()

    if not group:
        raise HTTPException(404, "Group not found or not your group")

    if not group.is_open:
        raise HTTPException(400, "Group is already closed")

    group.is_open = False
    db.commit()

    return {"message": "Group ordering closed", "group_id": group.id}
