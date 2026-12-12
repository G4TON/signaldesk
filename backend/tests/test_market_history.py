"""Tests for historical stock vs benchmark comparison endpoint."""

from fastapi.testclient import TestClient

from app.core.config import get_settings
from app.services import market_data


def test_history_endpoint_returns_empty_in_snapshot_only_mode(client: TestClient) -> None:
    resp = client.get("/api/v1/instruments/NSE:TCS/history?window=6M")
    assert resp.status_code == 200
    data = resp.json()
    assert data["instrument_id"] == "NSE:TCS"
    assert data["benchmark"] == "NIFTY 50"
    assert data["window"] == "6M"
    assert data["points"] == []


def test_history_endpoint_rebases_and_aligns_synthetic_series(
    client: TestClient, monkeypatch
) -> None:
    monkeypatch.setenv("SIGNALDESK_MARKET_DATA_MODE", "auto")
    get_settings.cache_clear()
    market_data._HISTORY_CACHE.clear()

    def fake_closes(symbol: str, period: str, timeout_seconds: float) -> dict[str, float]:
        if symbol == "^NSEI":
            return {
                "2026-12-01": 24000.0,
                "2026-12-02": 24240.0,
                "2026-12-03": 24480.0,
            }
        return {
            "2026-12-01": 100.0,
            "2026-12-02": 105.0,
            "2026-12-03": 110.0,
        }

    monkeypatch.setattr(market_data, "_download_yf_closes", fake_closes)

    resp = client.get("/api/v1/instruments/NSE:TCS/history?window=1M")
    assert resp.status_code == 200
    body = resp.json()
    assert len(body["points"]) == 3
    assert body["points"][0]["stock_rebased"] == 100.0
    assert body["points"][0]["benchmark_rebased"] == 100.0
    assert body["points"][2]["stock_rebased"] == 110.0
    assert body["points"][2]["benchmark_rebased"] == 102.0
    get_settings.cache_clear()
