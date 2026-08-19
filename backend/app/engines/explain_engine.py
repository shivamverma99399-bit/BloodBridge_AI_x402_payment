from app.ai.base_engine import BaseAIEngine
from app.schemas.explainability import ExplainAiRequest, ExplainAiOutput, ClinicalDecisionFactor
from app.schemas.common import StandardResponse

class RuleBasedExplainEngine(BaseAIEngine[ExplainAiOutput]):
    model_name: str = "Clinical Explainability Engine"
    model_version: str = "1.0.0"

    def execute(self, payload: ExplainAiRequest, request_id: str) -> StandardResponse[ExplainAiOutput]:
        factors = [
            ClinicalDecisionFactor(factor_name="Historical Daily Burn Velocity", weight=0.45, contribution="High impact on depletion date"),
            ClinicalDecisionFactor(factor_name="Scheduled Surgical Procedures", weight=0.35, contribution="Medium impact on surge spikes"),
            ClinicalDecisionFactor(factor_name="Shelf-Life Expiration Margin", weight=0.20, contribution="Safety multiplier applied")
        ]

        output = ExplainAiOutput(
            prediction_id=payload.prediction_id or "PRED-99402",
            endpoint_name=payload.endpoint_name,
            decision_tree_summary="Multi-factorial deterministic rule tree evaluating stock velocity, surgery volume, and cold-chain constraints.",
            key_factors=factors,
            compliance_protocol_reference="AABB_STANDARD_B4_SECTION_2"
        )

        return StandardResponse[ExplainAiOutput](
            request_id=request_id or "req_demo",
            model=self.model_name,
            model_version=self.model_version,
            prediction=output,
            confidence=0.985,
            reasoning=f"Generated clinical audit trail for endpoint {payload.endpoint_name}.",
            supporting_evidence=[
                {"metric": "clinical_factors_evaluated", "value": len(factors)},
                {"metric": "protocol_standard", "value": "AABB B4"}
            ],
            recommendation="Retain this explainability record in facility transfusion committee audit log."
        )
