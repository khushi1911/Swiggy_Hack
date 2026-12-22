
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.entities import MenuItem, Restaurant, User, UserRole
from app.schemas.restaurant import (
    MenuItemCreate,
    MenuItemUpdate,
    MenuItemResponse
)
from app.api.deps import require_roles

router = APIRouter(prefix="/menu", tags=["Food & Menus"])


@router.post("/{restaurant_id}/items", response_model=MenuItemResponse, status_code=201)
def add_menu_item(
    restaurant_id: int,
    data: MenuItemCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(UserRole.RESTAURANT))
):
    restaurant = db.query(Restaurant).filter(
        Restaurant.id == restaurant_id,
        Restaurant.owner_id == user.id
    ).first()

    if not restaurant:
        raise HTTPException(404, "Restaurant not found or not owned by you")

    item = MenuItem(
        restaurant_id=restaurant_id,
        **data.model_dump()
    )

    db.add(item)
    db.commit()
    db.refresh(item)

    return item


@router.get("/{restaurant_id}/items", response_model=list[MenuItemResponse])
def get_menu(
    restaurant_id: int,
    vegetarian_only: bool = False,
    category: str | None = None,
    available_only: bool = True,
    db: Session = Depends(get_db)
):
    restaurant = db.query(Restaurant).filter(
        Restaurant.id == restaurant_id,
        Restaurant.is_active == True
    ).first()

    if not restaurant:
        raise HTTPException(404, "Restaurant not found")

    query = db.query(MenuItem).filter(
        MenuItem.restaurant_id == restaurant_id
    )

    if vegetarian_only:
        query = query.filter(MenuItem.is_vegetarian == True)

    if available_only:
        query = query.filter(MenuItem.is_available == True)

    if category:
        query = query.filter(MenuItem.category.ilike(f"%{category}%"))

    return query.order_by(MenuItem.category, MenuItem.name).all()


@router.patch("/items/{item_id}", response_model=MenuItemResponse)
def update_menu_item(
    item_id: int,
    data: MenuItemUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(UserRole.RESTAURANT))
):
    item = db.query(MenuItem).join(Restaurant).filter(
        MenuItem.id == item_id,
        Restaurant.owner_id == user.id
    ).first()

    if not item:
        raise HTTPException(404, "Menu item not found")

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(item, field, value)

    db.commit()
    db.refresh(item)

    return item


@router.delete("/items/{item_id}")
def delete_menu_item(
    item_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(UserRole.RESTAURANT))
):
    item = db.query(MenuItem).join(Restaurant).filter(
        MenuItem.id == item_id,
        Restaurant.owner_id == user.id
    ).first()

    if not item:
        raise HTTPException(404, "Menu item not found")

    # Soft-delete: preserve historical order references.
    item.is_available = False
    db.commit()

    return {"message": "Menu item marked unavailable"}
