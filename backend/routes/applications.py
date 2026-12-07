
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, HttpUrl
from datetime import datetime, timezone

from database import get_db_connection

router = APIRouter(
    prefix="/applications",
    tags=["Applications"]
)


class ApplicationCreate(BaseModel):
    name: str
    endpoint: HttpUrl
    environment: str = "development"

class ApplicationUpdate(BaseModel):
    name: str
    endpoint: HttpUrl
    environment: str


@router.post("/")
def register_application(application: ApplicationCreate):

    connection = get_db_connection()

    try:
        cursor = connection.execute(
            """
            INSERT INTO applications
            (name, endpoint, environment, status, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                application.name,
                str(application.endpoint),
                application.environment,
                "unknown",
                datetime.now(timezone.utc).isoformat()
            )
        )

        connection.commit()

        new_application = connection.execute(
            "SELECT * FROM applications WHERE id = ?",
            (cursor.lastrowid,)
        ).fetchone()

        return {
            "message": "Application registered successfully",
            "application": dict(new_application)
        }

    finally:
        connection.close()


@router.get("/")
def get_applications():

    connection = get_db_connection()

    try:
        applications = connection.execute(
            "SELECT * FROM applications ORDER BY id"
        ).fetchall()

        return {
            "total": len(applications),
            "applications": [dict(app) for app in applications]
        }

    finally:
        connection.close()


@router.get("/{application_id}")
def get_application(application_id: int):

    connection = get_db_connection()

    try:
        application = connection.execute(
            "SELECT * FROM applications WHERE id = ?",
            (application_id,)
        ).fetchone()

        if application is None:
            raise HTTPException(
                status_code=404,
                detail="Application not found"
            )

        return dict(application)

    finally:
        connection.close()

@router.put("/{application_id}")
def update_application(
    application_id: int,
    application: ApplicationUpdate
):

    connection = get_db_connection()

    try:
        cursor = connection.execute(
            """
            UPDATE applications
            SET name = ?, endpoint = ?, environment = ?
            WHERE id = ?
            """,
            (
                application.name,
                str(application.endpoint),
                application.environment,
                application_id
            )
        )

        connection.commit()

        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="Application not found"
            )

        updated_application = connection.execute(
            "SELECT * FROM applications WHERE id = ?",
            (application_id,)
        ).fetchone()

        return {
            "message": "Application updated successfully",
            "application": dict(updated_application)
        }

    finally:
        connection.close()


@router.delete("/{application_id}")
def delete_application(application_id: int):

    connection = get_db_connection()

    try:
        cursor = connection.execute(
            "DELETE FROM applications WHERE id = ?",
            (application_id,)
        )

        connection.commit()

        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="Application not found"
            )

        return {
            "message": "Application deleted successfully",
            "application_id": application_id
        }

    finally:
        connection.close()
