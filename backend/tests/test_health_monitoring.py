def create_test_application(client):
    return client.post("/applications/", json={
        "name": "Health Test API",
        "endpoint": "https://example.com",
        "environment": "testing"
    })
def test_health_check_success(client, monkeypatch):
    from services import health_service
    monkeypatch.setattr(
        health_service,
        "check_application_health",
        lambda endpoint: {
            "status": "healthy",
            "status_code": 200,
            "response_time_ms": 25.5
        }
    )
    monkeypatch.setattr(
        health_service,
        "process_incident",
        lambda application_id, status: None
    )
    create_response = create_test_application(client)
    application_id = create_response.json()["application"]["id"]
    response = client.post(f"/health-checks/{application_id}")
    assert response.status_code == 200
    data = response.json()
    assert data["message"] == "Health check completed successfully"
    assert data["health_check"]["status"] == "healthy"
    assert data["health_check"]["status_code"] == 200
def test_health_check_nonexistent_application(client):
    response = client.post("/health-checks/9999")
    assert response.status_code == 404
    assert response.json()["detail"] == "Application not found"
def test_get_health_check_history(client, monkeypatch):
    from services import health_service
    monkeypatch.setattr(
        health_service,
        "check_application_health",
        lambda endpoint: {
            "status": "healthy",
            "status_code": 200,
            "response_time_ms": 30.0
        }
    )
    monkeypatch.setattr(
        health_service,
        "process_incident",
        lambda application_id, status: None
    )
    create_response = create_test_application(client)
    application_id = create_response.json()["application"]["id"]
    client.post(f"/health-checks/{application_id}")
    response = client.get(f"/health-checks/{application_id}")
    assert response.status_code == 200
    assert response.json()["application_id"] == application_id
    assert response.json()["total_checks"] == 1
    assert response.json()["health_checks"][0]["status"] == "healthy"
def test_get_empty_health_check_history(client):
    create_response = create_test_application(client)
    application_id = create_response.json()["application"]["id"]
    response = client.get(f"/health-checks/{application_id}")
    assert response.status_code == 200
    assert response.json()["total_checks"] == 0
    assert response.json()["health_checks"] == []
def test_get_health_history_nonexistent_application(client):
    response = client.get("/health-checks/9999")
    assert response.status_code == 404
    assert response.json()["detail"] == "Application not found"
