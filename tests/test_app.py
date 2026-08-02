from src.app import activities


def test_root_redirects_to_static_index(client):
    response = client.get("/", follow_redirects=False)

    assert response.status_code == 307
    assert response.headers["location"] == "/static/index.html"


def test_get_activities_returns_activity_catalog(client):
    response = client.get("/activities")

    assert response.status_code == 200

    payload = response.json()
    assert set(payload) == set(activities)

    for activity_name, expected_activity in activities.items():
        returned_activity = payload[activity_name]
        assert returned_activity["description"] == expected_activity["description"]
        assert returned_activity["schedule"] == expected_activity["schedule"]
        assert returned_activity["max_participants"] == expected_activity["max_participants"]
        assert returned_activity["participants"] == expected_activity["participants"]