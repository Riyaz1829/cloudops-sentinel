
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from database import get_settings, update_settings
from services.scheduler import configure_scheduler

router = APIRouter(
    prefix="/settings",
    tags=["Settings"]
)


class SettingsUpdate(BaseModel):
    workspace_name: str = Field(min_length=1, max_length=100)
    monitoring_enabled: bool
    monitoring_interval_seconds: int = Field(ge=15, le=3600)
    request_timeout_seconds: int = Field(ge=1, le=30)
    slow_response_threshold_ms: int = Field(ge=100, le=30000)
    failure_threshold: int = Field(ge=1, le=10)
    email_notifications: bool
    incident_notifications: bool


@router.get("/")
def read_settings():
    return {
        "settings": get_settings()
    }


@router.put("/")
def save_settings(payload: SettingsUpdate):
    try:
        settings_data = payload.model_dump()

        update_settings(settings_data)

        # Apply updated monitoring configuration immediately
        configure_scheduler()

        return {
            "message": "Settings updated successfully",
            "settings": get_settings()
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Unable to update settings: {str(error)}"
        )
