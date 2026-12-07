
from datetime import datetime, timezone

from database import get_db_connection
from services.monitoring import check_application_health
from services.incident_service import process_incident


def run_health_check(application_id: int):

    connection = get_db_connection()

    try:
        application = connection.execute(
            "SELECT * FROM applications WHERE id = ?",
            (application_id,)
        ).fetchone()

    finally:
        connection.close()

    if application is None:
        raise ValueError("Application not found")

    result = check_application_health(application["endpoint"])

    checked_at = datetime.now(timezone.utc).isoformat()

    connection = get_db_connection()

    try:
        cursor = connection.execute(
            """
            INSERT INTO health_checks
            (application_id, status, status_code, response_time_ms, checked_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                application_id,
                result["status"],
                result["status_code"],
                result["response_time_ms"],
                checked_at
            )
        )

        connection.execute(
            """
            UPDATE applications
            SET status = ?
            WHERE id = ?
            """,
            (
                result["status"],
                application_id
            )
        )

        connection.commit()

        saved_check = connection.execute(
            "SELECT * FROM health_checks WHERE id = ?",
            (cursor.lastrowid,)
        ).fetchone()

        saved_result = dict(saved_check)

    finally:
        connection.close()

    process_incident(application_id, result["status"])

    return saved_result
