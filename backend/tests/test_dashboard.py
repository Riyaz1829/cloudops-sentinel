from datetime import datetime, timezone
from database import get_db_connection
def create_dashboard_test_data(client):
    app_response = client.post("/applications/", json={
        "name": "Dashboard Test API",
        "endpoint": "https://example.com",
        "environment": "testing"
    })
    application_id = app_response.json()["application"]["id"]
    connection = get_db_connection()
    try:
        now = datetime.now(timezone.utc).isoformat()
        connection.execute("""
            UPDATE applications
            SET status = ?
            WHERE id = ?
        """, ("healthy", application_id))
        connection.executemany("""
            INSERT INTO health_checks
            (application_id, status, status_code, response_time_ms, checked_at)
            VALUES (?, ?, ?, ?, ?)
        """, [
            (application_id, "healthy", 200, 20.0, now),
            (application_id, "healthy", 200, 40.0, now),
            (application_id, "down", 500, 60.0, now)
        ])
        connection.execute("""
            INSERT INTO incidents
            (application_id, title, description, severity, status, opened_at, resolved_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            application_id,
            "Dashboard Test Incident",
            "Testing dashboard statistics",
            "high",
            "open",
            now,
            None
        ))
        connection.execute("""
            INSERT INTO incidents
            (application_id, title, description, severity, status, opened_at, resolved_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            application_id,
            "Resolved Test Incident",
            "Testing resolved incident statistics",
            "medium",
            "resolved",
            now,
            now
        ))
        connection.commit()
    finally:
        connection.close()
    return application_id
def test_dashboard_summary_empty(client):
    response = client.get("/dashboard/summary")
    assert response.status_code == 200
    data = response.json()
    assert data["applications"]["total_applications"] == 0
    assert data["health_checks"]["total_health_checks"] == 0
    assert data["incidents"]["total_incidents"] == 0
def test_dashboard_summary_with_data(client):
    create_dashboard_test_data(client)
    response = client.get("/dashboard/summary")
    assert response.status_code == 200
    data = response.json()
    assert data["applications"]["total_applications"] == 1
    assert data["applications"]["healthy_applications"] == 1
    assert data["health_checks"]["total_health_checks"] == 3
    assert data["health_checks"]["successful_checks"] == 2
    assert data["health_checks"]["failed_checks"] == 1
    assert data["health_checks"]["average_response_time_ms"] == 40.0
    assert data["incidents"]["total_incidents"] == 2
    assert data["incidents"]["open_incidents"] == 1
    assert data["incidents"]["resolved_incidents"] == 1
def test_dashboard_applications_empty(client):
    response = client.get("/dashboard/applications")
    assert response.status_code == 200
    assert response.json()["total"] == 0
    assert response.json()["applications"] == []
def test_dashboard_application_analytics(client):
    application_id = create_dashboard_test_data(client)
    response = client.get("/dashboard/applications")
    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 1
    application = data["applications"][0]
    assert application["id"] == application_id
    assert application["name"] == "Dashboard Test API"
    assert application["status"] == "healthy"
    assert application["total_health_checks"] == 3
    assert application["successful_checks"] == 2
    assert application["failed_checks"] == 1
    assert application["average_response_time_ms"] == 40.0
