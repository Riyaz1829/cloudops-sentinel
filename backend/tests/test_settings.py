def valid_settings_payload():
    return {
        "workspace_name": "CloudOps Sentinel Test",
        "monitoring_enabled": True,
        "monitoring_interval_seconds": 30,
        "request_timeout_seconds": 5,
        "slow_response_threshold_ms": 1000,
        "failure_threshold": 2,
        "email_notifications": False,
        "incident_notifications": True
    }
def test_get_settings(client):
    response = client.get("/settings/")
    assert response.status_code == 200
    settings = response.json()["settings"]
    assert settings["workspace_name"] == "CloudOps Sentinel"
    assert settings["monitoring_enabled"] is True
    assert settings["monitoring_interval_seconds"] == 60
def test_update_settings(client):
    response = client.put(
        "/settings/",
        json=valid_settings_payload()
    )
    assert response.status_code == 200
    data = response.json()
    assert data["message"] == "Settings updated successfully"
    assert data["settings"]["workspace_name"] == "CloudOps Sentinel Test"
    assert data["settings"]["monitoring_interval_seconds"] == 30
def test_settings_persistence(client):
    payload = valid_settings_payload()
    client.put("/settings/", json=payload)
    response = client.get("/settings/")
    assert response.status_code == 200
    assert response.json()["settings"] == payload
def test_invalid_monitoring_interval(client):
    payload = valid_settings_payload()
    payload["monitoring_interval_seconds"] = 10
    response = client.put("/settings/", json=payload)
    assert response.status_code == 422
def test_invalid_request_timeout(client):
    payload = valid_settings_payload()
    payload["request_timeout_seconds"] = 60
    response = client.put("/settings/", json=payload)
    assert response.status_code == 422
def test_invalid_failure_threshold(client):
    payload = valid_settings_payload()
    payload["failure_threshold"] = 0
    response = client.put("/settings/", json=payload)
    assert response.status_code == 422
def test_invalid_slow_response_threshold(client):
    payload = valid_settings_payload()
    payload["slow_response_threshold_ms"] = 50
    response = client.put("/settings/", json=payload)
    assert response.status_code == 422
def test_empty_workspace_name(client):
    payload = valid_settings_payload()
    payload["workspace_name"] = ""
    response = client.put("/settings/", json=payload)
    assert response.status_code == 422
