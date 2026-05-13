import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://filtration-growth-ai.preview.emergentagent.com").rstrip("/")
EMAIL = "demo@midwestfiltration.com"
PASSWORD = "Midwest123!"


@pytest.fixture(scope="module")
def token():
    r = requests.post(f"{BASE_URL}/api/auth/login", json={"email": EMAIL, "password": PASSWORD}, timeout=20)
    assert r.status_code == 200, r.text
    return r.json()["token"]


@pytest.fixture(scope="module")
def auth_headers(token):
    return {"Authorization": f"Bearer {token}"}


# ---- Auth ----
class TestAuth:
    def test_login_success(self):
        r = requests.post(f"{BASE_URL}/api/auth/login", json={"email": EMAIL, "password": PASSWORD}, timeout=20)
        assert r.status_code == 200
        data = r.json()
        assert "token" in data and isinstance(data["token"], str) and len(data["token"]) > 10
        assert data["user"]["email"] == EMAIL
        assert data["user"]["role"] == "admin"

    def test_login_invalid(self):
        r = requests.post(f"{BASE_URL}/api/auth/login", json={"email": EMAIL, "password": "wrong"}, timeout=20)
        assert r.status_code == 401

    def test_me_with_token(self, auth_headers):
        r = requests.get(f"{BASE_URL}/api/auth/me", headers=auth_headers, timeout=20)
        assert r.status_code == 200
        data = r.json()
        assert data["email"] == EMAIL
        assert "id" in data

    def test_me_without_token(self):
        r = requests.get(f"{BASE_URL}/api/auth/me", timeout=20)
        assert r.status_code == 401

    def test_logout(self):
        r = requests.post(f"{BASE_URL}/api/auth/logout", timeout=20)
        assert r.status_code == 200
        assert r.json().get("ok") is True


# ---- Dashboard / Static ----
class TestDashboard:
    def test_dashboard_metrics(self, auth_headers):
        r = requests.get(f"{BASE_URL}/api/dashboard/metrics", headers=auth_headers, timeout=20)
        assert r.status_code == 200
        d = r.json()
        for key in ["kpis", "leads_by_industry", "inquiry_volume", "campaign_performance", "engagement"]:
            assert key in d
        assert len(d["kpis"]) == 6
        assert all("label" in k and "value" in k for k in d["kpis"])

    def test_dashboard_unauth(self):
        r = requests.get(f"{BASE_URL}/api/dashboard/metrics", timeout=20)
        assert r.status_code == 401


class TestLeads:
    def test_get_leads(self, auth_headers):
        r = requests.get(f"{BASE_URL}/api/leads", headers=auth_headers, timeout=20)
        assert r.status_code == 200
        leads = r.json()
        assert isinstance(leads, list) and len(leads) == 6
        for l in leads:
            for f in ["id", "company", "industry", "score", "reasoning", "follow_up", "draft_email", "segment"]:
                assert f in l, f"missing {f} in {l.get('id')}"

    def test_get_lead_by_id(self, auth_headers):
        r = requests.get(f"{BASE_URL}/api/leads/L-1042", headers=auth_headers, timeout=20)
        assert r.status_code == 200
        assert r.json()["id"] == "L-1042"

    def test_get_lead_404(self, auth_headers):
        r = requests.get(f"{BASE_URL}/api/leads/L-9999", headers=auth_headers, timeout=20)
        assert r.status_code == 404


class TestPrompts:
    def test_prompts(self, auth_headers):
        r = requests.get(f"{BASE_URL}/api/prompts", headers=auth_headers, timeout=20)
        assert r.status_code == 200
        prompts = r.json()
        assert len(prompts) >= 9
        cats = {p["category"] for p in prompts}
        assert len(cats) >= 3


class TestRecommendations:
    def test_recs(self, auth_headers):
        r = requests.get(f"{BASE_URL}/api/recommendations", headers=auth_headers, timeout=20)
        assert r.status_code == 200
        recs = r.json()
        assert len(recs) == 6
        for rec in recs:
            for k in ["id", "title", "problem", "solution", "impact", "next_step"]:
                assert k in rec


class TestWorkflow:
    def test_workflow(self, auth_headers):
        r = requests.get(f"{BASE_URL}/api/workflow", headers=auth_headers, timeout=20)
        assert r.status_code == 200
        wf = r.json()
        assert len(wf) == 7
        steps = [w["step"] for w in wf]
        assert steps == [1, 2, 3, 4, 5, 6, 7]


# ---- Mock AI ----
class TestAI:
    def test_inquiry_analyze(self, auth_headers):
        r = requests.post(
            f"{BASE_URL}/api/inquiry/analyze",
            headers=auth_headers,
            json={"text": "We need an urgent quote for food manufacturing filtration for our fresh juice line ASAP."},
            timeout=20,
        )
        assert r.status_code == 200
        d = r.json()
        for k in ["industry", "category", "urgency", "lead_score", "next_action", "draft_email", "follow_up_questions", "owner"]:
            assert k in d
        assert d["industry"] == "Food Manufacturing"
        assert d["urgency"] == "High"
        assert isinstance(d["follow_up_questions"], list) and len(d["follow_up_questions"]) > 0

    def test_inquiry_analyze_empty(self, auth_headers):
        r = requests.post(f"{BASE_URL}/api/inquiry/analyze", headers=auth_headers, json={"text": "   "}, timeout=20)
        assert r.status_code == 400

    def test_content_generate(self, auth_headers):
        r = requests.post(
            f"{BASE_URL}/api/content/generate",
            headers=auth_headers,
            json={
                "content_type": "Email campaign",
                "audience": "Food Manufacturing",
                "tone": "professional",
                "goal": "Book a call",
                "key_points": "TCO, changeout reduction",
            },
            timeout=20,
        )
        assert r.status_code == 200
        d = r.json()
        for k in ["content", "subject_lines", "ctas", "brand_voice_score", "suggestions"]:
            assert k in d
        assert len(d["subject_lines"]) >= 1
        assert isinstance(d["brand_voice_score"], int)

    def test_content_improve(self, auth_headers):
        r = requests.post(
            f"{BASE_URL}/api/content/improve",
            headers=auth_headers,
            json={"text": "Our industry-leading and cutting-edge solutions are really very best-in-class"},
            timeout=20,
        )
        assert r.status_code == 200
        d = r.json()
        assert "original" in d and "improved" in d and "brand_voice_score" in d
        assert "industry-leading" not in d["improved"].lower()

    def test_brand_voice_check(self, auth_headers):
        r = requests.post(
            f"{BASE_URL}/api/brand-voice/check",
            headers=auth_headers,
            json={"text": "Our industry-leading filtration cuts changeouts by 38%. Book a demo today."},
            timeout=20,
        )
        assert r.status_code == 200
        d = r.json()
        for k in ["scores", "suggestions", "before", "after"]:
            assert k in d
        for s in ["clarity", "professional_tone", "customer_focus", "technical_accuracy", "brand_consistency"]:
            assert s in d["scores"]

    def test_research_run(self, auth_headers):
        r = requests.post(
            f"{BASE_URL}/api/research/run",
            headers=auth_headers,
            json={
                "industry": "Food Manufacturing",
                "competitor": "Acme Filters",
                "product_category": "Liquid filtration media",
                "goal": "Win switch deals",
            },
            timeout=20,
        )
        assert r.status_code == 200
        d = r.json()
        for k in ["summary", "pain_points", "messaging_opportunities", "campaign_angles", "content_ideas"]:
            assert k in d
        assert len(d["pain_points"]) > 0
