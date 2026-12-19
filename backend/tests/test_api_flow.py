"""End-to-end flow against the in-memory repository."""
from __future__ import annotations

from tests.conftest import auth_headers, make_group_with_members, register


def test_register_login_me(client):
    register(client, "Priyansha", "p@example.com")
    login = client.post(
        "/api/auth/login", json={"email": "p@example.com", "password": "hackathon123"}
    )
    assert login.status_code == 200
    token = login.json()["token"]

    me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.json()["user"]["email"] == "p@example.com"


def test_duplicate_email_is_rejected(client):
    register(client, "A", "dup@example.com")
    response = client.post(
        "/api/auth/register",
        json={"name": "B", "email": "dup@example.com", "password": "hackathon123"},
    )
    assert response.status_code == 409


def test_unauthenticated_requests_are_rejected(client):
    assert client.get("/api/groups").status_code == 401


def test_create_and_join_group(client, organiser):
    created = client.post(
        "/api/groups", json={"name": "College"}, headers=auth_headers(organiser)
    )
    assert created.status_code == 201
    group = created.json()["group"]
    assert group["myRole"] == "ADMIN"
    assert len(group["inviteCode"]) == 6

    friend = register(client, "Aarav", "aarav@example.com")
    joined = client.post(
        "/api/groups/join", json={"inviteCode": group["inviteCode"]}, headers=auth_headers(friend)
    )
    assert joined.status_code == 200
    assert joined.json()["group"]["myRole"] == "MEMBER"

    again = client.post(
        "/api/groups/join", json={"inviteCode": group["inviteCode"]}, headers=auth_headers(friend)
    )
    assert again.status_code == 409

    listed = client.get("/api/groups", headers=auth_headers(friend)).json()["items"]
    assert [item["id"] for item in listed] == [group["id"]]


def test_draw_requires_three_members(client, organiser):
    created = client.post(
        "/api/groups", json={"name": "Small"}, headers=auth_headers(organiser)
    ).json()["group"]
    response = client.post(f"/api/groups/{created['id']}/draw", headers=auth_headers(organiser))
    assert response.status_code == 400
    assert "at least 3" in response.json()["message"]


def test_draw_and_private_assignment(client, organiser):
    group_id, members = make_group_with_members(client, organiser, count=4)

    draw = client.post(f"/api/groups/{group_id}/draw", headers=auth_headers(organiser))
    assert draw.status_code == 200
    assert draw.json()["status"] == "DRAWN"
    # The draw response must never contain the pairs.
    assert "assignments" not in draw.json()

    recipients = []
    for member in members:
        response = client.get(
            f"/api/groups/{group_id}/assignment/me", headers=auth_headers(member)
        )
        assert response.status_code == 200
        assignment = response.json()["assignment"]
        recipients.append(assignment["recipient"]["name"])
        assert assignment["recipient"]["name"] != member["user"]["name"]

    assert len(set(recipients)) == len(members), "each person gifts a different person"


def test_wishlist_roundtrip_and_privacy(client, organiser):
    group_id, members = make_group_with_members(client, organiser, count=3)
    payload = {
        "items": [{"title": "Wireless earbuds", "url": "https://example.com", "priority": "Must-have"}],
        "sizes": "Shirt M",
        "avoid": "Perfumes",
        "notes": "Mugs please",
    }
    saved = client.put(
        f"/api/groups/{group_id}/preferences/me", json=payload, headers=auth_headers(members[1])
    )
    assert saved.status_code == 200
    assert saved.json()["preferences"]["sizes"] == "Shirt M"

    # The organiser cannot read someone else's wishlist.
    mine = client.get(
        f"/api/groups/{group_id}/preferences/me", headers=auth_headers(organiser)
    )
    assert mine.json()["preferences"]["items"] == []

    client.post(f"/api/groups/{group_id}/draw", headers=auth_headers(organiser))

    # Whoever gifts member[1] sees that wishlist, and only they do.
    for member in members:
        assignment = client.get(
            f"/api/groups/{group_id}/assignment/me", headers=auth_headers(member)
        ).json()["assignment"]
        if assignment["recipient"]["name"] == members[1]["user"]["name"]:
            assert assignment["recipient"]["wishlist"]["sizes"] == "Shirt M"


def test_restrictions_block_a_pair(client, organiser):
    # A restriction needs at least four people: with three, excluding a pair
    # leaves two givers competing for the same recipient.
    group_id, members = make_group_with_members(client, organiser, count=4)
    group = client.get(f"/api/groups/{group_id}", headers=auth_headers(organiser)).json()["group"]
    by_name = {member["name"]: member["id"] for member in group["members"]}
    first, second = members[0]["user"]["name"], members[1]["user"]["name"]

    response = client.post(
        f"/api/groups/{group_id}/restrictions",
        json={"participantAId": by_name[first], "participantBId": by_name[second]},
        headers=auth_headers(organiser),
    )
    assert response.status_code == 201

    draw = client.post(f"/api/groups/{group_id}/draw", headers=auth_headers(organiser))
    assert draw.status_code == 200

    for member in members:
        assignment = client.get(
            f"/api/groups/{group_id}/assignment/me", headers=auth_headers(member)
        ).json()["assignment"]
        recipient = assignment["recipient"]["name"]
        assert recipient != member["user"]["name"], "nobody draws themselves"
        if member["user"]["name"] == first:
            assert recipient != second
        if member["user"]["name"] == second:
            assert recipient != first


def test_three_person_restriction_is_impossible(client, organiser):
    group_id, members = make_group_with_members(client, organiser, count=3)
    group = client.get(f"/api/groups/{group_id}", headers=auth_headers(organiser)).json()["group"]
    ids = [member["id"] for member in group["members"]]

    client.post(
        f"/api/groups/{group_id}/restrictions",
        json={"participantAId": ids[0], "participantBId": ids[1]},
        headers=auth_headers(organiser),
    )
    draw = client.post(f"/api/groups/{group_id}/draw", headers=auth_headers(organiser))
    assert draw.status_code == 400
    assert "exclusion" in draw.json()["message"].lower()


def test_gift_tracking_and_receipt(client, organiser):
    group_id, members = make_group_with_members(client, organiser, count=3)
    client.post(f"/api/groups/{group_id}/draw", headers=auth_headers(organiser))

    updated = client.patch(
        f"/api/groups/{group_id}/assignment/me/gift",
        json={"giftStatus": "DISPATCHED", "trackingNumber": "AWB123"},
        headers=auth_headers(members[0]),
    )
    assert updated.status_code == 200
    assert updated.json()["assignment"]["giftStatus"] == "DISPATCHED"
    assert updated.json()["assignment"]["trackingNumber"] == "AWB123"

    received = client.post(
        f"/api/groups/{group_id}/assignment/me/received", headers=auth_headers(members[0])
    )
    assert received.status_code == 200
    assert received.json()["receivedConfirmed"] is True


def test_redraw_keeps_purchased_gifts(client, organiser):
    group_id, members = make_group_with_members(client, organiser, count=4)
    client.post(f"/api/groups/{group_id}/draw", headers=auth_headers(organiser))

    first = client.get(
        f"/api/groups/{group_id}/assignment/me", headers=auth_headers(members[0])
    ).json()["assignment"]["recipient"]["name"]

    client.patch(
        f"/api/groups/{group_id}/assignment/me/gift",
        json={"giftStatus": "PURCHASED"},
        headers=auth_headers(members[0]),
    )

    group = client.get(f"/api/groups/{group_id}", headers=auth_headers(organiser)).json()["group"]
    giver_name = members[0]["user"]["name"]
    # Remove someone who is neither the giver nor their recipient, otherwise the
    # locked pair is legitimately dropped and there is nothing to preserve.
    victim = next(
        member
        for member in group["members"]
        if member["name"] not in {giver_name, first}
    )
    client.delete(
        f"/api/groups/{group_id}/members/{victim['id']}", headers=auth_headers(organiser)
    )

    redraw = client.post(f"/api/groups/{group_id}/reassign", headers=auth_headers(organiser))
    assert redraw.status_code == 200

    still = client.get(
        f"/api/groups/{group_id}/assignment/me", headers=auth_headers(members[0])
    ).json()["assignment"]["recipient"]["name"]
    assert still == first, "a purchased gift keeps its recipient"


def test_addresses_are_per_user(client, organiser):
    created = client.post(
        "/api/addresses",
        json={"label": "Home", "line": "flat no -503B wing, Seawoods", "phone": "9137780268"},
        headers=auth_headers(organiser),
    )
    assert created.status_code == 201
    assert created.json()["address"]["isDefault"] is True

    other = register(client, "Aarav", "aarav2@example.com")
    assert client.get("/api/addresses", headers=auth_headers(other)).json()["items"] == []
    assert len(client.get("/api/addresses", headers=auth_headers(organiser)).json()["items"]) == 1


def test_voice_note_requires_delivered_gift(client, organiser, monkeypatch):
    group_id, members = make_group_with_members(client, organiser, count=3)
    client.post(f"/api/groups/{group_id}/draw", headers=auth_headers(organiser))

    early = client.post(
        f"/api/groups/{group_id}/assignment/me/voice-note",
        json={"text": "Merry Christmas!", "language": "en-IN"},
        headers=auth_headers(members[0]),
    )
    assert early.status_code == 409
    assert "delivered" in early.json()["message"].lower()

    client.patch(
        f"/api/groups/{group_id}/assignment/me/gift",
        json={"giftStatus": "DELIVERED"},
        headers=auth_headers(members[0]),
    )

    from app.services import sarvam

    monkeypatch.setattr(
        sarvam, "synthesize", lambda text, language, gender="female", style=None: ("QUJD", "audio/mpeg")
    )
    created = client.post(
        f"/api/groups/{group_id}/assignment/me/voice-note",
        json={"text": "Merry Christmas!", "language": "en-IN"},
        headers=auth_headers(members[0]),
    )
    assert created.status_code == 201
    note = created.json()["voiceNote"]
    assert note["audioBase64"] == "QUJD"
    assert note["mimeType"] == "audio/mpeg"

    fetched = client.get(
        f"/api/groups/{group_id}/assignment/me/voice-note", headers=auth_headers(members[0])
    )
    assert fetched.json()["voiceNote"]["text"] == "Merry Christmas!"


def test_voice_note_without_key_is_a_clear_error(client, organiser):
    group_id, members = make_group_with_members(client, organiser, count=3)
    client.post(f"/api/groups/{group_id}/draw", headers=auth_headers(organiser))
    client.patch(
        f"/api/groups/{group_id}/assignment/me/gift",
        json={"giftStatus": "DELIVERED"},
        headers=auth_headers(members[0]),
    )
    response = client.post(
        f"/api/groups/{group_id}/assignment/me/voice-note",
        json={"text": "Hello", "language": "en-IN"},
        headers=auth_headers(members[0]),
    )
    assert response.status_code == 409
    assert "SARVAM_API_KEY" in response.json()["message"]
