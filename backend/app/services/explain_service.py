from app.schemas.explainability import ExplainAiRequest, ExplainAiOutput
from app.schemas.common import StandardResponse
from app.ai.registry import engine_registry

class ExplainService:
    def explain_prediction(self, request: ExplainAiRequest, request_id: str) -> StandardResponse[ExplainAiOutput]:
        engine = engine_registry.get_engine("explain")
        return engine.execute(request, request_id)

explain_service = ExplainService()
