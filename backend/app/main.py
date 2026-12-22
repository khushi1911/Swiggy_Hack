from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.core.config import settings
from app.db.database import engine


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Campus-focused food discovery and delivery platform",
    version="1.0.0",
    docs_url="/docs"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "message": "Welcome to Swiggy Campus API",
        "status": "running",
        "version": "1.0.0"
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