
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.database import get_db
from app.api.deps import get_current_user, require_roles
from app.models.entities import (
    User, UserRole, Order, OrderStatus,
    Restaurant, CampusBatch, BatchStatus
)

router = APIRouter(prefix="/admin", tags=["Admin Dashboard"])


@router.get("/dashboard")
def dashboard(
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(UserRole.ADMIN))
):
    campus_id = admin.campus_id

    total_users = db.query(User).filter(
        User.campus_id == campus_id
    ).count()

    total_restaurants = db.query(Restaurant).filter(
        Restaurant.campus_id == campus_id
    ).count()

    total_orders = db.query(Order).filter(
        Order.pickup_zone.has(),
        Order.student.has(campus_id=campus_id)
    ).count()

    active_orders = db.query(Order).filter(
        Order.student.has(campus_id=campus_id),
        Order.status.in_([
            OrderStatus.PLACED,
            OrderStatus.ACCEPTED,
            OrderStatus.PREPARING,
            OrderStatus.READY,
            OrderStatus.PICKED_UP
        ])
    ).count()

    return {
        "total_users": total_users,
        "total_restaurants": total_restaurants,
        "total_orders": total_orders,
        "active_orders": active_orders
    }


@router.get("/orders")
def all_orders(
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(UserRole.ADMIN))
):
    orders = db.query(Order).filter(
        Order.student.has(campus_id=admin.campus_id)
    ).order_by(Order.created_at.desc()).all()

    return [
        {
            "order_id": o.id,
            "student_id": o.student_id,
            "restaurant_id": o.restaurant_id,
            "status": o.status.value,
            "total_amount": float(o.total_amount),
            "created_at": o.created_at
        }
        for o in orders
    ]


@router.get("/restaurants")
def all_restaurants(
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(UserRole.ADMIN))
):
    restaurants = db.query(Restaurant).filter(
        Restaurant.campus_id == admin.campus_id
    ).all()

    return [
        {
            "id": r.id,
            "name": r.name,
            "cuisine_type": r.cuisine_type,
            "is_active": r.is_active
        }
        for r in restaurants
    ]


@router.get("/users")
def all_users(
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(UserRole.ADMIN))
):
    users = db.query(User).filter(
        User.campus_id == admin.campus_id
    ).all()

    return [
        {
            "id": u.id,
            "name": u.full_name,
            "email": u.email,
            "role": u.role.value,
            "is_active": u.is_active
        }
        for u in users
    ]


@router.get("/batches")
def all_batches(
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(UserRole.ADMIN))
):
    batches = db.query(CampusBatch).join(
        CampusBatch.slot
    ).filter(
        CampusBatch.slot.has(campus_id=admin.campus_id)
    ).all()

    return [
        {
            "batch_id": b.id,
            "status": b.status.value,
            "order_count": b.order_count,
            "delivery_fee_per_order": float(b.delivery_fee_per_order),
            "assigned_partner_id": b.assigned_partner_id
        }
        for b in batches
    ]
