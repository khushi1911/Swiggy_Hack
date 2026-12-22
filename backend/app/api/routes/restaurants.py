
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.entities import Restaurant, Campus, User, UserRole
from app.schemas.restaurant import RestaurantCreate, RestaurantResponse
from app.api.deps import get_current_user, require_roles

router = APIRouter(prefix="/restaurants", tags=["Restaurants"])


@router.post("/", response_model=RestaurantResponse, status_code=201)
def create_restaurant(
    data: RestaurantCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(UserRole.RESTAURANT))
):
    campus = db.query(Campus).filter(
        Campus.id == data.campus_id,
        Campus.is_active == True
    ).first()

    if not campus:
        raise HTTPException(404, "Campus not found")

    if user.campus_id != data.campus_id:
        raise HTTPException(403, "Restaurant account belongs to another campus")

    restaurant = Restaurant(
        **data.model_dump(),
        owner_id=user.id
    )

    db.add(restaurant)
    db.commit()
    db.refresh(restaurant)
    return restaurant


@router.get("/", response_model=list[RestaurantResponse])
def list_restaurants(
    campus_id: int = Query(...),
    cuisine: str | None = None,
    db: Session = Depends(get_db)
):
    query = db.query(Restaurant).filter(
        Restaurant.campus_id == campus_id,
        Restaurant.is_active == True
    )

    if cuisine:
        query = query.filter(
            Restaurant.cuisine_type.ilike(f"%{cuisine}%")
        )

    return query.order_by(Restaurant.name).all()


@router.get("/{restaurant_id}", response_model=RestaurantResponse)
def get_restaurant(
    restaurant_id: int,
    db: Session = Depends(get_db)
):
    restaurant = db.query(Restaurant).filter(
        Restaurant.id == restaurant_id,
        Restaurant.is_active == True
    ).first()

    if not restaurant:
        raise HTTPException(404, "Restaurant not found")

    return restaurant


@router.patch("/{restaurant_id}/availability")
def toggle_restaurant_availability(
    restaurant_id: int,
    is_active: bool,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(UserRole.RESTAURANT))
):
    restaurant = db.query(Restaurant).filter(
        Restaurant.id == restaurant_id,
        Restaurant.owner_id == user.id
    ).first()

    if not restaurant:
        raise HTTPException(404, "Your restaurant was not found")

    restaurant.is_active = is_active
    db.commit()

    return {"message": "Restaurant availability updated", "is_active": is_active}
