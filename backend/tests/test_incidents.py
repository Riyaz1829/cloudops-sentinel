from datetime import datetime, timezone
from database import get_db_connection
def create_test_incident(client, severity="medium", status="open"):
    app_response = client.post("/applications/", json={
        "name": "Incident Test API",
        "endpoint": "https://example.com",
        "environment": "testing"
    })
    application_id = app_response.json()["application"]["id"]
    connection = get_db_connection()
    try:
        cursor = connection.execute("""
            INSERT INTO incidents
            (application_id, title, description, severity, status, opened_at, resolved_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            application_id,
            "Test Incident",
            "Incident created for automated testing",
            severity,
            status,
            datetime.now(timezone.utc).isoformat(),
            None
        ))
        connection.commit()
        return cursor.lastrowid
    finally:
        connection.close()
def test_list_incidents(client):
    create_test_incident(client)
    response = client.get("/incidents/")
    assert response.status_code == 200
    assert response.json()["total"] == 1
    assert len(response.json()["incidents"]) == 1
def test_filter_incidents_by_status(client):
    create_test_incident(client, status="open")
    create_test_incident(client, status="resolved")
    response = client.get("/incidents/?status=open")
    assert response.status_code == 200
    assert response.json()["total"] == 1
    assert response.json()["incidents"][0]["status"] == "open"
def test_filter_incidents_by_severity(client):
    create_test_incident(client, severity="critical")
    create_test_incident(client, severity="low")
    response = client.get("/incidents/?severity=critical")
    assert response.status_code == 200
    assert response.json()["total"] == 1
    assert response.json()["incidents"][0]["severity"] == "critical"
def test_get_incident(client):
    incident_id = create_test_incident(client)
    response = client.get(f"/incidents/{incident_id}")
    assert response.status_code == 200
    assert response.json()["id"] == incident_id
    assert response.json()["title"] == "Test Incident"
def test_update_incident(client):
    incident_id = create_test_incident(client)
    response = client.put(
        f"/incidents/{incident_id}",
        json={
            "severity": "critical",
            "status": "resolved"
        }
    )
    assert response.status_code == 200
    incident = response.json()["incident"]
    assert incident["severity"] == "critical"
    assert incident["status"] == "resolved"
    assert incident["resolved_at"] is not None
def test_update_incident_without_fields(client):
    incident_id = create_test_incident(client)
    response = client.put(
        f"/incidents/{incident_id}",
        json={}
    )
    assert response.status_code == 400
    assert response.json()["detail"] == "Provide at least one field to update"
def test_update_incident_invalid_severity(client):
    incident_id = create_test_incident(client)
    response = client.put(
        f"/incidents/{incident_id}",
        json={"severity": "urgent"}
    )
    assert response.status_code == 422
def test_get_nonexistent_incident(client):
    response = client.get("/incidents/9999")
    assert response.status_code == 404
    assert response.json()["detail"] == "Incident not found"
def test_delete_incident(client):
    incident_id = create_test_incident(client)
    response = client.delete(f"/incidents/{incident_id}")
    assert response.status_code == 200
    assert response.json()["message"] == "Incident deleted successfully"
    get_response = client.get(f"/incidents/{incident_id}")
    assert get_response.status_code == 404
def test_delete_nonexistent_incident(client):
    response = client.delete("/incidents/9999")
    assert response.status_code == 404
    assert response.json()["detail"] == "Incident not found"
