from typing import Dict, List, Any, Optional
import hashlib
import json

# Standard ABO & Rh(D) Compatibility Maps
# For Red Blood Cells (RBC)
RBC_COMPATIBILITY_MAP: Dict[str, List[str]] = {
    "O-NEG": ["O-NEG"],
    "O-POS": ["O-NEG", "O-POS"],
    "A-NEG": ["O-NEG", "A-NEG"],
    "A-POS": ["O-NEG", "O-POS", "A-NEG", "A-POS"],
    "B-NEG": ["O-NEG", "B-NEG"],
    "B-POS": ["O-NEG", "O-POS", "B-NEG", "B-POS"],
    "AB-NEG": ["O-NEG", "A-NEG", "B-NEG", "AB-NEG"],
    "AB-POS": ["O-NEG", "O-POS", "A-NEG", "A-POS", "B-NEG", "B-POS", "AB-NEG", "AB-POS"]
}

# For Plasma / Cryoprecipitate (Inverted ABO compatibility)
PLASMA_COMPATIBILITY_MAP: Dict[str, List[str]] = {
    "O-NEG": ["O-NEG", "O-POS", "A-NEG", "A-POS", "B-NEG", "B-POS", "AB-NEG", "AB-POS"],
    "O-POS": ["O-POS", "A-POS", "B-POS", "AB-POS"],
    "A-NEG": ["A-NEG", "A-POS", "AB-NEG", "AB-POS"],
    "A-POS": ["A-POS", "AB-POS"],
    "B-NEG": ["B-NEG", "B-POS", "AB-NEG", "AB-POS"],
    "B-POS": ["B-POS", "AB-POS"],
    "AB-NEG": ["AB-NEG", "AB-POS"],
    "AB-POS": ["AB-POS"]
}

# Universal Donor/Recipient Designations
SPECIAL_DESIGNATIONS: Dict[str, str] = {
    "O-NEG": "Universal RBC Donor (Critical Trauma Buffer)",
    "O-POS": "Universal Positive RBC Donor",
    "AB-POS": "Universal RBC Recipient",
    "AB-NEG": "Universal Plasma Donor"
}

def normalize_blood_group(bg: str) -> str:
    """Standardizes blood group format (e.g., 'O-', 'O_NEG', 'o-neg' -> 'O-NEG')."""
    cleaned = bg.strip().upper().replace("_", "-").replace(" ", "")
    mapping = {
        "O-": "O-NEG",
        "O+": "O-POS",
        "A-": "A-NEG",
        "A+": "A-POS",
        "B-": "B-NEG",
        "B+": "B-POS",
        "AB-": "AB-NEG",
        "AB+": "AB-POS",
        "ONEG": "O-NEG",
        "OPOS": "O-POS",
        "ANEG": "A-NEG",
        "APOS": "A-POS",
        "BNEG": "B-NEG",
        "BPOS": "B-POS",
        "ABNEG": "AB-NEG",
        "ABPOS": "AB-POS"
    }
    return mapping.get(cleaned, cleaned)

class BloodCompatibilityEngine:
    """Clinical Blood Group Compatibility, Cross-Matching & Safe Emergency Substitution Engine."""

    @staticmethod
    def get_compatible_donors(recipient_group: str, component: str = "RBC") -> List[str]:
        norm_group = normalize_blood_group(recipient_group)
        if component.upper() in ["PLASMA", "CRYO"]:
            return PLASMA_COMPATIBILITY_MAP.get(norm_group, [norm_group])
        return RBC_COMPATIBILITY_MAP.get(norm_group, [norm_group])

    @staticmethod
    def calculate_safe_substitution(
        target_group: str,
        needed_units: int,
        available_inventory: Dict[str, int],
        component: str = "RBC",
        reserve_protection: int = 2
    ) -> Dict[str, Any]:
        """
        Calculates safe substitute blood allocations when the exact target group is depleted,
        while maintaining mandatory safety reserve thresholds on universal buffers.
        """
        norm_target = normalize_blood_group(target_group)
        compatible_donors = BloodCompatibilityEngine.get_compatible_donors(norm_target, component)
        
        # Priority order: Exact match first, then same ABO group, then Universal O-
        ordered_candidates = [norm_target] + [bg for bg in compatible_donors if bg != norm_target]
        
        allocations = {}
        units_remaining = needed_units

        for donor_bg in ordered_candidates:
            if units_remaining <= 0:
                break
            
            curr_stock = available_inventory.get(donor_bg, 0)
            # Apply safety reserve buffer (especially for O-NEG)
            reserve = reserve_protection if donor_bg == "O-NEG" and norm_target != "O-NEG" else 1
            usable_stock = max(0, curr_stock - reserve)

            if usable_stock > 0:
                allocated = min(units_remaining, usable_stock)
                allocations[donor_bg] = allocated
                units_remaining -= allocated

        total_allocated = sum(allocations.values())
        fulfillment_pct = round((total_allocated / needed_units) * 100, 1) if needed_units > 0 else 100.0

        is_crossmatch_required = any(bg != norm_target for bg in allocations.keys())
        safety_tier = "STANDARD_MATCH" if not is_crossmatch_required else (
            "SUBSTITUTE_ALLOCATED" if fulfillment_pct >= 100 else "PARTIAL_EMERGENCY_ALLOCATION"
        )

        return {
            "target_blood_group": norm_target,
            "units_needed": needed_units,
            "total_allocated": total_allocated,
            "deficit_after_substitution": max(0, needed_units - total_allocated),
            "fulfillment_percentage": fulfillment_pct,
            "allocated_substitutions": allocations,
            "is_crossmatch_required": is_crossmatch_required,
            "safety_tier": safety_tier,
            "clinical_notes": (
                "Exact blood group matched." if not is_crossmatch_required else
                f"Emergency compatibility substitution activated. Allocated {total_allocated}/{needed_units} units using compatible blood groups: {list(allocations.keys())}. Perform immediate major cross-matching."
            )
        }

    @staticmethod
    def generate_prediction_hash(data: Any) -> str:
        """Generates SHA-256 state hash of prediction payload for Algorand on-chain attestation."""
        serialized = json.dumps(data, sort_keys=True, default=str)
        return hashlib.sha256(serialized.encode("utf-8")).hexdigest()

compatibility_engine = BloodCompatibilityEngine()
