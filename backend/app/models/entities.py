
from datetime import datetime, timezone
from sqlalchemy import (
    String, Integer, Boolean, DateTime, ForeignKey,
    Numeric, Text, Enum, UniqueConstraint
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.database import Base
import enum


def utc_now():
    return datetime.now(timezone.utc)


# ENUMS

class UserRole(str, enum.Enum):
    STUDENT = "student"
    RESTAURANT = "restaurant"
    DELIVERY_PARTNER = "delivery_partner"
    ADMIN = "admin"


class OrderStatus(str, enum.Enum):
    PLACED = "placed"
    ACCEPTED = "accepted"
    PREPARING = "preparing"
    READY = "ready"
    PICKED_UP = "picked_up"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"


class BatchStatus(str, enum.Enum):
    OPEN = "open"
    CLOSED = "closed"
    DISPATCHED = "dispatched"
    COMPLETED = "completed"


# 1. CAMPUS

class Campus(Base):
    __tablename__ = "campuses"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    city: Mapped[str] = mapped_column(String(100), nullable=False)
    address: Mapped[str] = mapped_column(Text, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    users = relationship("User", back_populates="campus")
    zones = relationship("PickupZone", back_populates="campus")
    restaurants = relationship("Restaurant", back_populates="campus")
    slots = relationship("DeliverySlot", back_populates="campus")


# 2. USERS

class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    phone: Mapped[str | None] = mapped_column(String(20))
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    role: Mapped[UserRole] = mapped_column(
        Enum(UserRole, native_enum=False), default=UserRole.STUDENT
    )
    campus_id: Mapped[int | None] = mapped_column(
        ForeignKey("campuses.id")
    )
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now
    )

    campus = relationship("Campus", back_populates="users")
    orders = relationship("Order", back_populates="student")
    group_orders = relationship("GroupOrder", back_populates="creator")
    bounty_votes = relationship("BountyVote", back_populates="student")


class GroupOrder(Base):
    __tablename__ = "group_orders"

    id: Mapped[int] = mapped_column(primary_key=True)
    creator_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"), nullable=False
    )
    campus_id: Mapped[int] = mapped_column(
        ForeignKey("campuses.id"), nullable=False
    )
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    invite_code: Mapped[str] = mapped_column(
        String(20), unique=True, index=True
    )
    is_open: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now
    )

    creator = relationship("User", back_populates="group_orders")
    orders = relationship("Order", back_populates="group_order")

# 3. PICKUP ZONES

class PickupZone(Base):
    __tablename__ = "pickup_zones"

    id: Mapped[int] = mapped_column(primary_key=True)
    campus_id: Mapped[int] = mapped_column(ForeignKey("campuses.id"))
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    location_description: Mapped[str] = mapped_column(Text, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    campus = relationship("Campus", back_populates="zones")
    orders = relationship("Order", back_populates="pickup_zone")


# 4. RESTAURANTS

class Restaurant(Base):
    __tablename__ = "restaurants"

    id: Mapped[int] = mapped_column(primary_key=True)
    campus_id: Mapped[int] = mapped_column(ForeignKey("campuses.id"))
    owner_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"))
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    address: Mapped[str] = mapped_column(Text, nullable=False)
    cuisine_type: Mapped[str] = mapped_column(String(100))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now
    )

    campus = relationship("Campus", back_populates="restaurants")
    menu_items = relationship("MenuItem", back_populates="restaurant")
    orders = relationship("Order", back_populates="restaurant")


# 5. MENU ITEMS

class MenuItem(Base):
    __tablename__ = "menu_items"

    id: Mapped[int] = mapped_column(primary_key=True)
    restaurant_id: Mapped[int] = mapped_column(ForeignKey("restaurants.id"))
    name: Mapped[str] = mapped_column(String(150), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    price: Mapped[float] = mapped_column(Numeric(10, 2), nullable=False)
    category: Mapped[str] = mapped_column(String(80))
    is_vegetarian: Mapped[bool] = mapped_column(Boolean, default=True)
    is_available: Mapped[bool] = mapped_column(Boolean, default=True)

    restaurant = relationship("Restaurant", back_populates="menu_items")
    order_items = relationship("OrderItem", back_populates="menu_item")


# 6. DELIVERY SLOTS

class DeliverySlot(Base):
    __tablename__ = "delivery_slots"

    id: Mapped[int] = mapped_column(primary_key=True)
    campus_id: Mapped[int] = mapped_column(ForeignKey("campuses.id"))
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    starts_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    ends_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    max_orders: Mapped[int] = mapped_column(Integer, default=100)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)

    campus = relationship("Campus", back_populates="slots")
    batches = relationship("CampusBatch", back_populates="slot")
    orders = relationship("Order", back_populates="slot")


# 7. CAMPUS BATCHES (DROP-ZONE)


class CampusBatch(Base):
    __tablename__ = "campus_batches"

    id: Mapped[int] = mapped_column(primary_key=True)
    slot_id: Mapped[int] = mapped_column(
        ForeignKey("delivery_slots.id"), nullable=False
    )
    pickup_zone_id: Mapped[int] = mapped_column(
        ForeignKey("pickup_zones.id"), nullable=False
    )
    status: Mapped[BatchStatus] = mapped_column(
        Enum(BatchStatus, native_enum=False),
        default=BatchStatus.OPEN
    )
    order_count: Mapped[int] = mapped_column(Integer, default=0)
    min_orders: Mapped[int] = mapped_column(Integer, default=10)
    delivery_fee_per_order: Mapped[float] = mapped_column(
        Numeric(10, 2), default=25
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now
    )
    closed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True)
    )
    assigned_partner_id: Mapped[int | None] = mapped_column(
        ForeignKey("delivery_partners.id"), nullable=True
    )
    pickup_code: Mapped[str | None] = mapped_column(String(20))
    delivered_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True)
    )
    delivery_partner = relationship("DeliveryPartner")

    slot = relationship("DeliverySlot", back_populates="batches")
    pickup_zone = relationship("PickupZone")
    orders = relationship("Order", back_populates="batch")



# 9. ORDERS

class Order(Base):
    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(primary_key=True)
    student_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    restaurant_id: Mapped[int] = mapped_column(ForeignKey("restaurants.id"))
    slot_id: Mapped[int] = mapped_column(ForeignKey("delivery_slots.id"))
    pickup_zone_id: Mapped[int] = mapped_column(ForeignKey("pickup_zones.id"))
    batch_id: Mapped[int | None] = mapped_column(ForeignKey("campus_batches.id"))
    group_order_id: Mapped[int | None] = mapped_column(ForeignKey("group_orders.id"))

    status: Mapped[OrderStatus] = mapped_column(
        Enum(OrderStatus, native_enum=False), default=OrderStatus.PLACED
    )

    subtotal: Mapped[float] = mapped_column(Numeric(10, 2), default=0)
    delivery_fee: Mapped[float] = mapped_column(Numeric(10, 2), default=0)
    total_amount: Mapped[float] = mapped_column(Numeric(10, 2), default=0)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now
    )

    student = relationship("User", back_populates="orders")
    restaurant = relationship("Restaurant", back_populates="orders")
    slot = relationship("DeliverySlot", back_populates="orders")
    pickup_zone = relationship("PickupZone", back_populates="orders")
    batch = relationship("CampusBatch", back_populates="orders")
    group_order = relationship("GroupOrder", back_populates="orders")
    items = relationship(
        "OrderItem", back_populates="order",
        cascade="all, delete-orphan"
    )


# 10. ORDER ITEMS

class OrderItem(Base):
    __tablename__ = "order_items"

    id: Mapped[int] = mapped_column(primary_key=True)
    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id"))
    menu_item_id: Mapped[int] = mapped_column(ForeignKey("menu_items.id"))
    quantity: Mapped[int] = mapped_column(Integer, nullable=False)
    unit_price: Mapped[float] = mapped_column(Numeric(10, 2), nullable=False)

    order = relationship("Order", back_populates="items")
    menu_item = relationship("MenuItem", back_populates="order_items")


# 11. DELIVERY PARTNERS

class DeliveryPartner(Base):
    __tablename__ = "delivery_partners"

    id: Mapped[int] = mapped_column(primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"), unique=True
    )
    vehicle_type: Mapped[str | None] = mapped_column(String(50))
    is_available: Mapped[bool] = mapped_column(Boolean, default=True)
    current_campus_id: Mapped[int | None] = mapped_column(
        ForeignKey("campuses.id")
    )


# 12. CRAVE-BOUNTY

class CraveBounty(Base):
    __tablename__ = "crave_bounties"

    id: Mapped[int] = mapped_column(primary_key=True)
    campus_id: Mapped[int] = mapped_column(ForeignKey("campuses.id"))
    item_name: Mapped[str] = mapped_column(String(150), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    target_votes: Mapped[int] = mapped_column(Integer, default=25)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now
    )

    votes = relationship(
        "BountyVote", back_populates="bounty",
        cascade="all, delete-orphan"
    )


# 13. BOUNTY VOTES

class BountyVote(Base):
    __tablename__ = "bounty_votes"

    __table_args__ = (
        UniqueConstraint(
            "bounty_id", "student_id",
            name="uq_bounty_student_vote"
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    bounty_id: Mapped[int] = mapped_column(ForeignKey("crave_bounties.id"))
    student_id: Mapped[int] = mapped_column(ForeignKey("users.id"))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now
    )

    bounty = relationship("CraveBounty", back_populates="votes")
    student = relationship("User", back_populates="bounty_votes")
