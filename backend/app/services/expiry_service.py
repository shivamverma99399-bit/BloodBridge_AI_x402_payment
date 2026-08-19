from app.schemas.expiry import PredictExpiryRequest, PredictExpiryOutput
from app.schemas.common import StandardResponse
from app.ai.registry import engine_registry

class ExpiryService:
    def predict_expiry(self, request: PredictExpiryRequest, request_id: str) -> StandardResponse[PredictExpiryOutput]:
        engine = engine_registry.get_engine("expiry")
        return engine.execute(request, request_id)

expiry_service = ExpiryService()
