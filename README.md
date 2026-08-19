# 🩸 BloodBridge AI – Hospital Blood Bank Information System (HIS) & Predictive Intelligence Platform

> **BloodBridge AI** is an enterprise-grade AI Intelligence Layer that integrates seamlessly with existing Hospital Information Systems (HIS) via secure REST APIs. It empowers hospital staff with day-to-day blood bank operational tools while providing predictive decision support for shortage forecasting, expiration risk mitigation, emergency trauma dispatch, and smart redistribution.

---

## 🏛️ System Architecture

BloodBridge AI is structured as a **2-Layer Enterprise System**:

```text
                                  Hospital Staff
                                        │
                                        ▼
    ┌─────────────────────────────────────────────────────────────────────────┐
    │  LAYER 1: TRANSACTIONAL HOSPITAL INFORMATION SYSTEM (HIS)               │
    │  (Clinical Operational Workspace - /hospital/clinical)                  │
    │  • Registered Blood Donation Intake & Barcode Printing (BAR-xxxxxx)     │
    │  • Live Barcoded Blood Inventory Master Register                        │
    │  • Patient Transfusion Request Approval Queue                           │
    │  • Real-Time Inventory Audit Transactions Log                           │
    └─────────────────────────────────────────────────────────────────────────┘
                                        │
                                        │ HL7 FHIR / REST API Telemetry Sync
                                        ▼
    ┌─────────────────────────────────────────────────────────────────────────┐
    │  LAYER 2: BLOODBRIDGE AI PREDICTIVE INTELLIGENCE SUITE                  │
    │  (AI Analytics & Command Center - /hospital)                            │
    │  • 14-Day Stock Depletion Velocity & Shortage Forecasting               │
    │  • Near Expiry Waste Risk Analysis & FIFO Dispatch Optimization       │
    │  • Emergency Multi-Hub Trauma Corridor Dispatch                         │
    │  • Smart Inter-Hospital Supply Redistribution Routes                    │
    └─────────────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: v18.x or higher
- **Python**: v3.10 or higher
- **Package Manager**: `npm` and `pip`

---

### 1. Run the FastAPI Backend Server

```bash
# Navigate to the backend directory
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Start the FastAPI server (Runs on Port 8000)
uvicorn main:app --reload --port 8000
```
- **Backend API Health Check**: [http://localhost:8000/health](http://localhost:8000/health)
- **FastAPI Interactive Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

### 2. Run the Next.js Frontend Application

```bash
# In the project root directory
npm install

# Start the Next.js development server (Runs on Port 3000)
npm run dev
```

---

## 🌐 Application URL Directory

| Module | URL | Description |
| :--- | :--- | :--- |
| **Business Website** | [http://localhost:3000](http://localhost:3000) | Landing page & platform overview |
| **Developer Portal** | [http://localhost:3000/dashboard](http://localhost:3000/dashboard) | Live backend API usage analytics & key management |
| **Connected Apps** | [http://localhost:3000/dashboard/connected-apps](http://localhost:3000/dashboard/connected-apps) | Connected hospital HIS applications monitor |
| **Layer 1: Clinical HIS Workspace** | [http://localhost:3000/hospital/clinical](http://localhost:3000/hospital/clinical) | Unified Blood Bank Operational Workspace |
| **Layer 2: AI Command Center** | [http://localhost:3000/hospital](http://localhost:3000/hospital) | Read-only AI decision support & triage |
| **Layer 2: Shortage & Demand** | [http://localhost:3000/hospital/predictions](http://localhost:3000/hospital/predictions) | 14-day depletion velocity & surgical load forecasts |
| **Layer 2: Near Expiry Risk** | [http://localhost:3000/hospital/expiry](http://localhost:3000/hospital/expiry) | Cold-chain waste mitigation & FIFO triage |
| **Layer 2: Emergency Dispatch** | [http://localhost:3000/hospital/emergency](http://localhost:3000/hospital/emergency) | Mass casualty multi-hub surge fulfillment |
| **Layer 2: Smart Redistribution** | [http://localhost:3000/hospital/redistribution](http://localhost:3000/hospital/redistribution) | Inter-hospital transfer route optimization |
| **Layer 2: API Setup** | [http://localhost:3000/hospital/integration](http://localhost:3000/hospital/integration) | REST API connection verification |
| **Layer 2: Audit Activity Log** | [http://localhost:3000/hospital/activity](http://localhost:3000/hospital/activity) | Live FastAPI telemetry log & Request ID tracer |

---

## 🛠️ Key Features & Capabilities

### 🏥 Layer 1: Single Clinical HIS Workspace
- **Operational KPIs**: Today's Donations, Blood Issued Today, Pending Requests, Near Expiry Units, Emergency Requests, Available Units.
- **Quick Action Modals**: `Register Donation`, `Issue Blood Unit`, `Receive Shipment`, `Return Blood Unit`, `Discard Expired Unit`, and `[⚡ Analyze with BloodBridge AI]`.
- **Interactive Inventory Register**: Row actions for **View**, **Edit**, **Issue**, **Transfer**, and **Delete**.
- **Donor Intake Form**: Generates unique unit IDs and barcodes (`BAR-xxxxxx`) that append to live inventory.
- **Transfusion Request Queue**: Patient blood requests with `Approve`, `Reject`, and `Issue Blood` actions.

### 🤖 Layer 2: BloodBridge AI Intelligence Suite
- **Depletion Velocity Model**: Analyzes current stock against 84 scheduled surgical procedures to predict stockout dates (e.g. O-NEG shortage on Day 3).
- **Expiration Risk Audit**: Evaluates barcoded units in hospital fridges for FIFO priority and inter-hospital transfer recommendations.
- **Emergency Trauma Corridor**: Multi-hub surge dispatch for trauma incidents with real-time ETA and cold-chain temperature tracking.

### 📊 Developer Portal & REST API Analytics
- **Live Backend Synchronization**: `GET /api/v1/analytics/usage` returns real API request counts, recent telemetry call logs, and SLA latency.
- **Connected Applications**: Displays active connection status, latency SLAs, and request telemetry for *Metro Health System HIS*.

---

## 🚢 Deployment Guide

### Backend Deployment (Render)
The repository includes a ready `backend/render.yaml` configuration file for deploying to **Render**:
1. Connect repository to [Render](https://render.com).
2. Create a new **Web Service** targeting the `/backend` root.
3. Build Command: `pip install -r requirements.txt`
4. Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`

### Frontend Deployment (Vercel)
1. Import repository on [Vercel](https://vercel.com).
2. Set Environment Variables:
   - `NEXT_PUBLIC_API_URL`: Your deployed FastAPI backend URL
3. Deploy! Next.js App Router will generate all static and dynamic routes.

---

## 📄 License
This project is licensed under the MIT License - see the `LICENSE` file for details.
