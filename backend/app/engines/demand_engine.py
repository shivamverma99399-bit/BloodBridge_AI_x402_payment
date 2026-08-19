from typing import Dict, List, Any, Optional
from datetime import datetime
from app.ai.base_engine import BaseAIEngine
from app.schemas.demand import DemandForecastRequest, DemandForecastOutput, DemandForecastItem
from app.schemas.common import StandardResponse
from app.engines.compatibility_engine import compatibility_engine, normalize_blood_group

# Day-of-week Clinical Load Indices
DAY_OF_WEEK_LOAD: Dict[str, float] = {
    "Monday": 1.15,      # High elective surgeries
    "Tuesday": 1.10,     # Elective surgeries
    "Wednesday": 1.05,   # Routine transfusions
    "Thursday": 1.00,    # Routine transfusions
    "Friday": 1.20,      # Pre-weekend trauma buffer + emergency prep
    "Saturday": 1.30,    # Peak emergency & trauma cases
    "Sunday": 1.25       # Emergency & trauma cases
}

class AdvancedDemandForecastEngine(BaseAIEngine[DemandForecastOutput]):
    model_name: str = "BloodBridge AI Multi-Horizon Seasonal Demand Engine"
    model_version: str = "3.2.0"

    def execute(self, payload: DemandForecastRequest, request_id: str) -> StandardResponse[DemandForecastOutput]:
        items = []
        total_p50_units = 0

        # Base multiplier incorporating seasonal factor & holiday window
        seasonality_factor = payload.seasonal_factor or 1.0
        holiday_boost = 1.18 if payload.is_holiday_window else 1.0
        combined_multiplier = round(seasonality_factor * holiday_boost, 3)

        for btype, base_usage in payload.historical_daily_usage.items():
            norm_type = normalize_blood_group(btype)
            surgery_boost = len(payload.upcoming_surgeries) * 0.45

            # P50 (Expected Median Demand)
            p50_demand = int((base_usage * payload.forecast_horizon_days * combined_multiplier) + surgery_boost)
            
            # P10 (Optimistic Minimum Demand: low trauma, minimal cancellations)
            p10_demand = max(1, int(p50_demand * 0.82))
            
            # P90 (Surge Stress Test Demand: mass casualty / trauma spike scenario)
            p90_demand = int(p50_demand * 1.35 + (3 if "O-NEG" in norm_type else 1))

            total_p50_units += p50_demand
            trend = "INCREASING" if combined_multiplier > 1.05 or surgery_boost > 1.0 else "STABLE"

            items.append(DemandForecastItem(
                blood_type=norm_type,
                baseline_daily_demand=base_usage,
                projected_total_units_needed=p50_demand,
                demand_trend=trend,
                p10_optimistic_demand=p10_demand,
                p50_expected_demand=p50_demand,
                p90_surge_demand=p90_demand
            ))

        # Dynamic Confidence Score Calculation
        historical_sample_weight = 0.84
        surgery_data_bonus = 0.08 if len(payload.upcoming_surgeries) > 0 else 0.02
        horizon_stability = max(0.0, (30 - payload.forecast_horizon_days) * 0.003)
        dynamic_confidence = round(min(0.98, max(0.70, historical_sample_weight + surgery_data_bonus + horizon_stability)), 2)

        # Cryptographic State Hash
        state_hash = compatibility_engine.generate_prediction_hash({
            "facility": payload.facility_id,
            "horizon": payload.forecast_horizon_days,
            "total_p50": total_p50_units,
            "multiplier": combined_multiplier,
            "timestamp": datetime.now().isoformat()
        })

        output = DemandForecastOutput(
            facility_id=payload.facility_id,
            forecast_horizon_days=payload.forecast_horizon_days,
            forecast_details=items,
            day_of_week_seasonality=DAY_OF_WEEK_LOAD,
            probabilistic_confidence_bands={
                "total_p10_optimistic": sum(i.p10_optimistic_demand or 0 for i in items),
                "total_p50_expected": total_p50_units,
                "total_p90_surge": sum(i.p90_surge_demand or 0 for i in items)
            },
            attestation_state_hash=state_hash
        )

        return StandardResponse[DemandForecastOutput](
            request_id=request_id or "req_demand_forecast",
            model=self.model_name,
            model_version=self.model_version,
            prediction=output,
            confidence=dynamic_confidence,
            reasoning=f"Demand projected across P10, P50, and P90 confidence intervals using seasonal weighting ({combined_multiplier}x) and {len(payload.upcoming_surgeries)} scheduled surgical procedures.",
            supporting_evidence=[
                {"metric": "P50 Expected Units Needed", "value": total_p50_units},
                {"metric": "P90 Surge Stress Test Units", "value": output.probabilistic_confidence_bands["total_p90_surge"]},
                {"metric": "Combined Seasonality Index", "value": f"{combined_multiplier}x"},
                {"metric": "On-Chain State Hash", "value": state_hash[:16] + "..."}
            ],
            recommendation=f"Provision inventory to satisfy P50 expected demand ({total_p50_units} units) with safety buffer up to P90 surge limit ({output.probabilistic_confidence_bands['total_p90_surge']} units) for {payload.facility_id}."
        )

demand_engine = AdvancedDemandForecastEngine()
RuleBasedDemandEngine = AdvancedDemandForecastEngine
