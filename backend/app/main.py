from app.api.routes import restaurants, menu
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from app.api.routes import orders
from app.core.config import settings
from app.db.database import engine, Base
from app.models import entities
from app.api.routes import group_orders
from app.api.routes import auth, users
from app.api.routes import delivery, restaurant_orders
from app.api.routes import admin, analytics
app = FastAPI(
    title="Swiggy Campus API",
    description="Campus-focused food discovery and delivery platform",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routers
app.include_router(auth.router, prefix=settings.API_V1_PREFIX)
app.include_router(users.router, prefix=settings.API_V1_PREFIX)
app.include_router(restaurants.router, prefix=settings.API_V1_PREFIX)
app.include_router(menu.router, prefix=settings.API_V1_PREFIX)
app.include_router(orders.router, prefix=settings.API_V1_PREFIX)
app.include_router(
    group_orders.router,
    prefix=settings.API_V1_PREFIX
)
app.include_router(delivery.router, prefix=settings.API_V1_PREFIX)
app.include_router(restaurant_orders.router, prefix=settings.API_V1_PREFIX)
app.include_router(
    admin.router,
    prefix=settings.API_V1_PREFIX
)

app.include_router(
    analytics.router,
    prefix=settings.API_V1_PREFIX
)

@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)


@app.get("/")
def root():
    return {
        "message": "Welcome to Swiggy Campus API",
        "status": "running"
    }


@app.get("/health")
def health():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "api": "healthy",
            "database": "connected"
        }

    except Exception as e:
        return {
            "api": "running",
            "database": "disconnected",
            "error": str(e)
        }
