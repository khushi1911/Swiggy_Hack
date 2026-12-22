
import secrets
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.entities import (
    User, UserRole, DeliveryPartner, CampusBatch,
    Order, OrderStatus, BatchStatus
)
from app.api.deps import require_roles
from app.schemas.delivery import (
    PartnerCreate, PartnerResponse,
    AvailabilityUpdate, PickupVerification
)

router = APIRouter(prefix="/delivery", tags=["Delivery Management"])


@router.post("/partner/register", response_model=PartnerResponse, status_code=201)
def register_partner(
    data: PartnerCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(UserRole.DELIVERY_PARTNER))
):
    existing = db.query(DeliveryPartner).filter(
        DeliveryPartner.user_id == user.id
    ).first()

    if existing:
        raise HTTPException(409, "Delivery profile already exists")

    partner = DeliveryPartner(
        user_id=user.id,
        vehicle_type=data.vehicle_type,
        current_campus_id=user.campus_id,
        is_available=False
    )

    db.add(partner)
    db.commit()
    db.refresh(partner)
    return partner


@router.patch("/partner/availability", response_model=PartnerResponse)
def update_availability(
    data: AvailabilityUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(UserRole.DELIVERY_PARTNER))
):
    partner = db.query(DeliveryPartner).filter(
        DeliveryPartner.user_id == user.id
    ).first()

    if not partner:
        raise HTTPException(404, "Register your delivery profile first")

    if data.is_available and not data.campus_id:
        raise HTTPException(400, "Campus ID required when going online")

    if data.campus_id is not None and data.campus_id != user.campus_id:
        raise HTTPException(403, "You can only serve your assigned campus")

    if not data.is_available:
        active = db.query(CampusBatch).filter(
            CampusBatch.assigned_partner_id == partner.id,
            CampusBatch.status == BatchStatus.DISPATCHED
        ).first()

        if active:
            raise HTTPException(409, "Complete your active delivery first")

    partner.is_available = data.is_available
    partner.current_campus_id = data.campus_id if data.is_available else None

    db.commit()
    db.refresh(partner)
    return partner


@router.post("/partner/claim-next")
def claim_next_batch(
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(UserRole.DELIVERY_PARTNER))
):
    partner = db.query(DeliveryPartner).filter(
        DeliveryPartner.user_id == user.id
    ).with_for_update().first()

    if not partner or not partner.is_available:
        raise HTTPException(400, "Delivery partner is not available")

    active = db.query(CampusBatch).filter(
        CampusBatch.assigned_partner_id == partner.id,
        CampusBatch.status == BatchStatus.DISPATCHED
    ).first()

    if active:
        raise HTTPException(409, "You already have an active batch")

    batch = db.query(CampusBatch).join(
        CampusBatch.slot
    ).filter(
        CampusBatch.status == BatchStatus.CLOSED,
        CampusBatch.assigned_partner_id.is_(None),
        CampusBatch.slot.has(campus_id=partner.current_campus_id)
    ).order_by(CampusBatch.created_at).with_for_update(skip_locked=True).first()

    if not batch:
        raise HTTPException(404, "No batches available for assignment")

    batch.assigned_partner_id = partner.id
    batch.status = BatchStatus.DISPATCHED
    batch.pickup_code = secrets.token_hex(3).upper()

    db.commit()

    return {
        "message": "Batch assigned successfully",
        "batch_id": batch.id,
        "order_count": batch.order_count,
        "pickup_code": batch.pickup_code,
        "status": batch.status.value
    }


@router.post("/batches/{batch_id}/verify-pickup")
def verify_pickup(
    batch_id: int,
    data: PickupVerification,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(UserRole.DELIVERY_PARTNER))
):
    partner = db.query(DeliveryPartner).filter(
        DeliveryPartner.user_id == user.id
    ).first()

    batch = db.query(CampusBatch).filter(
        CampusBatch.id == batch_id,
        CampusBatch.assigned_partner_id == partner.id
    ).first() if partner else None

    if not batch or batch.status != BatchStatus.DISPATCHED:
        raise HTTPException(404, "Assigned active batch not found")

    if not secrets.compare_digest(
        batch.pickup_code or "", data.pickup_code.upper()
    ):
        raise HTTPException(400, "Invalid pickup verification code")

    orders = db.query(Order).filter(
        Order.batch_id == batch.id
    ).all()

    if not orders or any(o.status != OrderStatus.READY for o in orders):
        raise HTTPException(409, "Not all restaurant orders are ready")

    for order in orders:
        order.status = OrderStatus.PICKED_UP

    db.commit()

    return {
        "message": "Pickup verified",
        "batch_id": batch.id,
        "orders_picked_up": len(orders)
    }


@router.post("/batches/{batch_id}/complete")
def complete_delivery(
    batch_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(UserRole.DELIVERY_PARTNER))
):
    partner = db.query(DeliveryPartner).filter(
        DeliveryPartner.user_id == user.id
    ).first()

    batch = db.query(CampusBatch).filter(
        CampusBatch.id == batch_id,
        CampusBatch.assigned_partner_id == partner.id
    ).first() if partner else None

    if not batch or batch.status != BatchStatus.DISPATCHED:
        raise HTTPException(404, "Active batch not found")

    orders = db.query(Order).filter(
        Order.batch_id == batch.id
    ).all()

    if not orders or any(o.status != OrderStatus.PICKED_UP for o in orders):
        raise HTTPException(409, "Orders have not all been picked up")

    for order in orders:
        order.status = OrderStatus.DELIVERED

    batch.status = BatchStatus.COMPLETED
    batch.delivered_at = datetime.now(timezone.utc)

    partner.is_available = False
    partner.current_campus_id = None

    db.commit()

    return {
        "message": "Campus batch delivered successfully",
        "batch_id": batch.id,
        "orders_delivered": len(orders)
    }


@router.get("/partner/my-batch")
def my_batch(
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(UserRole.DELIVERY_PARTNER))
):
    partner = db.query(DeliveryPartner).filter(
        DeliveryPartner.user_id == user.id
    ).first()

    if not partner:
        raise HTTPException(404, "Delivery profile not found")

    batch = db.query(CampusBatch).filter(
        CampusBatch.assigned_partner_id == partner.id,
        CampusBatch.status == BatchStatus.DISPATCHED
    ).first()

    if not batch:
        return {"message": "No active delivery"}

    orders = db.query(Order).filter(
        Order.batch_id == batch.id
    ).all()

    return {
        "batch_id": batch.id,
        "status": batch.status.value,
        "order_count": batch.order_count,
        "orders": [
            {
                "order_id": o.id,
                "restaurant": o.restaurant.name,
                "status": o.status.value
            }
            for o in orders
        ]
    }
