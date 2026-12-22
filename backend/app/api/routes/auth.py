
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.entities import User, UserRole, Campus
from app.schemas.auth import (
    RegisterRequest,
    LoginRequest,
    TokenResponse,
    UserResponse
)
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token
)
from app.api.deps import get_current_user


router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse, status_code=201)
def register(
    data: RegisterRequest,
    db: Session = Depends(get_db)
):
    if data.role == UserRole.ADMIN:
        raise HTTPException(403, "Admin registration not allowed")

    email = str(data.email).lower()

    existing = db.query(User).filter(
        User.email == email
    ).first()

    if existing:
        raise HTTPException(409, "Email already registered")

    if data.campus_id is not None:
        campus = db.query(Campus).filter(
            Campus.id == data.campus_id,
            Campus.is_active == True
        ).first()

        if not campus:
            raise HTTPException(404, "Campus not found")

    user = User(
        full_name=data.full_name,
        email=email,
        phone=data.phone,
        password_hash=hash_password(data.password),
        role=data.role,
        campus_id=data.campus_id
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return {
        "access_token": create_access_token(
            user.id, user.role.value
        ),
        "user": user
    }


@router.post("/login", response_model=TokenResponse)
def login(
    data: LoginRequest,
    db: Session = Depends(get_db)
):
    email = str(data.email).lower()

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user or not verify_password(
        data.password, user.password_hash
    ):
        raise HTTPException(401, "Incorrect email or password")

    if not user.is_active:
        raise HTTPException(403, "Account inactive")

    return {
        "access_token": create_access_token(
            user.id, user.role.value
        ),
        "user": user
    }


@router.get("/me", response_model=UserResponse)
def get_profile(
    user: User = Depends(get_current_user)
):
    return user
