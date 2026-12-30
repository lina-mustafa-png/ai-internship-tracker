import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from database import Base, engine
import main


@pytest.fixture
def client(monkeypatch):
    test_engine = create_engine(
        engine.url.set(database="internship_tracker_test")
    )

    Base.metadata.create_all(test_engine)

    monkeypatch.setattr(main, "engine", test_engine)

    with TestClient(main.app) as test_client:
        yield test_client

    test_engine.dispose()

def test_api_running(client):
    response = client.get("/")

    assert response.status_code == 200


def test_blank_company(client):
    response = client.post(
        "/applications",
        json={
            "company": "   ",
            "jobTitle": "Software Engineer Intern",
            "status": "Saved"
        }
    )

    assert response.status_code == 422


def test_invalid_status(client):
    response = client.post(
        "/applications",
        json={
            "company": "RBC",
            "jobTitle": "Software Engineer Intern",
            "status": "Pending"
        }
    )

    assert response.status_code == 422

def test_invalid_url(client):
    response = client.post(
        "/applications",
        json={
            "company": "RBC",
            "jobTitle": "Software Engineer Intern",
            "status": "Saved",
            "jobUrl": "not-a-valid-url"
        }
    )

    assert response.status_code == 422

def test_application_lifecycle(client):
    # CREATE - confirm that the application is saved and receives an ID
    response = client.post(
        "/applications",
        json={
            "company": "Test Company",
            "jobTitle": "Software Engineer Intern",
            "status": "Saved"
        }
    )

    assert response.status_code == 201

    application_id = response.json()["id"]

    # READ - confirm that the application can be retrieved
    response = client.get("/applications")

    assert response.status_code == 200

    assert any(
        application["id"] == application_id
        for application in response.json()
    )

    # UPDATE - confirm that the status changes to interview
    response = client.patch(
        f"/applications/{application_id}",
        json={"status": "Interview"}
    )

    assert response.status_code == 200
    assert response.json()["status"] == "Interview"

    # DELETE - confirm that the application is removed
    response = client.delete(
        f"/applications/{application_id}"
    )

    assert response.status_code == 200

    # Verify deletion - confirm that the delted ID no longer appears in the database results
    response = client.get("/applications")

    assert not any(
        application["id"] == application_id
        for application in response.json()
    )

    # Attempt to delete the same application again
    response = client.delete(
        f"/applications/{application_id}"
    )

    assert response.status_code == 404