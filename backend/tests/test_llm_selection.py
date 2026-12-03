"""
Unit tests for model registry, per-request LLM override, /api/models, and error mapping.
All tests are mocked — no network or live LLM calls.
"""

from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient
from pydantic_ai.exceptions import ModelAPIError, ModelHTTPError

from app.core import config as config_module
from app.core import model_registry
from app.main import app
from app.services.drafting import DraftResult
from app.services.llm_selection import ALL_AGENTS, RATE_LIMIT_DETAIL, UnknownModelError, use_model
from app.services.pipeline import Citation, PipelineOutcome, PipelineResult
from tests.test_api import FakeSupabaseClient, _AuthenticatedTestClient


@pytest.fixture
def fake_client():
    return FakeSupabaseClient(
        table_data={
            "research_threads": [
                {
                    "id": "thread-1",
                    "user_id": "test-user",
                    "query": "Fourth amendment vehicle search",
                    "result_json": {"outcome": "answered"},
                    "trace_json": {
                        "trace": [
                            {
                                "stage": "reasoning",
                                "data": {
                                    "insufficient_sources": False,
                                    "issue": "Issue",
                                    "rule": "Rule [1]",
                                    "application": "App [1]",
                                    "conclusion": "Conc [1]",
                                    "citations": [],
                                    "addressed_false_premise": False,
                                },
                            },
                            {"stage": "validity_check", "data": {"valid_chunks": []}},
                        ]
                    },
                }
            ],
            "legal_drafts": [],
            "user_credits": [
                {"user_id": "test-user", "balance": 100, "updated_at": "2026-09-27T00:00:00"},
            ],
            "document_templates": [],
        }
    )


@pytest.fixture
def client(fake_client, monkeypatch):
    from app.db import supabase_client as sc_module

    sc_module.get_supabase_client.cache_clear()
    monkeypatch.setattr(sc_module, "get_supabase_client", lambda: fake_client)
    monkeypatch.setattr("app.api.research.get_supabase_client", lambda: fake_client)
    monkeypatch.setattr("app.api.draft.get_supabase_client", lambda: fake_client)
    monkeypatch.setattr("app.services.credits.get_supabase_client", lambda: fake_client)
    monkeypatch.setattr("app.core.auth.get_supabase_client", lambda: fake_client)

    yield _AuthenticatedTestClient(app)


def test_registry_entries_valid_and_unique():
    entries = model_registry.MODEL_REGISTRY
    assert len(entries) >= 5

    non_none_ids = [e.id for e in entries if e.id is not None]
    assert len(non_none_ids) == len(set(non_none_ids))
    assert any(e.id is None and e.label == "Server default" for e in entries)
    assert any(e.provider == "gemini" and e.tier == "free" for e in entries)
    assert any(e.provider == "openrouter" and e.tier == "experimental" for e in entries)

    for entry in entries:
        assert entry.provider in ("gemini", "openrouter")
        assert entry.tier in ("free", "paid", "experimental")
        assert entry.label
        assert entry.note
        if entry.id is not None:
            assert entry.id.startswith(("google:", "openrouter:"))
            assert model_registry.get_model_entry(entry.id) == entry

    assert model_registry.get_model_entry("nonexistent:model") is None


def test_list_models_availability_reflects_keys(monkeypatch):
    monkeypatch.setattr(config_module.settings, "gemini_api_key", "")
    monkeypatch.setattr(config_module.settings, "llm_provider_api_key", "")
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    monkeypatch.delenv("GOOGLE_API_KEY", raising=False)
    monkeypatch.delenv("OPENROUTER_API_KEY", raising=False)

    items = model_registry.list_selectable_models()
    assert all(item["available"] is False for item in items)

    monkeypatch.setattr(config_module.settings, "gemini_api_key", "test-gemini-key")
    items = model_registry.list_selectable_models()
    gemini_items = [i for i in items if i["provider"] == "gemini"]
    openrouter_items = [i for i in items if i["provider"] == "openrouter"]
    assert all(i["available"] is True for i in gemini_items)
    assert all(i["available"] is False for i in openrouter_items)


def test_use_model_none_leaves_agents_untouched():
    for agent in ALL_AGENTS:
        assert agent._override_model.get() is None

    with use_model(None):
        for agent in ALL_AGENTS:
            assert agent._override_model.get() is None

    for agent in ALL_AGENTS:
        assert agent._override_model.get() is None


def test_use_model_overrides_and_restores_all_four_agents(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "dummy-gemini-key")

    for agent in ALL_AGENTS:
        assert agent._override_model.get() is None

    with use_model("google:gemini-3.5-flash-lite"):
        for agent in ALL_AGENTS:
            override_val = agent._override_model.get()
            assert override_val is not None
            assert override_val.value.model_name == "gemini-3.5-flash-lite"

    for agent in ALL_AGENTS:
        assert agent._override_model.get() is None


def test_use_model_restores_agents_on_exception(monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "dummy-gemini-key")

    with pytest.raises(RuntimeError, match="boom"):
        with use_model("google:gemini-3.5-flash-lite"):
            raise RuntimeError("boom")

    for agent in ALL_AGENTS:
        assert agent._override_model.get() is None


def test_use_model_unknown_raises():
    with pytest.raises(UnknownModelError):
        with use_model("does-not-exist:model"):
            pass


def test_get_models_requires_auth():
    fake = FakeSupabaseClient(current_user_id=None)
    with patch("app.core.auth.get_supabase_client", return_value=fake):
        test_client = TestClient(app)
        resp = test_client.get("/api/models", headers={"Authorization": "Bearer bad"})
        assert resp.status_code == 401


def test_get_models_authenticated(client, monkeypatch):
    monkeypatch.setattr(config_module.settings, "gemini_api_key", "dummy-key")
    monkeypatch.setattr(config_module.settings, "llm_provider_api_key", "")
    monkeypatch.delenv("OPENROUTER_API_KEY", raising=False)

    resp = client.get("/api/models")
    assert resp.status_code == 200
    data = resp.json()
    assert isinstance(data, list)
    assert any(m["id"] == "google:gemini-3.5-flash-lite" and m["available"] is True for m in data)
    assert any(m["id"] is None and m["label"] == "Server default" and m["available"] is False for m in data)


def test_research_unknown_model_returns_422_without_llm_or_credit_deduction(client, fake_client):
    with patch("app.api.research.run_pipeline") as mock_pipeline:
        resp = client.post("/api/research", json={"query": "test query", "model": "unknown:bad-model"})
        assert resp.status_code == 422
        mock_pipeline.assert_not_called()
        assert fake_client._table_data["user_credits"][0]["balance"] == 100


def test_draft_unknown_model_returns_422_without_llm_or_credit_deduction(client, fake_client):
    with patch("app.api.draft.draft_document") as mock_draft:
        resp = client.post(
            "/api/draft",
            json={"thread_id": "thread-1", "template_id": "template-1", "model": "unknown:bad-model"},
        )
        assert resp.status_code == 422
        mock_draft.assert_not_called()
        assert fake_client._table_data["user_credits"][0]["balance"] == 100


def test_research_no_model_leaves_agents_unoverridden(client):
    def fake_pipeline(**kwargs):
        for agent in ALL_AGENTS:
            assert agent._override_model.get() is None
        return PipelineResult(outcome=PipelineOutcome.ANSWERED, citations=[])

    with patch("app.api.research.run_pipeline", side_effect=fake_pipeline):
        resp = client.post("/api/research", json={"query": "test query"})
        assert resp.status_code == 200
        assert resp.json()["model_used"] is None


def test_research_with_valid_model_overrides_and_returns_model_used(client, monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "dummy-gemini-key")

    def fake_pipeline(**kwargs):
        for agent in ALL_AGENTS:
            assert agent._override_model.get().value.model_name == "gemini-3.5-flash-lite"
        return PipelineResult(
            outcome=PipelineOutcome.ANSWERED,
            citations=[Citation(marker=1, case_id="c1", case_name="Case", citation="1 U.S. 1", chunk_id="ch1")],
            citations_verified=True,
        )

    with patch("app.api.research.run_pipeline", side_effect=fake_pipeline):
        resp = client.post(
            "/api/research",
            json={"query": "test query", "model": "google:gemini-3.5-flash-lite"},
        )
        assert resp.status_code == 200
        assert resp.json()["model_used"] == "google:gemini-3.5-flash-lite"

    for agent in ALL_AGENTS:
        assert agent._override_model.get() is None


def test_draft_with_valid_model_overrides_and_returns_model_used(client, monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "dummy-gemini-key")

    def fake_draft(**kwargs):
        for agent in ALL_AGENTS:
            assert agent._override_model.get().value.model_name == "gemini-3.5-flash-lite"
        return DraftResult(content_json={"Analysis": "Text"}, verification_status="verified")

    with patch("app.api.draft.draft_document", side_effect=fake_draft):
        resp = client.post(
            "/api/draft",
            json={"thread_id": "thread-1", "template_id": "template-1", "model": "google:gemini-3.5-flash-lite"},
        )
        assert resp.status_code == 200
        assert resp.json()["model_used"] == "google:gemini-3.5-flash-lite"

    for agent in ALL_AGENTS:
        assert agent._override_model.get() is None


def test_research_rate_limit_429_returns_429_and_refunds_credit(client, fake_client, monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "dummy-gemini-key")
    err = ModelHTTPError(status_code=429, model_name="gemini-3.5-flash-lite", body={"error": {"message": "Quota exceeded"}})

    with patch("app.api.research.run_pipeline", side_effect=err), patch("app.api.research.add_credit") as mock_refund:
        resp = client.post(
            "/api/research",
            json={"query": "test query", "model": "google:gemini-3.5-flash-lite"},
        )
        assert resp.status_code == 429
        assert resp.json()["detail"] == RATE_LIMIT_DETAIL
        mock_refund.assert_called_once()


def test_draft_quota_error_returns_429(client, monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "dummy-gemini-key")
    err = ModelAPIError(model_name="gemini-3.5-flash-lite", message="RESOURCE_EXHAUSTED: quota exceeded")

    with patch("app.api.draft.draft_document", side_effect=err):
        resp = client.post(
            "/api/draft",
            json={"thread_id": "thread-1", "template_id": "template-1", "model": "google:gemini-3.5-flash-lite"},
        )
        assert resp.status_code == 429
        assert resp.json()["detail"] == RATE_LIMIT_DETAIL


def test_research_provider_error_readable_message(client, monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "dummy-gemini-key")
    err = ModelHTTPError(
        status_code=401,
        model_name="gemini-3.5-flash-lite",
        body={"error": {"message": "API key not valid."}},
    )

    with patch("app.api.research.run_pipeline", side_effect=err):
        resp = client.post(
            "/api/research",
            json={"query": "test query", "model": "google:gemini-3.5-flash-lite"},
        )
        assert resp.status_code == 500
        assert "API key not valid." in resp.json()["detail"]
