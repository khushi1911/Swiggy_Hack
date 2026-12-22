
from fastapi import APIRouter, Depends

from app.api.deps import get_current_user, require_roles
from app.models.entities import User, UserRole


router = APIRouter(prefix="/users", tags=["Users"])


@router.get("/me")
def my_account(
    user: User = Depends(get_current_user)
):
    return {
        "id": user.id,
        "name": user.full_name,
        "email": user.email,
        "role": user.role.value,
        "campus_id": user.campus_id
    }


@router.get("/students-only")
def students_only(
    user: User = Depends(require_roles(UserRole.STUDENT))
):
    return {
        "message": "Student access granted",
        "user": user.full_name
    }


@router.get("/restaurant-only")
def restaurant_only(
    user: User = Depends(require_roles(UserRole.RESTAURANT))
):
    return {
        "message": "Restaurant access granted",
        "user": user.full_name
    }
