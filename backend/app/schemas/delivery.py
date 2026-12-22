
from pydantic import BaseModel, Field
from datetime import datetime


class PartnerCreate(BaseModel):
    vehicle_type: str = Field(min_length=2, max_length=50)


class PartnerResponse(BaseModel):
    id: int
    user_id: int
    vehicle_type: str | None
    is_available: bool
    current_campus_id: int | None

    model_config = {"from_attributes": True}


class AvailabilityUpdate(BaseModel):
    is_available: bool
    campus_id: int | None = None


class BatchAssignmentResponse(BaseModel):
    batch_id: int
    partner_id: int
    status: str
    pickup_code: str


class DeliveryStatusUpdate(BaseModel):
    status: str


class PickupVerification(BaseModel):
    pickup_code: str = Field(min_length=4, max_length=20)
