
from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.entities import (
    User, UserRole, Restaurant, MenuItem,
    DeliverySlot, PickupZone, CampusBatch,
    Order, OrderItem, OrderStatus, BatchStatus
)
from app.schemas.orders import OrderCreate, OrderResponse
from app.api.deps import require_roles
from app.models.entities import GroupOrder
router = APIRouter(prefix="/orders", tags=["Orders & Drop-Zone"])


def calculate_delivery_fee(order_count: int) -> Decimal:
    if order_count >= 10:
        return Decimal("0.00")
    if order_count >= 5:
        return Decimal("10.00")
    return Decimal("25.00")


@router.post("/", response_model=OrderResponse, status_code=201)
def place_order(
    data: OrderCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(UserRole.STUDENT))
):
    if not user.campus_id:
        raise HTTPException(400, "Student is not assigned to a campus")

    restaurant = db.query(Restaurant).filter(
        Restaurant.id == data.restaurant_id,
        Restaurant.campus_id == user.campus_id,
        Restaurant.is_active == True
    ).first()

    if not restaurant:
        raise HTTPException(404, "Restaurant unavailable on your campus")

    slot = db.query(DeliverySlot).filter(
        DeliverySlot.id == data.slot_id,
        DeliverySlot.campus_id == user.campus_id,
        DeliverySlot.is_active == True
    ).first()

    if not slot:
        raise HTTPException(404, "Delivery slot not found")

    zone = db.query(PickupZone).filter(
        PickupZone.id == data.pickup_zone_id,
        PickupZone.campus_id == user.campus_id,
        PickupZone.is_active == True
    ).first()

    if not zone:
        raise HTTPException(404, "Pickup zone not found")

    subtotal = Decimal("0.00")
    order_items = []
    group_order = None

    if data.group_order_id is not None:
        group_order = db.query(GroupOrder).filter(
            GroupOrder.id == data.group_order_id,
            GroupOrder.campus_id == user.campus_id,
            GroupOrder.is_open == True
        ).first()

        if not group_order:
            raise HTTPException(
                404,
                "Group not found or group ordering is closed"
            )

    for requested in data.items:
        item = db.query(MenuItem).filter(
            MenuItem.id == requested.menu_item_id,
            MenuItem.restaurant_id == restaurant.id,
            MenuItem.is_available == True
        ).first()

        if not item:
            raise HTTPException(
                404,
                f"Menu item {requested.menu_item_id} unavailable"
            )

        unit_price = Decimal(str(item.price))
        subtotal += unit_price * requested.quantity

        order_items.append(
            OrderItem(
                menu_item_id=item.id,
                quantity=requested.quantity,
                unit_price=unit_price
            )
        )

    # One shared campus batch per slot and pickup zone.
    batch = db.query(CampusBatch).filter(
        CampusBatch.slot_id == slot.id,
        CampusBatch.pickup_zone_id == zone.id,
        CampusBatch.status == BatchStatus.OPEN
    ).with_for_update().first()

    if not batch:
        batch = CampusBatch(
            slot_id=slot.id,
            pickup_zone_id=zone.id,
            min_orders=10,
            order_count=0,
            status=BatchStatus.OPEN
        )
        db.add(batch)
        db.flush()

    order = Order(
        student_id=user.id,
        restaurant_id=restaurant.id,
        slot_id=slot.id,
        pickup_zone_id=zone.id,
        batch_id=batch.id,
        status=OrderStatus.PLACED,
        subtotal=subtotal,
        delivery_fee=Decimal("25.00"),
        total_amount=subtotal + Decimal("25.00"),
        items=order_items,
        group_order_id=group_order.id if group_order else None
    )

    db.add(order)
    batch.order_count += 1

    # Recalculate delivery fee for EVERY order in the batch.
    fee = calculate_delivery_fee(batch.order_count)
    batch.delivery_fee_per_order = fee

    if batch.order_count >= batch.min_orders:
        batch.status = BatchStatus.CLOSED

    db.flush()

    batch_orders = db.query(Order).filter(
        Order.batch_id == batch.id
    ).all()

    for existing_order in batch_orders:
        existing_order.delivery_fee = fee
        existing_order.total_amount = existing_order.subtotal + fee

    db.commit()
    db.refresh(order)

    return order


@router.get("/my-orders", response_model=list[OrderResponse])
def my_orders(
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(UserRole.STUDENT))
):
    return db.query(Order).filter(
        Order.student_id == user.id
    ).order_by(Order.created_at.desc()).all()


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(UserRole.STUDENT))
):
    order = db.query(Order).filter(
        Order.id == order_id,
        Order.student_id == user.id
    ).first()

    if not order:
        raise HTTPException(404, "Order not found")

    return order
