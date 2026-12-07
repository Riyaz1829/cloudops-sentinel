
from fastapi import APIRouter, HTTPException
from database import get_db_connection

from services.health_service import run_health_check

router = APIRouter(
    prefix="/health-checks",
    tags=["Health Monitoring"]
)


@router.post("/{application_id}")
def check_application(application_id: int):

    try:
        result = run_health_check(application_id)

        return {
            "message": "Health check completed successfully",
            "health_check": result
        }

    except ValueError:
        raise HTTPException(
            status_code=404,
            detail="Application not found"
        )


@router.get("/{application_id}")
def get_health_check_history(application_id: int):

    connection = get_db_connection()

    try:
        application = connection.execute(
            "SELECT id FROM applications WHERE id = ?",
            (application_id,)
        ).fetchone()

        if application is None:
            raise HTTPException(
                status_code=404,
                detail="Application not found"
            )

        health_checks = connection.execute(
            """
            SELECT *
            FROM health_checks
            WHERE application_id = ?
            ORDER BY id DESC
            """,
            (application_id,)
        ).fetchall()

        return {
            "application_id": application_id,
            "total_checks": len(health_checks),
            "health_checks": [
                dict(check) for check in health_checks
            ]
        }

    finally:
        connection.close()
