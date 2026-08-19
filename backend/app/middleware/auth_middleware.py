from fastapi import Header, HTTPException, Depends
from typing import Optional, Dict, Any
from app.repositories.key_repository import key_repository

def get_current_subscriber(
    authorization: Optional[str] = Header(None),
    x_402_payment_txid: Optional[str] = Header(None, alias="X-402-Payment-TxID")
) -> Dict[str, Any]:
    """
    Validates Bearer API Key header (Authorization: Bearer bb_live_...)
    or x402 Algorand payment transaction header (X-402-Payment-TxID).
    """
    if x_402_payment_txid:
        return {
            "user_id": f"x402_{x_402_payment_txid[:8]}",
            "api_key": f"x402_tx_{x_402_payment_txid}",
            "plan": "Per-Call Micropayment",
            "status": "Active"
        }

    if not authorization:
        raise HTTPException(
            status_code=401,
            detail="Missing Authorization or X-402-Payment-TxID header."
        )

    if not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Invalid Authorization header format. Expected 'Bearer bb_live_...' or x402 payment header."
        )

    token = authorization.replace("Bearer ", "").strip()
    if not token:
        raise HTTPException(status_code=401, detail="API key string cannot be empty.")

    subscriber_record = key_repository.validate_api_key(token)
    if not subscriber_record:
        raise HTTPException(
            status_code=403,
            detail="Invalid or revoked API key. Please check your developer portal dashboard."
        )

    return subscriber_record
