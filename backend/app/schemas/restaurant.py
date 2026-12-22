
from pydantic import BaseModel, Field
from decimal import Decimal


class RestaurantCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    description: str | None = None
    address: str
    cuisine_type: str
    campus_id: int


class RestaurantResponse(BaseModel):
    id: int
    name: str
    description: str | None
    address: str
    cuisine_type: str
    campus_id: int
    is_active: bool

    model_config = {"from_attributes": True}


class MenuItemCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    description: str | None = None
    price: Decimal = Field(gt=0, max_digits=10, decimal_places=2)
    category: str
    is_vegetarian: bool = True


class MenuItemUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    price: Decimal | None = Field(default=None, gt=0)
    category: str | None = None
    is_vegetarian: bool | None = None
    is_available: bool | None = None


class MenuItemResponse(BaseModel):
    id: int
    restaurant_id: int
    name: str
    description: str | None
    price: Decimal
    category: str
    is_vegetarian: bool
    is_available: bool

    model_config = {"from_attributes": True}
