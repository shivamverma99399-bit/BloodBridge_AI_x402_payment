import sys
import os
import json
from starlette.testclient import TestClient

# Ensure current backend directory is in python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from main import app

client = TestClient(app)

def run_tests():
    passed = 0
    failed = 0
    total = 0

    def assert_test(name, condition, details=""):
        nonlocal passed, failed, total
        total += 1
        if condition:
            passed += 1
            print(f"  [PASS] {name}")
        else:
            failed += 1
            print(f"  [FAIL] {name} -> {details}")

    print("==================================================")
    print("  BLOODBRIDGE AI - COMPLETE BACKEND & PAYMENT TEST")
    print("==================================================")

    # 1. Health check
    print("\n--- 1. Health Endpoint ---")
    r = client.get("/health")
    assert_test("GET /health status 200", r.status_code == 200, f"Status: {r.status_code}")
    data = r.json()
    assert_test("GET /health healthy status", data.get("status") == "healthy", str(data))

    # 2. HIS Inventory Operations
    print("\n--- 2. HIS Inventory Operations ---")
    r = client.get("/api/v1/his/inventory")
    assert_test("GET /api/v1/his/inventory status 200", r.status_code == 200, str(r.status_code))
    inv = r.json().get("inventory", [])
    assert_test("GET inventory returns list", isinstance(inv, list) and len(inv) > 0, f"Len: {len(inv)}")

    # Add Inventory Unit
    new_unit = {
        "barcode": "BB-TEST-999",
        "blood_type": "O-",
        "component": "RBC",
        "volume": "350 ml",
        "collection_date": "2026-08-01",
        "expiry_date": "2026-09-12",
        "days_left": 24,
        "status": "AVAILABLE",
        "location": "Fridge Test-01"
    }
    r = client.post("/api/v1/his/inventory", json=new_unit)
    assert_test("POST /api/v1/his/inventory status 200", r.status_code == 200, str(r.status_code))
    created_unit = r.json().get("unit", {})
    created_id = created_unit.get("id")
    assert_test("POST inventory unit created with ID", bool(created_id), str(created_unit))

    # Update Inventory Unit
    if created_id:
        r = client.put(f"/api/v1/his/inventory/{created_id}", json={"location": "Fridge Test-02"})
        assert_test("PUT /api/v1/his/inventory/{id} status 200", r.status_code == 200, str(r.status_code))

        # Delete test unit
        r = client.delete(f"/api/v1/his/inventory/{created_id}")
        assert_test("DELETE /api/v1/his/inventory/{id} status 200", r.status_code == 200, str(r.status_code))

    # 3. Donations & Requests Endpoints
    print("\n--- 3. Donations, Requests, Transactions, Settings ---")
    r = client.get("/api/v1/his/donations")
    assert_test("GET /api/v1/his/donations status 200", r.status_code == 200, str(r.status_code))

    r = client.get("/api/v1/his/requests")
    assert_test("GET /api/v1/his/requests status 200", r.status_code == 200, str(r.status_code))

    r = client.get("/api/v1/his/transactions")
    assert_test("GET /api/v1/his/transactions status 200", r.status_code == 200, str(r.status_code))

    r = client.get("/api/v1/his/exchange-network")
    assert_test("GET /api/v1/his/exchange-network status 200", r.status_code == 200, str(r.status_code))

    r = client.get("/api/v1/his/settings")
    assert_test("GET /api/v1/his/settings status 200", r.status_code == 200, str(r.status_code))

    # 4. Analytics Usage Endpoint
    print("\n--- 4. Analytics Usage Endpoint ---")
    r = client.get("/api/v1/analytics/usage", headers={"Authorization": "Bearer bb_live_demo_key_994028"})
    assert_test("GET /api/v1/analytics/usage with Bearer token status 200", r.status_code == 200, str(r.status_code))

    # 5. x402 Micropayment Enforcement Tests (HTTP 402)
    print("\n--- 5. x402 Micropayment Protocol Enforcement ---")
    shortage_payload = {
        "facility_id": "HOSP-NYC-402",
        "horizon_days": 14,
        "current_inventory": {"O_NEG": 12, "O_POS": 45, "A_NEG": 8, "B_POS": 22},
        "scheduled_surgeries_count": 84
    }

    # Test 5.1: Call without payment header -> MUST return HTTP 402 Payment Required
    r = client.post("/api/v1/predict-shortage", json=shortage_payload)
    assert_test("Calling /predict-shortage without payment returns HTTP 402", r.status_code == 402, f"Status: {r.status_code}")
    res_402 = r.json()
    assert_test("402 response includes x402 config with Algorand network", res_402.get("x402", {}).get("network") == "algorand:testnet", str(res_402))
    assert_test("402 response includes correct receiver address", bool(res_402.get("x402", {}).get("payTo")), str(res_402))
    assert_test("402 response includes X-402-Required header", r.headers.get("X-402-Required") == "true" or r.headers.get("x-402-required") == "true", str(r.headers))

    # Test 5.2: Call /his/ai-analyze without payment -> MUST return HTTP 402
    r = client.post("/api/v1/his/ai-analyze", json={"analysis_type": "ALL"})
    assert_test("Calling /his/ai-analyze without payment returns HTTP 402", r.status_code == 402, f"Status: {r.status_code}")

    # Test 5.3: Call with invalid txid -> MUST return HTTP 402
    r = client.post("/api/v1/predict-shortage", json=shortage_payload, headers={"X-402-Payment-TxID": "invalid_tx_123"})
    assert_test("Calling /predict-shortage with invalid tx returns HTTP 402", r.status_code == 402, f"Status: {r.status_code}")

    # Test 5.4: Call with valid 52-char Algorand Base32 TxID -> MUST return HTTP 200
    mock_algorand_txid = "OGB7F322NYV4C42O77GOG5XVRF2ZEXY5LUGK7Y5O4QJ3E65Y7R2Q"
    r = client.post(
        "/api/v1/predict-shortage",
        json=shortage_payload,
        headers={"X-402-Payment-TxID": mock_algorand_txid}
    )
    assert_test("Calling /predict-shortage with valid x402 payment returns HTTP 200", r.status_code == 200, f"Status: {r.status_code}, detail: {r.text}")
    if r.status_code == 200:
        pred_data = r.json()
        assert_test("Prediction contains confidence score", "confidence" in pred_data and pred_data["confidence"] > 0, str(pred_data))
        assert_test("Prediction contains reasoning and recommendation", bool(pred_data.get("reasoning")) and bool(pred_data.get("recommendation")), str(pred_data))

    # Test 5.5: Hospital AI Command Center /his/ai-analyze execution with x402 payment
    r = client.post(
        "/api/v1/his/ai-analyze",
        json={"analysis_type": "ALL", "facility_id": "HOSP_METRO_01"},
        headers={"X-402-Payment-TxID": mock_algorand_txid}
    )
    assert_test("Calling /his/ai-analyze with valid x402 payment returns HTTP 200", r.status_code == 200, f"Status: {r.status_code}")
    if r.status_code == 200:
        ai_cmd_data = r.json()
        assert_test("AI analyze includes verified payment receipt", "payment_receipt" in ai_cmd_data, str(ai_cmd_data))
        assert_test("AI analyze includes shortage, demand, expiry, redistribution results", "ai_results" in ai_cmd_data, str(ai_cmd_data))

    # 6. All AI Intelligence Endpoints Execution with x402 Payment
    print("\n--- 6. All AI Intelligence Pipelines (with x402 Payment) ---")

    # Demand Forecasting
    demand_payload = {
        "facility_id": "METRO-TRAUMA-1",
        "forecast_horizon_days": 14,
        "historical_daily_usage": {"O_NEG": 3.5, "O_POS": 8.0, "A_POS": 6.2},
        "upcoming_surgeries": [{"procedure": "CARDIAC_CABG", "blood_units_needed": 4}],
        "seasonal_factor": 1.1
    }
    r = client.post("/api/v1/predict-demand", json=demand_payload, headers={"X-402-Payment-TxID": mock_algorand_txid})
    assert_test("POST /api/v1/predict-demand with payment returns HTTP 200", r.status_code == 200, f"Status: {r.status_code}")

    r = client.post("/api/v1/demand-forecast", json=demand_payload, headers={"X-402-Payment-TxID": mock_algorand_txid})
    assert_test("POST /api/v1/demand-forecast with payment returns HTTP 200", r.status_code == 200, f"Status: {r.status_code}")

    # Expiry Prediction
    expiry_payload = {
        "facility_id": "HOSP-SUBURBAN-12",
        "inventory_units": [
            {"unit_id": "U-1093", "blood_type": "O_POS", "component_type": "RBC", "days_to_expiration": 3},
            {"unit_id": "U-1094", "blood_type": "A_NEG", "component_type": "RBC", "days_to_expiration": 5}
        ]
    }
    r = client.post("/api/v1/predict-expiry", json=expiry_payload, headers={"X-402-Payment-TxID": mock_algorand_txid})
    assert_test("POST /api/v1/predict-expiry with payment returns HTTP 200", r.status_code == 200, f"Status: {r.status_code}")

    # Smart Redistribution
    redist_payload = {
        "source_facility": "REGIONAL-BLOOD-HUB-A",
        "destination_facilities": [
            {"facility_id": "ST-JUDE-HOSPITAL", "required_units": {"O_NEG": 5, "O_POS": 10}, "distance_km": 14.2}
        ],
        "available_units_for_transfer": {"O_NEG": 10, "O_POS": 20},
        "max_transit_time_mins": 45
    }
    r = client.post("/api/v1/recommend-redistribution", json=redist_payload, headers={"X-402-Payment-TxID": mock_algorand_txid})
    assert_test("POST /api/v1/recommend-redistribution with payment returns HTTP 200", r.status_code == 200, f"Status: {r.status_code}")

    r = client.post("/api/v1/smart-redistribution", json=redist_payload, headers={"X-402-Payment-TxID": mock_algorand_txid})
    assert_test("POST /api/v1/smart-redistribution with payment returns HTTP 200", r.status_code == 200, f"Status: {r.status_code}")

    # Emergency Response Dispatch
    emergency_payload = {
        "incident_id": "MCI-2026-904",
        "trauma_center_id": "CENTRAL-TRAUMA-1",
        "required_o_neg": 40,
        "required_o_pos": 80,
        "severity_tier": "MASS_CASUALTY_TIER_1"
    }
    r = client.post("/api/v1/emergency-dispatch", json=emergency_payload, headers={"X-402-Payment-TxID": mock_algorand_txid})
    assert_test("POST /api/v1/emergency-dispatch with payment returns HTTP 200", r.status_code == 200, f"Status: {r.status_code}")

    r = client.post("/api/v1/emergency-response", json=emergency_payload, headers={"X-402-Payment-TxID": mock_algorand_txid})
    assert_test("POST /api/v1/emergency-response with payment returns HTTP 200", r.status_code == 200, f"Status: {r.status_code}")

    # Explainable AI Audit Trail
    explain_payload = {
        "prediction_id": "PRED-99402",
        "endpoint_name": "/api/v1/predict-shortage",
        "input_payload": {"facility_id": "HOSP-NYC-402"}
    }
    r = client.post("/api/v1/explain-decision", json=explain_payload, headers={"X-402-Payment-TxID": mock_algorand_txid})
    assert_test("POST /api/v1/explain-decision with payment returns HTTP 200", r.status_code == 200, f"Status: {r.status_code}")

    r = client.post("/api/v1/explain-ai", json=explain_payload, headers={"X-402-Payment-TxID": mock_algorand_txid})
    assert_test("POST /api/v1/explain-ai with payment returns HTTP 200", r.status_code == 200, f"Status: {r.status_code}")

    # 7. Advanced AI Capabilities (Compatibility, Copilot, Donor Outreach, Hash Attestation)
    print("\n--- 7. Advanced AI Capabilities (Compatibility, Copilot, Donor Recall, Attestation) ---")

    # Compatibility & Safe Substitution
    compat_payload = {
        "recipient_blood_group": "A-NEG",
        "component_type": "RBC",
        "units_required": 4,
        "current_inventory": {"O-NEG": 5, "O-POS": 10, "A-NEG": 1, "A-POS": 8}
    }
    r = client.post("/api/v1/compatibility/crossmatch", json=compat_payload, headers={"X-402-Payment-TxID": mock_algorand_txid})
    assert_test("POST /api/v1/compatibility/crossmatch returns HTTP 200", r.status_code == 200, f"Status: {r.status_code}")
    if r.status_code == 200:
        c_res = r.json()
        assert_test("Compatibility output contains compatible donors", len(c_res.get("prediction", {}).get("compatible_donor_groups", [])) > 0, str(c_res))
        assert_test("Compatibility output contains substitution recommendation", "substitution_recommendation" in c_res.get("prediction", {}), str(c_res))
        assert_test("Compatibility output contains audit hash", bool(c_res.get("prediction", {}).get("clinical_audit_hash")), str(c_res))

    # AI Clinical Copilot Briefing
    copilot_payload = {
        "facility_id": "Apollo Blood Centre",
        "time_horizon_days": 7
    }
    r = client.post("/api/v1/copilot/briefing", json=copilot_payload, headers={"X-402-Payment-TxID": mock_algorand_txid})
    assert_test("POST /api/v1/copilot/briefing returns HTTP 200", r.status_code == 200, f"Status: {r.status_code}")
    if r.status_code == 200:
        cop_res = r.json()
        assert_test("Copilot briefing contains executive summary", bool(cop_res.get("prediction", {}).get("executive_summary")), str(cop_res))
        assert_test("Copilot briefing contains action items", len(cop_res.get("prediction", {}).get("action_items", [])) > 0, str(cop_res))
        assert_test("Copilot briefing contains attestation state hash", bool(cop_res.get("prediction", {}).get("attestation_state_hash")), str(cop_res))

    # AI Clinical Copilot Query (Q&A)
    q_payload = {"query": "What is our O-NEG reserve buffer status?"}
    r = client.post("/api/v1/copilot/query", json=q_payload, headers={"X-402-Payment-TxID": mock_algorand_txid})
    assert_test("POST /api/v1/copilot/query returns HTTP 200", r.status_code == 200, f"Status: {r.status_code}")
    if r.status_code == 200:
        q_res = r.json()
        assert_test("Copilot query answers question with clinical intent", bool(q_res.get("prediction", {}).get("answer")), str(q_res))

    # Predictive Voluntary Donor Outreach
    donor_payload = {
        "facility_id": "Apollo Blood Centre",
        "target_blood_groups": ["O-NEG", "A-NEG"],
        "max_donors_to_recall": 5
    }
    r = client.post("/api/v1/donor-outreach/recommendations", json=donor_payload, headers={"X-402-Payment-TxID": mock_algorand_txid})
    assert_test("POST /api/v1/donor-outreach/recommendations returns HTTP 200", r.status_code == 200, f"Status: {r.status_code}")
    if r.status_code == 200:
        d_res = r.json()
        assert_test("Donor outreach identifies eligible candidates", len(d_res.get("prediction", {}).get("recommended_candidates", [])) > 0, str(d_res))
        assert_test("Donor outreach calculates predicted yield", d_res.get("prediction", {}).get("predicted_yield_units", 0) > 0, str(d_res))

    print("\n==================================================")
    print(f"  TOTAL RESULTS: {passed}/{total} PASSED, {failed} FAILED")
    print("==================================================")
    return failed == 0

if __name__ == "__main__":
    success = run_tests()
    sys.exit(0 if success else 1)
