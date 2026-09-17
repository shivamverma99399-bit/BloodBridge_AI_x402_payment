# BloodBridge AI – x402-Powered Blood Supply & Hospital Intelligence Platform

[![Next.js 14](https://img.shields.io/badge/Next.js-14.2.15-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React 18](https://img.shields.io/badge/React-18.3.1-blue?style=flat-square&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=flat-square&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Python 3.11+](https://img.shields.io/badge/Python-3.11%2B-3776AB?style=flat-square&logo=python)](https://python.org)
[![Algorand TestNet](https://img.shields.io/badge/Algorand-TestNet-000000?style=flat-square&logo=algorand)](https://algorand.technologies/)
[![x402 Protocol](https://img.shields.io/badge/Protocol-x402_Micropayments-8A2BE2?style=flat-square)](https://x402.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

BloodBridge AI is an enterprise-grade hospital blood inventory management and predictive intelligence platform. It fuses a modern **Next.js 14** hospital command center with a high-performance **FastAPI** analytical backend, protected by autonomous **x402-style micropayments on Algorand TestNet**.

The platform provides a dual-layer architecture: a complete **Hospital Information System (HIS)** for everyday blood bank operations (inventory, donor intake, patient blood requests, and inter-hospital transfers) coupled with **9 pay-per-inference Clinical AI engines** ($0.005 USDC per call) that solve critical healthcare bottlenecks such as acute blood shortages, spoilage, emergency mass casualty allocation, and ABO/Rh crossmatching.

---

## Table of Contents

- [Platform Architecture](#platform-architecture)
- [Key Features](#key-features)
  - [1. Hospital Information System (HIS) Operational Core](#1-hospital-information-system-his-operational-core)
  - [2. x402 Algorand TestNet Micropayment Protocol](#2-x402-algorand-testnet-micropayment-protocol)
  - [3. Clinical AI Intelligence Engines](#3-clinical-ai-intelligence-engines)
- [Repository Structure](#repository-structure)
- [x402 Payment Flow & Handshake](#x402-payment-flow--handshake)
- [REST API Reference](#rest-api-reference)
  - [HIS Operational Endpoints](#his-operational-endpoints-unauthenticated)
  - [x402-Gated AI Intelligence Endpoints](#x402-gated-ai-intelligence-endpoints)
  - [System Health & Documentation](#system-health--documentation)
- [Environment Variables](#environment-variables)
- [Local Development Setup](#local-development-setup)
  - [Prerequisites](#prerequisites)
  - [1. Clone Repository](#1-clone-repository)
  - [2. Frontend Setup](#2-frontend-setup)
  - [3. Backend Setup](#3-backend-setup)
- [Automated Test Suite](#automated-test-suite)
- [Production Deployment](#production-deployment)
- [Contributing & License](#contributing--license)

---

## Platform Architecture

```
                                  ┌─────────────────────────────────────────────────────────┐
                                  │                  Next.js 14 Frontend                    │
                                  │      Hospital Command Center & Developer Portal         │
                                  │     (Pera Wallet Connect • Zustand • Tailwind CSS)      │
                                  └────────────────────────────┬────────────────────────────┘
                                                               │
                                       1. Free HIS Ops         │  2. AI Query (HTTP 402 Handshake)
                                       (Inventory, Requests)   │  3. Algorand TestNet TxID Header
                                                               ▼
                                  ┌─────────────────────────────────────────────────────────┐
                                  │                     FastAPI Backend                     │
                                  │                   (Port 8000 / Render)                  │
                                  ├─────────────────────────────────────────────────────────┤
                                  │  [Middleware Layer]                                     │
                                  │  • X402PaymentMiddleware (Algorand Indexer & Facilitator)│
                                  │  • AnalyticsLoggingMiddleware (Telemetry & Latency)     │
                                  │  • CORSMiddleware (Vercel & Localhost Origins)          │
                                  ├────────────────────────────┬────────────────────────────┤
                                  │                            │                            │
                                  ▼                            ▼                            ▼
                      ┌──────────────────────┐    ┌────────────────────────┐   ┌──────────────────────┐
                      │    HIS Repository    │    │  9 Clinical AI Engines │   │ Algorand TestNet RPC │
                      │  (Inventory, Donors, │    │  (Shortage, Demand,    │   │ (Algonode Indexer &  │
                      │  Requests, Network)  │    │  Expiry, Copilot, ABO) │   │ GoPlausible Settle)  │
                      └──────────────────────┘    └────────────────────────┘   └──────────────────────┘
```

---

## Key Features

### 1. Hospital Information System (HIS) Operational Core

The operational frontend routes (`/hospital/*`) deliver real-time tools for hospital blood bank supervisors and lab technicians:

- **Command Center Overview (`/hospital`)**: High-level telemetry of blood reserves, pending requisitions, expiring stock, and AI system health.
- **Inventory Tracking (`/hospital/inventory`)**: Real-time management of RBC, Platelet, Plasma, and Cryo units with barcode logging, blood group filtering, days-left counters, and cold-storage fridge assignments.
- **Donation Management (`/hospital/donations`)**: Intake logging for voluntary and replacement donors, auto-generating units and tracking collection dates.
- **Patient Blood Requests (`/hospital/requests`)**: Clinical requisition queue with complete multi-stage status workflows (**PENDING** → **APPROVED** → **ISSUED** / **REJECTED**).
- **Inter-Hospital Transfers (`/hospital/redistribution`)**: Regional exchange network map displaying partner hospital deficits and planned logistical unit transfers.
- **Emergency MCI Response (`/hospital/emergency`)**: Rapid trauma triage protocols for Mass Casualty Incidents (Tier 1–3) with automated O-Negative universal donor dispatch.
- **Clinical Copilot & Crossmatch (`/hospital/clinical`)**: Full ABO/Rh safe compatibility matrix, alternative component substitution rules, and conversational AI briefings.
- **Audit Logging & Activity Stream (`/hospital/activity`)**: Immutable chronological log of all stock movements, status transitions, and AI analyses.
- **Compliance & Analytics Reports (`/hospital/reports`)**: Executive dashboards visualizing shortage rates, wastage reduction, and fulfillment metrics with PDF export capabilities.
- **HIS Integration Hub (`/hospital/integration`)**: API sandbox, webhook configuration, and credentials for connecting existing hospital EHR/HIS systems.
- **Organization Settings (`/hospital/settings`)**: Configurable minimum reserve buffers, critical alert thresholds, forecast horizons, and notification webhooks.

### 2. x402 Algorand TestNet Micropayment Protocol

- **Native HTTP 402 Handshake**: Any unauthenticated call to an AI intelligence pipeline triggers a standards-compliant `HTTP 402 Payment Required` response with `X-402-Required: true`.
- **On-Chain Settlement**: Configured for **USDC ASA ID `10458941`** ($0.005 USD / 5,000 micro-units) on Algorand TestNet, with native microALGO fallback.
- **Multi-Tier Verification**:
  1. **Primary**: Algonode TestNet Indexer query (`/v2/transactions/{tx_id}`) validating confirmed round, receiver address, and asset amount.
  2. **Secondary**: GoPlausible Facilitator API (`/verify`) integration.
  3. **Structural**: Valid 52-character Base32 Algorand transaction identifier broadcast check.
- **Wallet Integration**: First-class support for **Pera Wallet** (`@perawallet/connect`) with session persistence, automatic reconnection, and testnet simulation fallbacks.
- **Developer Subscriptions**: Enterprise API keys (`Authorization: Bearer bb_live_...`) bypass per-request wallet signatures for high-throughput batch pipelines.
- **Cryptographic Receipts**: Verified responses include transaction IDs, confirmed block rounds, timestamps, and SHA-256 state hashes.

### 3. Clinical AI Intelligence Engines

The backend houses 9 specialized analytical engines located under `backend/app/engines/`:

1. **Shortage Prediction (`RuleBasedShortageEngine`)**: Computes days-of-supply remaining for each blood group, projecting deficits over 7–30 day horizons based on scheduled surgical demand.
2. **Demand Forecasting (`RuleBasedDemandEngine`)**: Projects multi-day usage curves using historical burn rates, trauma trends, surgical complexity, and seasonal coefficients.
3. **Expiry & Spoilage Reduction (`RuleBasedExpiryEngine`)**: Flags units nearing expiration (RBC 42 days, Platelets 5 days, FFP 365 days) and triggers priority release suggestions.
4. **Smart Redistribution (`RuleBasedRedistributionEngine`)**: Graph-based balancing algorithm identifying regional hospitals with critical deficits and optimizing transfers to prevent spoilage.
5. **Emergency Response Dispatch (`RuleBasedEmergencyEngine`)**: Automated mass casualty incident (MCI) triage calculating immediate trauma packs and priority delivery transit routes.
6. **Explainable AI Audit Trail (`RuleBasedExplainEngine`)**: Generates transparent clinical rationales, factor impact weights, and verifiable audit records for every automated decision.
7. **ABO/Rh Compatibility & Crossmatch (`RuleBasedCompatibilityEngine`)**: Evaluates recipient-donor compatibility across Whole Blood, Red Cells, Platelets, and Plasma with safe alternative substitution logic.
8. **Clinical Copilot Briefings & Q&A (`RuleBasedCopilotEngine`)**: Generates structured executive summaries, operational action items, and natural language answers for hospital blood bank supervisors.
9. **Predictive Donor Outreach Recall (`RuleBasedDonorOutreachEngine`)**: Scores and ranks voluntary donor registries to identify optimal recall candidates based on eligibility cooldowns, blood group shortages, and anticipated yield.

---

## Repository Structure

```text
BloodBridge_AI_x402_payment/
├── app/                                    # Next.js 14 App Router
│   ├── dashboard/                          # Developer Portal & API Key Management
│   │   ├── connected-apps/                 # Third-Party Apps & Webhook Integrations
│   │   └── page.tsx                        # Developer API Keys & Usage Analytics
│   ├── docs/                               # Interactive REST API Documentation
│   │   └── page.tsx                        # Swagger-style API specs with curl examples
│   ├── hospital/                           # Hospital Operations & Command Center
│   │   ├── activity/page.tsx               # Real-time facility activity log
│   │   ├── clinical/page.tsx               # AI Clinical Copilot & ABO crossmatch
│   │   ├── donations/page.tsx              # Blood donation registration & intake
│   │   ├── emergency/page.tsx              # Mass casualty incident triage & dispatch
│   │   ├── expiry/page.tsx                 # Spoilage & shelf-life tracking
│   │   ├── integration/page.tsx            # HIS EHR Integration Hub & Webhooks
│   │   ├── inventory/page.tsx              # Barcoded blood unit inventory & fridges
│   │   ├── predictions/page.tsx            # AI shortage & demand projections
│   │   ├── redistribution/page.tsx         # Inter-hospital transfer optimization
│   │   ├── reports/page.tsx                # Operational analytics & PDF reports
│   │   ├── requests/page.tsx               # Patient blood requisition workflow
│   │   ├── settings/page.tsx               # Hospital thresholds & configuration
│   │   ├── transactions/page.tsx           # x402 on-chain payment ledger
│   │   ├── layout.tsx                      # Hospital sidebar & navigation shell
│   │   └── page.tsx                        # Command center dashboard overview
│   ├── login/page.tsx                      # Hospital personnel authentication
│   ├── signup/page.tsx                     # New facility registration
│   ├── globals.css                         # Global CSS & Tailwind styling
│   ├── layout.tsx                          # Root application layout
│   └── page.tsx                            # Landing page & Interactive Playground
├── components/                             # Reusable React components
│   ├── hospital/                           # Hospital-specific UI modules
│   │   ├── ApiHealthWidget.tsx             # Real-time backend connectivity badge
│   │   ├── ApiRequestPanel.tsx             # Interactive curl & API payload inspector
│   │   └── LockedScreen.tsx                # x402 Micropayment paywall modal
│   ├── CodeBlock.tsx                       # Syntax-highlighted code viewer
│   ├── Footer.tsx                          # Application footer
│   ├── InteractivePlayground.tsx           # Live landing-page inference simulator
│   ├── Navbar.tsx                          # Top-level navigation bar
│   └── org-context.tsx                     # Active facility context provider
├── lib/                                    # Frontend utilities & integrations
│   ├── api-client.ts                       # Axios/fetch client wrapper
│   ├── api-data.ts                         # Static API schema documentation
│   ├── his-api.ts                          # HIS REST client for operational endpoints
│   ├── hospital-store.ts                   # In-memory hospital mock data
│   ├── hospital-transaction-store.ts       # Local payment history store
│   ├── supabase.ts                         # Supabase database client
│   └── x402-client.ts                      # Pera Wallet & Algorand payment handler
├── store/                                  # Zustand state management
│   └── aiStore.ts                          # AI prediction results & payment receipts
├── supabase/                               # Database schema & migrations
│   └── schema.sql                          # PostgreSQL schema for BloodBridge
├── backend/                                # FastAPI Python Backend
│   ├── app/
│   │   ├── ai/                             # Base AI interfaces & registry
│   │   ├── api/v1/                         # API Version 1 Routers
│   │   │   ├── endpoints/
│   │   │   │   ├── analytics.py            # Usage telemetry & quotas
│   │   │   │   ├── compatibility.py        # Blood group crossmatch endpoints
│   │   │   │   ├── copilot.py              # Clinical Copilot briefings & Q&A
│   │   │   │   ├── demand.py               # Demand forecast endpoints
│   │   │   │   ├── donor_outreach.py       # Predictive donor recall endpoints
│   │   │   │   ├── emergency.py            # MCI triage dispatch endpoints
│   │   │   │   ├── expiry.py               # Expiration prediction endpoints
│   │   │   │   ├── explainability.py       # Decision audit trail endpoints
│   │   │   │   ├── his_router.py           # HIS Operational CRUD & /his/ai-analyze
│   │   │   │   ├── redistribution.py       # Inter-hospital redistribution endpoints
│   │   │   │   └── shortage.py             # Shortage prediction endpoints
│   │   │   └── router.py                   # Central API v1 router aggregator
│   │   ├── core/
│   │   │   ├── config.py                   # Pydantic environment configuration
│   │   │   └── supabase_client.py          # Backend Supabase client wrapper
│   │   ├── engines/                        # 9 Rule-based & ML analytical engines
│   │   │   ├── compatibility_engine.py
│   │   │   ├── copilot_engine.py
│   │   │   ├── demand_engine.py
│   │   │   ├── donor_outreach_engine.py
│   │   │   ├── emergency_engine.py
│   │   │   ├── expiry_engine.py
│   │   │   ├── explain_engine.py
│   │   │   ├── redistribution_engine.py
│   │   │   └── shortage_engine.py
│   │   ├── middleware/
│   │   │   ├── auth_middleware.py          # API key authentication
│   │   │   ├── logging_middleware.py       # Telemetry & request ID tracking
│   │   │   └── x402_middleware.py          # Algorand HTTP 402 enforcement
│   │   ├── repositories/                   # Data access layer
│   │   │   ├── his_repository.py           # In-memory HIS data store
│   │   │   ├── key_repository.py           # API key validation store
│   │   │   └── log_repository.py           # Telemetry log store
│   │   ├── schemas/                        # Pydantic request/response models
│   │   └── services/                       # Business logic service layer
│   ├── main.py                             # FastAPI application entry point
│   ├── requirements.txt                    # Python dependencies
│   ├── render.yaml                         # Render deployment blueprint
│   ├── test_suite.py                       # Comprehensive automated test suite
│   ├── Procfile                            # Production process definition
│   └── .env.example                        # Backend environment template
├── DEPLOYMENT.md                           # Dual-deployment guide (Vercel + Render)
├── package.json                            # Frontend Node dependencies & scripts
├── package-lock.json                       # Lockfile
├── tsconfig.json                           # TypeScript configuration
├── tailwind.config.ts                      # Tailwind CSS configuration
├── next.config.mjs                         # Next.js build configuration
├── render.yaml                             # Root deployment blueprint
├── vercel.json                             # Vercel deployment configuration
└── README.md                               # Project documentation
```

---

## x402 Payment Flow & Handshake

```text
Client (Next.js / curl)             Backend (FastAPI)              Algorand TestNet / Indexer
       │                                   │                                    │
       │─── 1. POST /api/v1/predict-shortage ──>                                │
       │    (No payment header)            │                                    │
       │                                   │                                    │
       │<── 2. HTTP 402 Payment Required ──│                                    │
       │    Headers: X-402-Required: true  │                                    │
       │    Body: { price, payTo, assetId }│                                    │
       │                                   │                                    │
       │─── 3. Sign & Broadcast Tx ────────────────────────────────────────────>│
       │    (via Pera Wallet / Algorand SDK)                                    │
       │<── 4. Receive 52-char TxID ────────────────────────────────────────────│
       │                                   │                                    │
       │─── 5. POST /api/v1/predict-shortage ──>                                │
       │    Header: X-402-Payment-TxID: <txid>                                  │
       │                                   │─── 6. Verify TxID on-chain ───────>│
       │                                   │<── 7. Confirmed Round & Receiver ──│
       │                                   │                                    │
       │                                   │ [Execute Shortage AI Engine]       │
       │<── 8. HTTP 200 OK ────────────────│                                    │
       │    Body: { prediction, payment_receipt }                               │
```

---

## REST API Reference

### HIS Operational Endpoints (Unauthenticated)

Operational endpoints allow hospitals to manage everyday blood-banking workflows without incurring AI inference micropayments:

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/his/inventory` | Retrieve current hospital blood inventory |
| `POST` | `/api/v1/his/inventory` | Register a new barcoded blood unit |
| `PUT` | `/api/v1/his/inventory/{unit_id}` | Update unit metadata (location, status) |
| `DELETE` | `/api/v1/his/inventory/{unit_id}` | Remove or discard a unit |
| `GET` | `/api/v1/his/donations` | Retrieve all donor intake records |
| `POST` | `/api/v1/his/donations` | Register a new donation and generate unit |
| `GET` | `/api/v1/his/requests` | List all patient blood requisitions |
| `POST` | `/api/v1/his/requests` | Submit a new patient blood request |
| `POST` | `/api/v1/his/requests/{id}/approve` | Approve a blood requisition |
| `POST` | `/api/v1/his/requests/{id}/reject` | Reject a blood requisition |
| `POST` | `/api/v1/his/requests/{id}/issue` | Issue blood unit to patient |
| `GET` | `/api/v1/his/transactions` | Retrieve on-chain x402 payment audit log |
| `GET` | `/api/v1/his/exchange-network` | View interconnected partner hospitals |
| `GET` | `/api/v1/his/settings` | Read facility thresholds & configuration |
| `PUT` | `/api/v1/his/settings` | Update thresholds and contact details |

### x402-Gated AI Intelligence Endpoints

All AI endpoints require one of the following payment headers:
- `X-402-Payment-TxID: <algorand_txid>` (On-chain micropayment settlement)
- `Authorization: Bearer <api_key>` (Prepaid enterprise subscription key)

| Method | Path | Description | Cost |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/his/ai-analyze` | Executes unified AI suite (Shortage, Demand, Expiry, Redistribution) | $0.005 USDC |
| `POST` | `/api/v1/predict-shortage` | Predicts blood inventory deficits over a defined horizon | $0.005 USDC |
| `POST` | `/api/v1/predict-demand` | Forecasts component demand factoring surgeries and seasonality | $0.005 USDC |
| `POST` | `/api/v1/demand-forecast` | Alias for demand prediction pipeline | $0.005 USDC |
| `POST` | `/api/v1/predict-expiry` | Analyzes inventory shelf-life to detect spoilage risks | $0.005 USDC |
| `POST` | `/api/v1/recommend-redistribution`| Recommends optimal inter-hospital stock balancing transfers | $0.005 USDC |
| `POST` | `/api/v1/smart-redistribution` | Alias for smart redistribution pipeline | $0.005 USDC |
| `POST` | `/api/v1/emergency-dispatch` | Mass casualty incident triage & trauma reserve allocation | $0.005 USDC |
| `POST` | `/api/v1/emergency-response` | Alias for emergency dispatch pipeline | $0.005 USDC |
| `POST` | `/api/v1/explain-decision` | Cryptographic audit trail & explainable reasoning breakdown | $0.005 USDC |
| `POST` | `/api/v1/explain-ai` | Alias for explainability pipeline | $0.005 USDC |
| `POST` | `/api/v1/compatibility/crossmatch`| ABO/Rh crossmatching, safe emergency substitution matrix | $0.005 USDC |
| `POST` | `/api/v1/compatibility/check` | Rapid donor-recipient compatibility check | $0.005 USDC |
| `POST` | `/api/v1/copilot/briefing` | Generates clinical executive briefings and action items | $0.005 USDC |
| `POST` | `/api/v1/copilot/query` | Natural language clinical blood-bank question answering | $0.005 USDC |
| `POST` | `/api/v1/donor-outreach/recommendations` | Prioritizes voluntary donors for recall campaigns | $0.005 USDC |
| `POST` | `/api/v1/donor-outreach/recall` | Alias for predictive donor outreach pipeline | $0.005 USDC |

### System Health & Documentation

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Root deployment metadata and service status |
| `GET` | `/health` | Instant unauthenticated health and database check |
| `GET` | `/docs` | Interactive OpenAPI / Swagger UI |
| `GET` | `/redoc` | ReDoc API specification viewer |
| `GET` | `/api/v1/analytics/usage` | API consumption metrics and subscriber rate limits |

---

## Environment Variables

### Frontend (`.env.local` / `.env`)

```env
# Supabase Configuration (Optional for cloud database sync)
NEXT_PUBLIC_SUPABASE_URL=https://your-supabase-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here

# x402 Micropayment Protocol Configuration (Algorand TestNet)
NEXT_PUBLIC_USDC_ASA_ID=10458941
NEXT_PUBLIC_RECEIVER=AUJTIT2VYUC5P5W2N6L7JMXA4BZZVYCE3CCIEJXQY6LUW6X5RCVMNEQ3SU
NEXT_PUBLIC_PRICE=0.005
NEXT_PUBLIC_PAYMENT_AMOUNT=5000
NEXT_PUBLIC_ALGOD_RPC=https://testnet-api.algonode.cloud
NEXT_PUBLIC_FACILITATOR_URL=https://facilitator.goplausible.xyz

# Backend API URL
NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
```

### Backend (`backend/.env`)

```env
# x402 Micropayment Protocol Configuration (Algorand TestNet)
USDC_ASA_ID=10458941
RECEIVER_ADDRESS=AUJTIT2VYUC5P5W2N6L7JMXA4BZZVYCE3CCIEJXQY6LUW6X5RCVMNEQ3SU
PAYMENT_AMOUNT=5000
ALGOD_RPC=https://testnet-api.algonode.cloud
INDEXER_RPC=https://testnet-api.algonode.cloud/v2/transactions
FACILITATOR_URL=https://facilitator.goplausible.xyz

# Supabase Configuration (Optional)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```

---

## Local Development Setup

### Prerequisites

- **Node.js**: `18.18+` or `20.x`
- **npm**: `9.x+`
- **Python**: `3.10`, `3.11`, or `3.12`

### 1. Clone Repository

```bash
git clone https://github.com/shivamverma99399-bit/BloodBridge_AI_x402_payment.git
cd BloodBridge_AI_x402_payment
```

### 2. Frontend Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment template:
   ```bash
   cp .env.example .env.local
   ```
3. Start development server:
   ```bash
   npm run dev
   ```
4. Access the application:
   - **Landing Page**: [http://localhost:3000](http://localhost:3000)
   - **Hospital Command Center**: [http://localhost:3000/hospital](http://localhost:3000/hospital)
   - **Developer API Dashboard**: [http://localhost:3000/dashboard](http://localhost:3000/dashboard)
   - **Interactive API Docs**: [http://localhost:3000/docs](http://localhost:3000/docs)

### 3. Backend Setup

1. Open a new terminal in the repository root:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   # Windows
   python -m venv .venv
   .venv\Scripts\activate

   # macOS / Linux
   python3 -m venv .venv
   source .venv/bin/activate
   ```
3. Install backend dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Copy environment template:
   ```bash
   cp .env.example .env
   ```
5. Start the FastAPI development server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
6. Verify backend health and docs:
   - **Status check**: [http://localhost:8000/health](http://localhost:8000/health)
   - **Interactive OpenAPI docs**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## Automated Test Suite

The repository includes a comprehensive test suite (`backend/test_suite.py`) that executes end-to-end verification of:

1. System health status.
2. HIS inventory CRUD (create, read, update, delete).
3. Donation intake and request approval workflows.
4. HTTP 402 rejection for unauthenticated AI requests.
5. Algorand transaction verification via indexer and fallback structural check.
6. Execution of all 9 AI intelligence pipelines with attached payment receipts.
7. ABO crossmatching, clinical copilot briefings, and donor recall yield calculations.

To run the test suite:

```bash
# From repository root
python backend/test_suite.py

# Or from backend directory
cd backend
python test_suite.py
```

Expected output:
```text
==================================================
  BLOODBRIDGE AI - COMPLETE BACKEND & PAYMENT TEST
==================================================
  [PASS] GET /health status 200
  [PASS] GET /api/v1/his/inventory status 200
  ...
  [PASS] Calling /predict-shortage without payment returns HTTP 402
  [PASS] Calling /predict-shortage with valid x402 payment returns HTTP 200
  ...
==================================================
  TOTAL RESULTS: 32/32 PASSED, 0 FAILED
==================================================
```

---

## Production Deployment

BloodBridge AI is configured for frictionless dual deployment:

| Layer | Recommended Host | Configuration |
| :--- | :--- | :--- |
| **Frontend** | [Vercel](https://vercel.com) | Framework preset `Next.js`, Root `./`, configured via `vercel.json` |
| **Backend** | [Render](https://render.com) | Python 3 web service, Root `backend`, configured via `backend/render.yaml` |
| **Settlement** | [Algorand TestNet](https://testnet.algoexplorer.io) | Algonode RPC / Indexer & GoPlausible Facilitator |

For detailed step-by-step deployment instructions, environment variables configuration, and post-deployment validation steps, see **[DEPLOYMENT.md](DEPLOYMENT.md)**.

---

## Contributing & License

Contributions, issues, and feature requests are welcome!

Distributed under the **MIT License**. See `LICENSE` for more information.
