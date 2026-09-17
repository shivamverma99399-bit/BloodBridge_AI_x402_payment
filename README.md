# BloodBridge AI – x402-powered Blood Supply Intelligence Platform

BloodBridge AI is a full-stack hospital blood system prototype that combines a Next.js frontend, a FastAPI backend, and x402-style micropayment protection for premium AI intelligence endpoints. The platform models a modern blood-bank command center for forecasting shortages, tracking expiry risk, optimizing redistribution, and supporting clinical decision-making.

## Highlights

- Hospital blood inventory and operations dashboard
- AI-driven shortage and demand forecasting
- Expiry and spoilage risk detection
- Smart redistribution logic for inter-hospital transfer planning
- Emergency-response allocation support
- Clinical explainability and compatibility checks
- x402 micropayment gating for paid AI endpoints
- Developer portal and API usage analytics

## Tech Stack

- Frontend: Next.js 14, React, TypeScript, Tailwind CSS
- Backend: FastAPI, Python 3.10+
- Data layer: Supabase-ready client integration
- Payment layer: Algorand TestNet x402-style micropayments
- Deployment: Vercel + Render

## Project Structure

```text
.
├── app/                              # Next.js App Router frontend
│   ├── dashboard/
│   ├── docs/
│   ├── hospital/
│   ├── login/
│   ├── signup/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/                       # Reusable UI components
│   ├── hospital/
│   ├── CodeBlock.tsx
│   ├── Footer.tsx
│   ├── InteractivePlayground.tsx
│   └── Navbar.tsx
├── lib/                              # Shared frontend utilities
│   ├── api-client.ts
│   ├── api-data.ts
│   ├── his-api.ts
│   ├── hospital-store.ts
│   ├── hospital-transaction-store.ts
│   ├── supabase.ts
│   └── x402-client.ts
├── store/                            # Zustand stores
│   └── aiStore.ts
├── supabase/                         # Schema + database artifacts
│   └── schema.sql
├── backend/                          # FastAPI application
│   ├── app/
│   │   ├── ai/
│   │   ├── api/
│   │   ├── core/
│   │   ├── engines/
│   │   ├── middleware/
│   │   ├── repositories/
│   │   ├── schemas/
│   │   └── services/
│   ├── main.py
│   ├── requirements.txt
│   ├── render.yaml
│   ├── test_suite.py
│   └── .env.example
├── .env.example                      # Frontend env template
├── DEPLOYMENT.md                     # Deployment instructions
├── package.json
├── package-lock.json
├── next.config.mjs
├── render.yaml
├── tailwind.config.ts
├── tsconfig.json
├── vercel.json
├── README.md
└── .gitignore
```

## Application Flow

The repository contains two main runtime layers:

1. Frontend (Next.js)
   - landing page and developer portal
   - hospital operational dashboard
   - AI command center pages
   - x402 payment flow and key management screens

2. Backend (FastAPI)
   - exposes AI prediction and analytics endpoints under `/api/v1`
   - validates payment state for premium routes using x402 middleware
   - logs telemetry and exposes health/docs endpoints

## Local Development

### 1) Install frontend dependencies

```bash
npm install
```

### 2) Run the frontend

```bash
npm run dev
```

The app will be available at:

- http://localhost:3000

### 3) Set up the backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

### 4) Run the backend

```bash
uvicorn main:app --reload --port 8000
```

The backend will be available at:

- http://localhost:8000/health
- http://localhost:8000/docs

## Environment Variables

Use the sample environment files as a starting point:

- Root frontend template: `.env.example`
- Backend template: `backend/.env.example`

### Frontend variables

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-supabase-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
NEXT_PUBLIC_USDC_ASA_ID=10458941
NEXT_PUBLIC_RECEIVER=YOUR_ALGORAND_TESTNET_RECEIVER_ADDRESS_58_CHARS
NEXT_PUBLIC_PRICE=0.005
NEXT_PUBLIC_PAYMENT_AMOUNT=5000
NEXT_PUBLIC_ALGOD_RPC=https://testnet-api.algonode.cloud
NEXT_PUBLIC_FACILITATOR_URL=https://facilitator.goplausible.xyz
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
```

### Backend variables

```env
USDC_ASA_ID=10458941
RECEIVER_ADDRESS=YOUR_ALGORAND_TESTNET_RECEIVER_ADDRESS_58_CHARS
PAYMENT_AMOUNT=5000
ALGOD_RPC=https://testnet-api.algonode.cloud
INDEXER_RPC=https://testnet-api.algonode.cloud/v2/transactions
FACILITATOR_URL=https://facilitator.goplausible.xyz
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

## API Capabilities

The backend includes AI and operational endpoints for:

- shortage prediction
- demand forecasting
- expiry risk analysis
- redistribution recommendations
- emergency response planning
- explainability output for clinical decisions
- blood compatibility/crossmatch validation
- clinical copilot briefing generation
- donor outreach prioritization
- analytics and usage telemetry

These endpoints are mounted under the FastAPI v1 router and are surfaced in the docs at `/docs`.

## x402 Payment Flow

Premium AI routes are protected by a payment middleware that checks for validated Algorand TestNet settlement before granting access. This allows the platform to gate high-value inference endpoints using USDC-backed micropayments while keeping the rest of the app available for browsing and non-transactional flows.

Typical flow:

1. Client requests a paid AI route
2. Backend returns HTTP 402 Payment Required
3. Client submits a payment transaction ID
4. Backend verifies it against the configured network and facilitator
5. Route is unlocked and the result is returned

## Deployment

For full deployment instructions, see:

- `DEPLOYMENT.md`

The repo is structured for:

- frontend deployment on Vercel
- backend deployment on Render
- x402 micropayment configuration against Algorand TestNet

## Useful URLs

Local development:

- Frontend: http://localhost:3000
- Backend health: http://localhost:8000/health
- Backend docs: http://localhost:8000/docs

## Notes

This repository is a prototype / product demo focused on blood-bank operations and AI support. It is designed to demonstrate the interaction between hospital workflows, API-driven intelligence, and on-chain micropayment enforcement.

