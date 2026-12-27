"""Run with: pytest. No network or API key needed; the website, search and AI are replaced with fakes."""
import pytest

import server
import site_reader
from site_reader import UserError

SELLER = {"name": "Us", "about": "", "products": [{"name": "Shared Inbox", "what": "Email", "who_for": "Teams"}]}
HIT = {"title": "News", "text": "Opened an office", "url": "https://news.example/1"}


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setenv("ANTHROPIC_API_KEY", "test")
    monkeypatch.setattr(server, "search_web", lambda company=None, queries=None: [HIT])
    return server.app.test_client()


def test_brief_keeps_only_real_products_sources_and_companies(client, monkeypatch):
    monkeypatch.setattr(server, "ask_model", lambda *a: {
        "products": [{"name": "Shared Inbox", "why": "x"}, {"name": "Invented", "why": "x"}],
        "news": [{"text": "a", "date": "", "url": HIT["url"]}, {"text": "b", "date": "", "url": "https://fake.example"}],
        "competitors": [{"name": "Rival", "why": ""}, {"name": "Acme", "why": ""}, {"name": "Stranger", "why": ""}]})
    c = client.post("/api/brief", json={"company": "Acme", "seller": SELLER, "my_list": ["Rival", "Acme"]}).get_json()
    assert [x["name"] for x in c["products"]] == ["Shared Inbox"]
    assert [x["url"] for x in c["news"]] == [HIT["url"]]
    assert [x["name"] for x in c["competitors"]] == ["Rival"]
    assert c["searched"] is True


def test_products_alone_are_enough_to_set_up(client, monkeypatch):
    seen = {}
    def fake(system, messages, *a):
        seen.setdefault("text", messages[0]["content"])
        return {"name": "Us", "about": "", "ideal_customer": "", "products": SELLER["products"]}
    monkeypatch.setattr(server, "ask_model", fake)
    assert client.post("/api/profile", json={"products": "Shared Inbox"}).status_code == 200
    assert "Shared Inbox" in seen["text"]


def test_missing_setup_gives_clear_errors(client):
    assert client.post("/api/profile", json={}).status_code == 400
    assert client.post("/api/brief", json={"company": "Acme"}).status_code == 400


def test_no_key_means_demo_mode(client, monkeypatch):
    monkeypatch.delenv("ANTHROPIC_API_KEY")
    assert client.get("/api/status").get_json() == {"live": False}
    assert client.post("/api/brief", json={"company": "x"}).status_code == 503


def test_only_public_files_are_served(client):
    assert client.get("/").status_code == 200
    for name in ("/.env", "/server.py", "/.git/config"):
        assert client.get(name).status_code == 404


@pytest.mark.parametrize("ip", ["127.0.0.1", "10.0.0.5", "169.254.169.254", "::1"])
def test_private_addresses_are_blocked(monkeypatch, ip):
    monkeypatch.setattr(site_reader.socket, "getaddrinfo", lambda *a, **k: [(0, 0, 0, "", (ip, 443))])
    with pytest.raises(UserError):
        site_reader.check_url("https://looks-normal.example/")


def test_profile_keeps_only_customers_on_the_site_and_traced_competitors(client, monkeypatch):
    monkeypatch.setattr(server, "read_site", lambda url: [("https://us.example", "Trusted by Acme Bank and Delta Air [Image labels: Orbit Retail]")])
    monkeypatch.setattr(server, "search_web", lambda company=None, queries=None: [HIT])
    answers = iter([
        {"name": "Us", "about": "", "ideal_customer": "", "market": "UAE", "products": SELLER["products"],
         "customers": ["Acme Bank", "Orbit Retail", "Invented Corp"], "competitor_searches": ["x"]},
        {"competitors": [{"name": "Rival", "url": HIT["url"], "why": "same"}, {"name": "Ghost", "url": "https://nowhere.example", "why": ""}]}])
    monkeypatch.setattr(server, "ask_model", lambda *a: next(answers))
    p = client.post("/api/profile", json={"url": "us.example"}).get_json()
    assert p["customers"] == ["Acme Bank", "Orbit Retail"]
    assert [c["name"] for c in p["competitors"]] == ["Rival"]
