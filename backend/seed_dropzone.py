
from datetime import datetime, timedelta, timezone

from app.db.database import SessionLocal
from app.models.entities import Campus, DeliverySlot, PickupZone

db = SessionLocal()

try:
    campus = db.query(Campus).filter(Campus.id == 1).first()

    if not campus:
        raise ValueError("Campus ID 1 not found")

    zone = db.query(PickupZone).filter(
        PickupZone.campus_id == campus.id,
        PickupZone.name == "Main Gate Drop-Zone"
    ).first()

    if not zone:
        zone = PickupZone(
            campus_id=campus.id,
            name="Main Gate Drop-Zone",
            location_description="Main university entrance"
        )
        db.add(zone)
        db.flush()

    slot = db.query(DeliverySlot).filter(
        DeliverySlot.campus_id == campus.id,
        DeliverySlot.name == "Evening Campus Delivery"
    ).first()

    if not slot:
        now = datetime.now(timezone.utc)

        slot = DeliverySlot(
            campus_id=campus.id,
            name="Evening Campus Delivery",
            starts_at=now + timedelta(hours=1),
            ends_at=now + timedelta(hours=2),
            max_orders=100
        )
        db.add(slot)

    db.commit()

    print("CAMPUS:", campus.id)
    print("PICKUP ZONE:", zone.id)
    print("DELIVERY SLOT:", slot.id)

finally:
    db.close()
