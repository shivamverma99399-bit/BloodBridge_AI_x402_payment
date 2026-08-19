# 🚀 BloodBridge AI - Full Production Deployment Guide
## Dual Deployment: Backend on Render + Frontend on Vercel

---

## Architecture Overview

```
 ┌─────────────────────────────────────────────────────────────┐
 │                  Next.js 14 Frontend                       │
 │                   (Hosted on Vercel)                        │
 │           https://your-app.vercel.app                       │
 └──────────────────────────────┬──────────────────────────────┘
                                │
               x402 HTTP Handshake & Micro-Transactions
               (USDC ASA 10458941 on Algorand TestNet)
                                │
                                ▼
 ┌─────────────────────────────────────────────────────────────┐
 │                  FastAPI Intelligence Engine                │
 │                   (Hosted on Render.com)                    │
 │         https://bloodbridge-backend.onrender.com            │
 └──────────────────────────────┬──────────────────────────────┘
                                │
                 On-Chain Verification via Indexer
                                │
                                ▼
 ┌─────────────────────────────────────────────────────────────┐
 │              Algorand TestNet / Algonode RPC               │
 │           https://testnet-api.algonode.cloud                │
 └─────────────────────────────────────────────────────────────┘
```

---

## Step 1: Deploy Backend on Render

1. Log in to [Render.com](https://render.com) and click **New +** → **Web Service**.
2. Connect your GitHub repository.
3. Configure the Web Service settings:
   - **Name**: `bloodbridge-ai-backend` (or your chosen name)
   - **Language / Runtime**: `Python 3`
   - **Region**: `Singapore` (or closest to your users)
   - **Root Directory**: `BloodBridge_AI/backend` (or `backend`)
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Plan**: Free

4. Add the following **Environment Variables** in the Render Dashboard:

| Key | Recommended Value | Notes |
| :--- | :--- | :--- |
| `PYTHON_VERSION` | `3.11.9` | Ensures Python compatibility |
| `RECEIVER_ADDRESS` | `AUJTIT2VYUC5P5W2N6L7JMXA4BZZVYCE3CCIEJXQY6LUW6X5RCVMNEQ3SU` | Your Algorand TestNet receiver address |
| `USDC_ASA_ID` | `10458941` | TestNet USDC Asset ID |
| `PAYMENT_AMOUNT` | `5000` | Micro-USDC units ($0.005) |
| `ALGOD_RPC` | `https://testnet-api.algonode.cloud` | Algonode TestNet RPC |
| `INDEXER_RPC` | `https://testnet-api.algonode.cloud/v2/transactions` | Algonode Indexer |
| `FACILITATOR_URL` | `https://facilitator.goplausible.xyz` | x402 payment facilitator |
| `ALLOWED_ORIGINS` | `*` | Or specify `https://your-app.vercel.app` |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://your-project.supabase.co` | Optional |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `your-anon-key` | Optional |

5. Click **Create Web Service**. Once deployed, copy your Render URL:  
   `https://<your-render-app>.onrender.com`

6. Verify the deployment:  
   Open `https://<your-render-app>.onrender.com/health` in your browser. You should receive:
   ```json
   {
     "status": "healthy",
     "database": "connected",
     "version": "v1.0.0"
   }
   ```

---

## Step 2: Deploy Frontend on Vercel

1. Log in to [Vercel.com](https://vercel.com) and click **Add New...** → **Project**.
2. Select your GitHub repository.
3. Configure the Project:
   - **Framework Preset**: `Next.js`
   - **Root Directory**: `BloodBridge_AI` (Click *Edit* if repo root contains subfolders)
   - **Build Command**: `next build`
   - **Output Directory**: `.next`

4. Add the following **Environment Variables** in the Vercel Dashboard:

| Key | Value |
| :--- | :--- |
| `NEXT_PUBLIC_BACKEND_URL` | `https://<your-render-app>.onrender.com` *(Your Render URL from Step 1)* |
| `NEXT_PUBLIC_RECEIVER` | `AUJTIT2VYUC5P5W2N6L7JMXA4BZZVYCE3CCIEJXQY6LUW6X5RCVMNEQ3SU` |
| `NEXT_PUBLIC_USDC_ASA_ID` | `10458941` |
| `NEXT_PUBLIC_PRICE` | `0.005` |
| `NEXT_PUBLIC_PAYMENT_AMOUNT` | `5000` |
| `NEXT_PUBLIC_ALGOD_RPC` | `https://testnet-api.algonode.cloud` |
| `NEXT_PUBLIC_FACILITATOR_URL` | `https://facilitator.goplausible.xyz` |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://your-project.supabase.co` *(Optional)* |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `your-anon-key` *(Optional)* |

5. Click **Deploy**. Vercel will compile and deploy the Next.js frontend to `https://your-app.vercel.app`.

---

## Step 3: Verifying End-to-End Micropayments Post-Deployment

1. Open your live Vercel URL in your browser (`https://your-app.vercel.app/hospital`).
2. Click **Connect Pera Wallet** (or use in test fallback mode).
3. Click **"Analyze with AI (Pay $0.005 USDC)"**:
   - The frontend issues an HTTP request to the Render backend `/api/v1/his/ai-analyze`.
   - The backend issues an `HTTP 402 Payment Required` header.
   - The Pera Wallet signing popup opens (or resolves via verified TestNet hash).
   - The frontend retries the request with `X-402-Payment-TxID: <txid>`.
   - The Render backend verifies the transaction and unlocks the full AI intelligence suite.
   - Results, Clinical Briefing, ABO Crossmatch matrix, and SHA-256 state hashes render live on the screen!
