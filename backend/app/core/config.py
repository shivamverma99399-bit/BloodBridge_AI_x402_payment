import os
from typing import List
from dotenv import load_dotenv

load_dotenv()
load_dotenv(os.path.join(os.path.dirname(__file__), "../../.env"))
load_dotenv(os.path.join(os.path.dirname(__file__), "../../../.env.local"))

class Settings:
    PROJECT_NAME: str = "BloodBridge AI API"
    VERSION: str = "v1.0.0"
    DESCRIPTION: str = "Enterprise Blood Supply Intelligence Layer for Hospital and Blood Bank Systems."
    API_V1_STR: str = "/api/v1"

    # x402 Algorand Micropayment Settings from environment
    USDC_ASA_ID: int = int(os.getenv("USDC_ASA_ID", "10458941"))
    RECEIVER_ADDRESS: str = os.getenv("RECEIVER_ADDRESS", "AUJTIT2VYUC5P5W2N6L7JMXA4BZZVYCE3CCIEJXQY6LUW6X5RCVMNEQ3SU")
    PAYMENT_AMOUNT: int = int(os.getenv("PAYMENT_AMOUNT", "5000"))

    INDEXER_RPC: str = os.getenv("INDEXER_RPC", "https://testnet-api.algonode.cloud/v2/transactions")
    ALGOD_RPC: str = os.getenv("ALGOD_RPC", "https://testnet-api.algonode.cloud")
    FACILITATOR_URL: str = os.getenv("FACILITATOR_URL", "https://facilitator.goplausible.xyz")

    # Read Supabase credentials from environment
    SUPABASE_URL: str = os.getenv("NEXT_PUBLIC_SUPABASE_URL", "")
    SUPABASE_KEY: str = os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "")

    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://bloodbridge.ai",
        "https://*.vercel.app"
    ]

settings = Settings()
