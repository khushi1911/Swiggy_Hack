
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.db.database import get_db
from app.api.deps import require_roles
from app.models.entities import (
    User, UserRole, Order, OrderItem,
    MenuItem, Restaurant, CampusBatch
)

router = APIRouter(prefix="/analytics", tags=["Campus Analytics"])


@router.get("/popular-items")
def popular_items(
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(UserRole.ADMIN))
):
    results = (
        db.query(
            MenuItem.name,
            func.sum(OrderItem.quantity).label("quantity_sold")
        )
        .join(OrderItem, OrderItem.menu_item_id == MenuItem.id)
        .join(Order, Order.id == OrderItem.order_id)
        .filter(Order.student.has(campus_id=admin.campus_id))
        .group_by(MenuItem.id, MenuItem.name)
        .order_by(func.sum(OrderItem.quantity).desc())
        .limit(10)
        .all()
    )

    return [
        {"item": name, "quantity_sold": quantity}
        for name, quantity in results
    ]


@router.get("/peak-slots")
def peak_slots(
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(UserRole.ADMIN))
):
    results = (
        db.query(
            Order.slot_id,
            func.count(Order.id).label("order_count")
        )
        .filter(Order.student.has(campus_id=admin.campus_id))
        .group_by(Order.slot_id)
        .order_by(func.count(Order.id).desc())
        .all()
    )

    return [
        {"slot_id": slot_id, "order_count": count}
        for slot_id, count in results
    ]


@router.get("/restaurant-performance")
def restaurant_performance(
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(UserRole.ADMIN))
):
    results = (
        db.query(
            Restaurant.id,
            Restaurant.name,
            func.count(Order.id).label("orders"),
            func.coalesce(func.sum(Order.total_amount), 0).label("revenue")
        )
        .outerjoin(Order, Order.restaurant_id == Restaurant.id)
        .filter(Restaurant.campus_id == admin.campus_id)
        .group_by(Restaurant.id, Restaurant.name)
        .all()
    )

    return [
        {
            "restaurant_id": r.id,
            "restaurant": r.name,
            "orders": r.orders,
            "revenue": float(r.revenue)
        }
        for r in results
    ]


@router.get("/batch-performance")
def batch_performance(
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(UserRole.ADMIN))
):
    batches = (
        db.query(CampusBatch)
        .filter(CampusBatch.slot.has(campus_id=admin.campus_id))
        .all()
    )

    return [
        {
            "batch_id": b.id,
            "orders": b.order_count,
            "status": b.status.value,
            "minimum_orders": b.min_orders,
            "delivery_fee": float(b.delivery_fee_per_order)
        }
        for b in batches
    ]
