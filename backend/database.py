
import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DATABASE_PATH = BASE_DIR / "cloudops.db"


DEFAULT_SETTINGS = {
    "workspace_name": "CloudOps Sentinel",
    "monitoring_enabled": True,
    "monitoring_interval_seconds": 60,
    "request_timeout_seconds": 5,
    "slow_response_threshold_ms": 1000,
    "failure_threshold": 2,
    "email_notifications": False,
    "incident_notifications": True,
}


def get_db_connection():
    connection = sqlite3.connect(str(DATABASE_PATH))
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def create_tables():
    connection = get_db_connection()

    try:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS applications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                endpoint TEXT NOT NULL,
                environment TEXT NOT NULL DEFAULT 'development',
                status TEXT NOT NULL DEFAULT 'unknown',
                created_at TEXT NOT NULL
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS health_checks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                application_id INTEGER NOT NULL,
                status TEXT NOT NULL,
                status_code INTEGER,
                response_time_ms REAL,
                checked_at TEXT NOT NULL,
                FOREIGN KEY (application_id)
                    REFERENCES applications(id)
                    ON DELETE CASCADE
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS incidents (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                application_id INTEGER NOT NULL,
                title TEXT NOT NULL,
                description TEXT,
                severity TEXT NOT NULL DEFAULT 'medium',
                status TEXT NOT NULL DEFAULT 'open',
                opened_at TEXT NOT NULL,
                resolved_at TEXT,
                FOREIGN KEY (application_id)
                    REFERENCES applications(id)
                    ON DELETE CASCADE
            )
        """)

        # Persistent workspace settings
        connection.execute("""
            CREATE TABLE IF NOT EXISTS system_settings (
                setting_key TEXT PRIMARY KEY,
                setting_value TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
        """)

        # Insert defaults only when a setting does not already exist
        from datetime import datetime, timezone

        now = datetime.now(timezone.utc).isoformat()

        for key, value in DEFAULT_SETTINGS.items():
            connection.execute("""
                INSERT OR IGNORE INTO system_settings
                (setting_key, setting_value, updated_at)
                VALUES (?, ?, ?)
            """, (key, str(value).lower() if isinstance(value, bool) else str(value), now))

        connection.commit()

    finally:
        connection.close()


def get_settings():
    connection = get_db_connection()

    try:
        rows = connection.execute("""
            SELECT setting_key, setting_value
            FROM system_settings
        """).fetchall()

        settings = {
            row["setting_key"]: row["setting_value"]
            for row in rows
        }

        result = DEFAULT_SETTINGS.copy()

        boolean_keys = {
            "monitoring_enabled",
            "email_notifications",
            "incident_notifications",
        }

        integer_keys = {
            "monitoring_interval_seconds",
            "request_timeout_seconds",
            "slow_response_threshold_ms",
            "failure_threshold",
        }

        for key, value in settings.items():
            if key not in result:
                continue

            if key in boolean_keys:
                result[key] = value.lower() == "true"
            elif key in integer_keys:
                result[key] = int(value)
            else:
                result[key] = value

        return result

    finally:
        connection.close()


def update_settings(settings):
    from datetime import datetime, timezone

    connection = get_db_connection()

    try:
        now = datetime.now(timezone.utc).isoformat()

        for key, value in settings.items():
            connection.execute("""
                INSERT INTO system_settings
                (setting_key, setting_value, updated_at)
                VALUES (?, ?, ?)
                ON CONFLICT(setting_key)
                DO UPDATE SET
                    setting_value = excluded.setting_value,
                    updated_at = excluded.updated_at
            """, (key, str(value).lower() if isinstance(value, bool) else str(value), now))

        connection.commit()

    finally:
        connection.close()
