
from datetime import datetime, timezone

from database import get_db_connection, get_settings


def process_incident(application_id: int, health_status: str):
    settings = get_settings()
    failure_threshold = settings["failure_threshold"]

    connection = get_db_connection()

    try:
        if health_status == "down":

            recent_checks = connection.execute(
                """
                SELECT status
                FROM health_checks
                WHERE application_id = ?
                ORDER BY id DESC
                LIMIT ?
                """,
                (application_id, failure_threshold)
            ).fetchall()

            if (
                len(recent_checks) == failure_threshold
                and all(
                    check["status"] == "down"
                    for check in recent_checks
                )
            ):
                existing_incident = connection.execute(
                    """
                    SELECT id
                    FROM incidents
                    WHERE application_id = ? AND status = 'open'
                    """,
                    (application_id,)
                ).fetchone()

                if existing_incident is None:
                    connection.execute(
                        """
                        INSERT INTO incidents (
                            application_id,
                            title,
                            description,
                            severity,
                            status,
                            opened_at
                        )
                        VALUES (?, ?, ?, ?, ?, ?)
                        """,
                        (
                            application_id,
                            "Application Health Check Failed",
                            f"Application failed {failure_threshold} consecutive health checks.",
                            "high",
                            "open",
                            datetime.now(timezone.utc).isoformat()
                        )
                    )

                    connection.commit()

        elif health_status == "healthy":

            connection.execute(
                """
                UPDATE incidents
                SET status = 'resolved', resolved_at = ?
                WHERE application_id = ? AND status = 'open'
                """,
                (
                    datetime.now(timezone.utc).isoformat(),
                    application_id
                )
            )

            connection.commit()

    finally:
        connection.close()
