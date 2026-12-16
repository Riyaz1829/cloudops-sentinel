def test_create_application(client):
    payload = {
        "name": "Test Payment API",
        "endpoint": "https://example.com",
        "environment": "testing"
    }
    response = client.post("/applications/", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["message"] == "Application registered successfully"
    assert data["application"]["name"] == "Test Payment API"
    assert data["application"]["environment"] == "testing"
    assert data["application"]["status"] == "unknown"
def test_list_applications(client):
    client.post("/applications/", json={
        "name": "Application One",
        "endpoint": "https://example.com",
        "environment": "development"
    })
    response = client.get("/applications/")
    assert response.status_code == 200
    assert response.json()["total"] == 1
    assert len(response.json()["applications"]) == 1
def test_get_application(client):
    create_response = client.post("/applications/", json={
        "name": "Application Two",
        "endpoint": "https://example.com",
        "environment": "testing"
    })
    application_id = create_response.json()["application"]["id"]
    response = client.get(f"/applications/{application_id}")
    assert response.status_code == 200
    assert response.json()["name"] == "Application Two"
def test_update_application(client):
    create_response = client.post("/applications/", json={
        "name": "Old Application",
        "endpoint": "https://example.com",
        "environment": "development"
    })
    application_id = create_response.json()["application"]["id"]
    payload = {
        "name": "Updated Application",
        "endpoint": "https://updated.example.com",
        "environment": "production"
    }
    response = client.put(
        f"/applications/{application_id}",
        json=payload
    )
    assert response.status_code == 200
    assert response.json()["application"]["name"] == "Updated Application"
    assert response.json()["application"]["environment"] == "production"
def test_delete_application(client):
    create_response = client.post("/applications/", json={
        "name": "Delete Me",
        "endpoint": "https://example.com",
        "environment": "testing"
    })
    application_id = create_response.json()["application"]["id"]
    response = client.delete(f"/applications/{application_id}")
    assert response.status_code == 200
    assert response.json()["message"] == "Application deleted successfully"
    get_response = client.get(f"/applications/{application_id}")
    assert get_response.status_code == 404
def test_get_nonexistent_application(client):
    response = client.get("/applications/9999")
    assert response.status_code == 404
    assert response.json()["detail"] == "Application not found"
def test_create_application_with_invalid_url(client):
    payload = {
        "name": "Invalid Application",
        "endpoint": "not-a-valid-url",
        "environment": "testing"
    }
    response = client.post("/applications/", json=payload)
    assert response.status_code == 422
