def test_home_endpoint(client):
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["project"] == "CloudOps Sentinel"
    assert response.json()["status"] == "Running"
def test_health_endpoint(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"
    assert response.json()["service"] == "CloudOps Sentinel API"
