
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import FastAPI

from database import create_tables

# Import API routers
from routes.applications import router as applications_router
from routes.health import router as health_router
from routes.incidents import router as incidents_router
from routes.dashboard import router as dashboard_router
from routes.settings import router as settings_router

# Import monitoring scheduler
from services.scheduler import start_scheduler, stop_scheduler


@asynccontextmanager
async def lifespan(app: FastAPI):

    # Initialize database tables and default settings
    create_tables()

    # Start automatic application monitoring
    start_scheduler()

    print("CloudOps Sentinel API started!")

    yield

    # Stop scheduler when API shuts down
    stop_scheduler()

    print("CloudOps Sentinel API stopped!")


# Initialize FastAPI application
app = FastAPI(
    title="CloudOps Sentinel",
    description="Cloud Infrastructure Health and Incident Management Platform",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration for local development and Docker frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8080",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routers
app.include_router(applications_router)
app.include_router(health_router)
app.include_router(incidents_router)
app.include_router(dashboard_router)
app.include_router(settings_router)


@app.get("/")
def home():
    return {
        "message": "Welcome to CloudOps Sentinel!",
        "project": "CloudOps Sentinel",
        "status": "Running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "CloudOps Sentinel API",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
