
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.entities import User, UserRole, Restaurant, Order, OrderStatus
from app.api.deps import require_roles

router = APIRouter(prefix="/restaurant-orders", tags=["Restaurant Order Management"])


@router.get("/")
def restaurant_orders(
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(UserRole.RESTAURANT))
):
    restaurant = db.query(Restaurant).filter(
        Restaurant.owner_id == user.id
    ).first()

    if not restaurant:
        raise HTTPException(404, "Restaurant not found")

    orders = db.query(Order).filter(
        Order.restaurant_id == restaurant.id
    ).order_by(Order.created_at.desc()).all()

    return [
        {
            "order_id": o.id,
            "batch_id": o.batch_id,
            "student_id": o.student_id,
            "status": o.status.value,
            "total": float(o.total_amount)
        }
        for o in orders
    ]


@router.patch("/{order_id}/status")
def update_order_status(
    order_id: int,
    new_status: OrderStatus,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(UserRole.RESTAURANT))
):
    restaurant = db.query(Restaurant).filter(
        Restaurant.owner_id == user.id
    ).first()

    if not restaurant:
        raise HTTPException(404, "Restaurant not found")

    order = db.query(Order).filter(
        Order.id == order_id,
        Order.restaurant_id == restaurant.id
    ).first()

    if not order:
        raise HTTPException(404, "Order not found")

    allowed = {
        OrderStatus.PLACED: OrderStatus.ACCEPTED,
        OrderStatus.ACCEPTED: OrderStatus.PREPARING,
        OrderStatus.PREPARING: OrderStatus.READY
    }

    if allowed.get(order.status) != new_status:
        raise HTTPException(400, "Invalid restaurant status transition")

    order.status = new_status
    db.commit()

    return {
        "order_id": order.id,
        "status": order.status.value
    }
