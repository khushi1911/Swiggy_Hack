
from pydantic import BaseModel, Field
from decimal import Decimal
from datetime import datetime

from app.models.entities import OrderStatus, BatchStatus


class OrderItemInput(BaseModel):
    menu_item_id: int
    quantity: int = Field(gt=0, le=20)


class OrderCreate(BaseModel):
    restaurant_id: int
    slot_id: int
    pickup_zone_id: int
    group_order_id: int | None = None
    items: list[OrderItemInput] = Field(min_length=1)


class OrderResponse(BaseModel):
    id: int
    student_id: int
    restaurant_id: int
    slot_id: int
    pickup_zone_id: int
    batch_id: int | None
    status: OrderStatus
    subtotal: Decimal
    delivery_fee: Decimal
    total_amount: Decimal

    model_config = {"from_attributes": True}


class BatchResponse(BaseModel):
    id: int
    slot_id: int
    pickup_zone_id: int
    status: BatchStatus
    order_count: int
    min_orders: int
    delivery_fee_per_order: Decimal

    model_config = {"from_attributes": True}
