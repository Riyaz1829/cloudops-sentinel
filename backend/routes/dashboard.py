
from fastapi import APIRouter

from database import get_db_connection


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard Analytics"]
)


# GET: Overall dashboard summary
@router.get("/summary")
def get_dashboard_summary():

    connection = get_db_connection()

    try:
        # Application statistics
        application_stats = connection.execute(
            """
            SELECT
                COUNT(*) AS total_applications,

                COALESCE(
                    SUM(CASE WHEN status = 'healthy' THEN 1 ELSE 0 END), 0
                ) AS healthy_applications,

                COALESCE(
                    SUM(CASE WHEN status = 'down' THEN 1 ELSE 0 END), 0
                ) AS down_applications,

                COALESCE(
                    SUM(CASE WHEN status = 'unknown' THEN 1 ELSE 0 END), 0
                ) AS unknown_applications

            FROM applications
            """
        ).fetchone()

        # Health check statistics
        health_stats = connection.execute(
            """
            SELECT
                COUNT(*) AS total_health_checks,

                COALESCE(
                    SUM(CASE WHEN status = 'healthy' THEN 1 ELSE 0 END), 0
                ) AS successful_checks,

                COALESCE(
                    SUM(CASE WHEN status = 'down' THEN 1 ELSE 0 END), 0
                ) AS failed_checks,

                ROUND(AVG(response_time_ms), 2)
                    AS average_response_time_ms

            FROM health_checks
            """
        ).fetchone()

        # Incident statistics
        incident_stats = connection.execute(
            """
            SELECT
                COUNT(*) AS total_incidents,

                COALESCE(
                    SUM(CASE WHEN status = 'open' THEN 1 ELSE 0 END), 0
                ) AS open_incidents,

                COALESCE(
                    SUM(CASE WHEN status = 'resolved' THEN 1 ELSE 0 END), 0
                ) AS resolved_incidents

            FROM incidents
            """
        ).fetchone()

        return {
            "applications": dict(application_stats),
            "health_checks": dict(health_stats),
            "incidents": dict(incident_stats)
        }

    finally:
        connection.close()


# GET: Application-wise health statistics
@router.get("/applications")
def get_application_dashboard():

    connection = get_db_connection()

    try:
        applications = connection.execute(
            """
            SELECT
                a.id,
                a.name,
                a.endpoint,
                a.environment,
                a.status,
                a.created_at,

                COUNT(h.id) AS total_health_checks,

                COALESCE(
                    SUM(CASE WHEN h.status = 'healthy' THEN 1 ELSE 0 END), 0
                ) AS successful_checks,

                COALESCE(
                    SUM(CASE WHEN h.status = 'down' THEN 1 ELSE 0 END), 0
                ) AS failed_checks,

                ROUND(AVG(h.response_time_ms), 2)
                    AS average_response_time_ms

            FROM applications a

            LEFT JOIN health_checks h
                ON a.id = h.application_id

            GROUP BY a.id

            ORDER BY a.id
            """
        ).fetchall()

        return {
            "total": len(applications),
            "applications": [
                dict(application) for application in applications
            ]
        }

    finally:
        connection.close()
