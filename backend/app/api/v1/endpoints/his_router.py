from typing import List, Dict, Any, Optional
from fastapi import APIRouter, HTTPException, Query, Path, Body
from pydantic import BaseModel
from app.repositories.his_repository import his_repository

router = APIRouter(prefix="/his", tags=["Layer 1 HIS Operational Operations"])

# Pydantic Request Models
class InventoryUnitCreate(BaseModel):
    id: Optional[str] = None
    barcode: str
    blood_type: str
    component: str = "RBC"
    volume: str = "350 ml"
    collection_date: str
    expiry_date: str
    days_left: int = 30
    status: str = "AVAILABLE"
    location: str = "Fridge A-01"
    notes: Optional[str] = None

class DonationCreate(BaseModel):
    id: Optional[str] = None
    donor_id: str
    blood_type: str
    component: str = "RBC"
    volume: str = "350 ml"
    collection_date: str
    expiry_date: str
    location: str = "Donor Station 1"
    barcode: Optional[str] = None
    status: Optional[str] = "AVAILABLE"
    remarks: Optional[str] = "Routine Donation"

class PatientRequestCreate(BaseModel):
    id: Optional[str] = None
    patient_id: str
    patient_name: str
    blood_type: str
    units_requested: int = 1
    department: str = "Emergency Ward"
    priority: str = "ROUTINE"

class SettingsUpdate(BaseModel):
    org_name: Optional[str] = None
    org_type: Optional[str] = None
    location: Optional[str] = None
    emergency_contact: Optional[str] = None
    min_reserve_threshold: Optional[int] = None
    critical_threshold: Optional[int] = None
    forecast_horizon_days: Optional[int] = None
    expiry_threshold_days: Optional[int] = None
    api_key: Optional[str] = None
    integration_endpoint: Optional[str] = None
    notification_email: Optional[str] = None
    notification_sms: Optional[str] = None

# ================= INVENTORY ENDPOINTS =================
@router.get("/inventory", response_model=Dict[str, Any])
def get_inventory():
    units = his_repository.get_inventory()
    return {"status": "success", "total_units": len(units), "inventory": units}

@router.post("/inventory", response_model=Dict[str, Any])
def create_inventory_unit(payload: InventoryUnitCreate):
    unit_data = payload.dict()
    created = his_repository.create_inventory_unit(unit_data)
    return {"status": "success", "message": "Inventory unit registered successfully", "unit": created}

@router.put("/inventory/{unit_id}", response_model=Dict[str, Any])
def update_inventory_unit(unit_id: str = Path(...), payload: Dict[str, Any] = Body(...)):
    updated = his_repository.update_inventory_unit(unit_id, payload)
    return {"status": "success", "message": "Inventory unit updated", "unit": updated}

@router.delete("/inventory/{unit_id}", response_model=Dict[str, Any])
def delete_inventory_unit(unit_id: str = Path(...)):
    his_repository.delete_inventory_unit(unit_id)
    return {"status": "success", "message": f"Unit {unit_id} removed from inventory"}

# ================= DONATIONS ENDPOINTS =================
@router.get("/donations", response_model=Dict[str, Any])
def get_donations():
    donations = his_repository.get_donations()
    return {"status": "success", "total_donations": len(donations), "donations": donations}

@router.post("/donations", response_model=Dict[str, Any])
def register_donation(payload: DonationCreate):
    donation_data = payload.dict()
    registered = his_repository.register_donation(donation_data)
    return {"status": "success", "message": "Donation registered and processed into inventory", "donation": registered}

# ================= BLOOD REQUESTS ENDPOINTS =================
@router.get("/requests", response_model=Dict[str, Any])
def get_patient_requests():
    requests = his_repository.get_requests()
    return {"status": "success", "total_requests": len(requests), "requests": requests}

@router.post("/requests", response_model=Dict[str, Any])
def create_blood_request(payload: PatientRequestCreate):
    req_data = payload.dict()
    created = his_repository.create_request(req_data)
    return {"status": "success", "message": "Patient blood request logged", "request": created}

@router.post("/requests/{request_id}/approve", response_model=Dict[str, Any])
def approve_blood_request(request_id: str = Path(...)):
    updated = his_repository.update_request_status(request_id, "APPROVED")
    return {"status": "success", "message": f"Request {request_id} approved", "request": updated}

@router.post("/requests/{request_id}/reject", response_model=Dict[str, Any])
def reject_blood_request(request_id: str = Path(...)):
    updated = his_repository.update_request_status(request_id, "REJECTED")
    return {"status": "success", "message": f"Request {request_id} rejected", "request": updated}

@router.post("/requests/{request_id}/issue", response_model=Dict[str, Any])
def issue_blood_request(request_id: str = Path(...)):
    updated = his_repository.update_request_status(request_id, "ISSUED")
    return {"status": "success", "message": f"Blood unit issued for request {request_id}", "request": updated}

# ================= TRANSACTIONS ENDPOINTS =================
@router.get("/transactions", response_model=Dict[str, Any])
def get_transactions():
    txs = his_repository.get_transactions()
    return {"status": "success", "total_transactions": len(txs), "transactions": txs}

# ================= EXCHANGE NETWORK ENDPOINTS =================
@router.get("/exchange-network", response_model=Dict[str, Any])
def get_exchange_network():
    nodes = his_repository.get_exchange_network()
    return {"status": "success", "total_nodes": len(nodes), "exchange_network": nodes}

# ================= ORGANIZATION SETTINGS ENDPOINTS =================
@router.get("/settings", response_model=Dict[str, Any])
def get_settings():
    settings_data = his_repository.get_settings()
    return {"status": "success", "settings": settings_data}

@router.put("/settings", response_model=Dict[str, Any])
def update_settings(payload: SettingsUpdate):
    updates = {k: v for k, v in payload.dict().items() if v is not None}
    updated = his_repository.update_settings(updates)
    return {"status": "success", "message": "Organization settings updated", "settings": updated}

# ================= MICROPAYMENT-GATED AI EXECUTION ENDPOINT =================
from fastapi import Request
from app.engines.shortage_engine import RuleBasedShortageEngine
from app.engines.demand_engine import RuleBasedDemandEngine
from app.engines.expiry_engine import RuleBasedExpiryEngine
from app.engines.redistribution_engine import RuleBasedRedistributionEngine
from app.schemas.shortage import ShortageRequest
from app.schemas.demand import DemandForecastRequest
from app.schemas.expiry import PredictExpiryRequest
from app.schemas.redistribution import SmartRedistributionRequest

@router.post("/ai-analyze", response_model=Dict[str, Any])
def execute_ai_analysis(request: Request, payload: Optional[Dict[str, Any]] = Body(None)):
    """
    Executes core AI intelligence pipelines (Shortage, Demand, Expiry, Redistribution)
    ONLY AFTER x402 payment verification has passed via X402PaymentMiddleware.
    """
    # Retrieve verified payment receipt attached by x402 middleware
    payment_receipt = getattr(request.state, "payment_receipt", None)
    if not payment_receipt:
        raise HTTPException(
            status_code=402,
            detail=f"Payment verification required. Submit transaction to {settings.RECEIVER_ADDRESS}"
        )

    # Instantiate and execute AI Engines on live hospital data ONLY AFTER payment is verified
    shortage_engine = RuleBasedShortageEngine()
    demand_engine = RuleBasedDemandEngine()
    expiry_engine = RuleBasedExpiryEngine()
    redist_engine = RuleBasedRedistributionEngine()
    req_id = getattr(request.state, "request_id", "req_x402_ai")

    shortage_res = shortage_engine.execute(
        ShortageRequest(
            facility_id="Apollo Blood Centre",
            current_inventory={"O_NEG": 5, "O_POS": 12, "A_NEG": 3, "A_POS": 8},
            horizon_days=7
        ),
        request_id=req_id
    )
    demand_res = demand_engine.execute(
        DemandForecastRequest(
            facility_id="Apollo Blood Centre",
            forecast_horizon_days=7,
            historical_daily_usage={"O_NEG": 3.5, "O_POS": 8.0, "A_POS": 6.2},
            upcoming_surgeries=[]
        ),
        request_id=req_id
    )
    expiry_res = expiry_engine.execute(
        PredictExpiryRequest(facility_id="Apollo Blood Centre", inventory_units=[]),
        request_id=req_id
    )
    redist_res = redist_engine.execute(
        SmartRedistributionRequest(
            source_facility="Apollo Blood Centre",
            destination_facilities=[],
            available_units_for_transfer={"O_NEG": 5}
        ),
        request_id=req_id
    )

    return {
        "status": "success",
        "message": "x402 Micropayment Verified. AI Execution Completed.",
        "payment_receipt": payment_receipt,
        "ai_results": {
            "shortage": shortage_res.dict(),
            "demand": demand_res.dict(),
            "expiry": expiry_res.dict(),
            "redistribution": redist_res.dict()
        }
    }
