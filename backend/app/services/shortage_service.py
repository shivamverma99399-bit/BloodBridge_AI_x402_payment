from app.schemas.shortage import ShortageRequest, ShortagePredictionOutput
from app.schemas.common import StandardResponse
from app.ai.registry import engine_registry

class ShortageService:
    def predict_shortage(self, request: ShortageRequest, request_id: str) -> StandardResponse[ShortagePredictionOutput]:
        engine = engine_registry.get_engine("shortage")
        return engine.execute(request, request_id)

shortage_service = ShortageService()
