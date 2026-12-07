
from datetime import datetime, timezone
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from database import get_db_connection


router = APIRouter(
    prefix="/incidents",
    tags=["Incident Management"]
)


class IncidentUpdate(BaseModel):
    severity: Literal["low", "medium", "high", "critical"] | None = None
    status: Literal["open", "resolved"] | None = None


# GET: Retrieve all incidents, with optional filters
@router.get("/")
def get_incidents(
    status: Literal["open", "resolved"] | None = None,
    severity: Literal["low", "medium", "high", "critical"] | None = None
):
    connection = get_db_connection()

    try:
        query = "SELECT * FROM incidents WHERE 1=1"
        params = []

        if status is not None:
            query += " AND status = ?"
            params.append(status)

        if severity is not None:
            query += " AND severity = ?"
            params.append(severity)

        query += " ORDER BY id DESC"

        incidents = connection.execute(query, params).fetchall()

        return {
            "total": len(incidents),
            "incidents": [dict(incident) for incident in incidents]
        }

    finally:
        connection.close()


# GET: Retrieve a specific incident
@router.get("/{incident_id}")
def get_incident(incident_id: int):
    connection = get_db_connection()

    try:
        incident = connection.execute(
            "SELECT * FROM incidents WHERE id = ?",
            (incident_id,)
        ).fetchone()

        if incident is None:
            raise HTTPException(
                status_code=404,
                detail="Incident not found"
            )

        return dict(incident)

    finally:
        connection.close()


# PUT: Update incident severity or status
@router.put("/{incident_id}")
def update_incident(
    incident_id: int,
    incident: IncidentUpdate
):
    updates = {
        key: value
        for key, value in incident.model_dump(exclude_unset=True).items()
        if value is not None
    }

    if not updates:
        raise HTTPException(
            status_code=400,
            detail="Provide at least one field to update"
        )

    connection = get_db_connection()

    try:
        existing_incident = connection.execute(
            "SELECT * FROM incidents WHERE id = ?",
            (incident_id,)
        ).fetchone()

        if existing_incident is None:
            raise HTTPException(
                status_code=404,
                detail="Incident not found"
            )

        if "status" in updates:
            if updates["status"] == "resolved":
                updates["resolved_at"] = datetime.now(
                    timezone.utc
                ).isoformat()
            else:
                updates["resolved_at"] = None

        set_clause = ", ".join(
            f"{column} = ?" for column in updates
        )

        values = list(updates.values())
        values.append(incident_id)

        connection.execute(
            f"UPDATE incidents SET {set_clause} WHERE id = ?",
            values
        )

        connection.commit()

        updated_incident = connection.execute(
            "SELECT * FROM incidents WHERE id = ?",
            (incident_id,)
        ).fetchone()

        return {
            "message": "Incident updated successfully",
            "incident": dict(updated_incident)
        }

    finally:
        connection.close()


# DELETE: Delete an incident permanently
@router.delete("/{incident_id}")
def delete_incident(incident_id: int):
    connection = get_db_connection()

    try:
        cursor = connection.execute(
            "DELETE FROM incidents WHERE id = ?",
            (incident_id,)
        )

        connection.commit()

        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="Incident not found"
            )

        return {
            "message": "Incident deleted successfully",
            "incident_id": incident_id
        }

    finally:
        connection.close()
