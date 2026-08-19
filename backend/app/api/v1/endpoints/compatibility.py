import uuid
from datetime import datetime
from fastapi import APIRouter
from app.schemas.compatibility import (
    CompatibilityRequest,
    CompatibilityResponseOutput,
    CompatibilityMatrixItem
)
from app.schemas.common import StandardResponse
from app.engines.compatibility_engine import (
    compatibility_engine,
    normalize_blood_group,
    SPECIAL_DESIGNATIONS
)
from app.repositories.his_repository import his_repository

router = APIRouter()

@router.post("/crossmatch", response_model=StandardResponse[CompatibilityResponseOutput], summary="ABO/Rh(D) Compatibility & Safe Substitution")
@router.post("/check", response_model=StandardResponse[CompatibilityResponseOutput], include_in_schema=False)
async def check_blood_compatibility(payload: CompatibilityRequest):
    req_id = f"compat_{uuid.uuid4().hex[:8]}"
    norm_recipient = normalize_blood_group(payload.recipient_blood_group)
    
    # Get live inventory counts if none supplied
    inv = payload.current_inventory
    if not inv:
        live_inv = his_repository.get_inventory()
        inv = {}
        for u in live_inv:
            if u.get("status") in ["AVAILABLE", "NEAR EXPIRY", "CRITICAL EXPIRY"]:
                bg = normalize_blood_group(u.get("blood_type", "O-POS"))
                inv[bg] = inv.get(bg, 0) + 1

    compatible_donors = compatibility_engine.get_compatible_donors(norm_recipient, payload.component_type)
    substitution_data = compatibility_engine.calculate_safe_substitution(
        target_group=norm_recipient,
        needed_units=payload.units_required,
        available_inventory=inv or {},
        component=payload.component_type
    )

    all_groups = ["O-NEG", "O-POS", "A-NEG", "A-POS", "B-NEG", "B-POS", "AB-NEG", "AB-POS"]
    matrix = []
    for bg in all_groups:
        is_direct = bg == norm_recipient
        is_compat = bg in compatible_donors
        prio = 1 if is_direct else (2 if bg == "O-NEG" else (3 if is_compat else 99))
        matrix.append(CompatibilityMatrixItem(
            blood_group=bg,
            is_direct_match=is_direct,
            is_safe_substitute=is_compat,
            crossmatch_priority=prio,
            special_notes=SPECIAL_DESIGNATIONS.get(bg)
        ))

    # Sort matrix by priority
    matrix.sort(key=lambda x: x.crossmatch_priority)

    state_hash = compatibility_engine.generate_prediction_hash({
        "recipient": norm_recipient,
        "component": payload.component_type,
        "substitution": substitution_data,
        "timestamp": datetime.now().isoformat()
    })

    output = CompatibilityResponseOutput(
        recipient_blood_group=norm_recipient,
        component_type=payload.component_type,
        universal_donor_buffer="O-NEG (RBC) / AB-POS (Plasma)",
        compatible_donor_groups=compatible_donors,
        substitution_recommendation=substitution_data,
        compatibility_matrix=matrix,
        clinical_audit_hash=state_hash
    )

    return StandardResponse[CompatibilityResponseOutput](
        request_id=req_id,
        model="BloodBridge AI Compatibility & Safe Substitution Engine",
        model_version="3.2.0",
        prediction=output,
        confidence=0.99,
        reasoning=f"Verified ABO and Rh(D) compatibility for recipient {norm_recipient} ({payload.component_type}). Allocated {substitution_data['total_allocated']}/{payload.units_required} units across safe compatible donor blood groups.",
        supporting_evidence=[
            {"metric": "Compatible Donor Blood Types", "value": ", ".join(compatible_donors)},
            {"metric": "Safety Allocation Tier", "value": substitution_data["safety_tier"]},
            {"metric": "Crossmatch Requirement", "value": "Mandatory" if substitution_data["is_crossmatch_required"] else "Standard"}
        ],
        recommendation=substitution_data["clinical_notes"]
    )
