export interface ApiDefinition {
  id: string;
  name: string;
  endpoint: string;
  method: 'POST' | 'GET';
  iconName: string;
  shortDescription: string;
  fullDescription: string;
  requestBody: Record<string, any>;
  responseBody: Record<string, any>;
  curlSnippet: string;
  jsSnippet: string;
  pySnippet: string;
}

export const BLOODBRIDGE_APIS: ApiDefinition[] = [
  {
    id: 'predict-shortage',
    name: 'Blood Shortage Prediction API',
    endpoint: '/api/v1/predict-shortage',
    method: 'POST',
    iconName: 'TrendingDown',
    shortDescription: 'Predict stockout risks 7 to 30 days in advance using inventory burn models.',
    fullDescription: 'Calculates depletion days per blood type based on daily burn velocity, current stock, and pending surgical demand.',
    requestBody: {
      facility_id: "HOSP-NYC-402",
      horizon_days: 14,
      current_inventory: {
        "O_NEG": 12,
        "O_POS": 45,
        "A_NEG": 8,
        "B_POS": 22
      },
      scheduled_surgeries_count: 84
    },
    responseBody: {
      request_id: "req_8849021a-4901",
      prediction: {
        facility_id: "HOSP-NYC-402",
        forecast_horizon_days: 14,
        overall_shortage_risk: "CRITICAL",
        items: [
          { blood_type: "O_NEG", current_stock: 12, projected_demand: 34, deficit: -22, stockout_risk: "CRITICAL", depletion_days: 6.6 }
        ]
      },
      confidence: 0.942,
      reasoning: "Evaluated stock velocity and surgery demand for HOSP-NYC-402. Flagged risk tier: CRITICAL.",
      supporting_evidence: [
        { metric: "total_blood_types_evaluated", value: 4 },
        { metric: "total_units_in_stock", value: 87 }
      ],
      recommendation: "Initiate immediate replenishment order for 22 units across flagged critical blood types."
    },
    curlSnippet: `curl -X POST https://api.bloodbridge.ai/api/v1/predict-shortage \\
  -H "Authorization: Bearer bb_live_89f1a7d..." \\
  -H "Content-Type: application/json" \\
  -d '{
    "facility_id": "HOSP-NYC-402",
    "horizon_days": 14,
    "current_inventory": { "O_NEG": 12, "O_POS": 45 },
    "scheduled_surgeries_count": 84
  }'`,
    jsSnippet: `import { callBloodBridgeApi } from '@/lib/api-client';

const result = await callBloodBridgeApi(
  '/api/v1/predict-shortage',
  {
    facility_id: 'HOSP-NYC-402',
    horizon_days: 14,
    current_inventory: { O_NEG: 12, O_POS: 45 },
    scheduled_surgeries_count: 84
  },
  apiKey
);`,
    pySnippet: `import requests

url = "https://api.bloodbridge.ai/api/v1/predict-shortage"
headers = {"Authorization": "Bearer bb_live_89f1a7d..."}
payload = {
    "facility_id": "HOSP-NYC-402",
    "horizon_days": 14,
    "current_inventory": {"O_NEG": 12, "O_POS": 45},
    "scheduled_surgeries_count": 84
}

response = requests.post(url, json=payload, headers=headers)
print(response.json())`
  },
  {
    id: 'demand-forecast',
    name: 'Hospital Demand Forecast API',
    endpoint: '/api/v1/demand-forecast',
    method: 'POST',
    iconName: 'GitFork',
    shortDescription: 'Project surgical and seasonal blood demand velocity per hospital facility.',
    fullDescription: 'Projects 7/14/30-day demand surges using surgical procedure metrics, trauma intake velocity, and seasonal donor trends.',
    requestBody: {
      facility_id: "METRO-TRAUMA-1",
      forecast_horizon_days: 14,
      historical_daily_usage: { "O_NEG": 3.5, "O_POS": 8.0, "A_POS": 6.2 },
      upcoming_surgeries: [{ procedure: "CARDIAC_CABG", blood_units_needed: 4 }],
      seasonal_factor: 1.1
    },
    responseBody: {
      request_id: "req_3391024b-9901",
      prediction: {
        facility_id: "METRO-TRAUMA-1",
        forecast_horizon_days: 14,
        forecast_details: [
          { blood_type: "O_NEG", baseline_daily_demand: 3.5, projected_total_units_needed: 55, demand_trend: "INCREASING" }
        ]
      },
      confidence: 0.952,
      reasoning: "Demand projected using historical usage velocity and 1 scheduled procedure.",
      supporting_evidence: [{ metric: "total_projected_units", value: 55 }],
      recommendation: "Schedule donor collection drives to match projected demand of 55 total units over next 14 days."
    },
    curlSnippet: `curl -X POST https://api.bloodbridge.ai/api/v1/demand-forecast \\
  -H "Authorization: Bearer bb_live_89f1a7d..." \\
  -H "Content-Type: application/json" \\
  -d '{ "facility_id": "METRO-TRAUMA-1", "forecast_horizon_days": 14, "historical_daily_usage": {"O_NEG": 3.5} }'`,
    jsSnippet: `const result = await callBloodBridgeApi('/api/v1/demand-forecast', payload, apiKey);`,
    pySnippet: `response = requests.post("https://api.bloodbridge.ai/api/v1/demand-forecast", json=payload, headers=headers)`
  },
  {
    id: 'predict-expiry',
    name: 'Predict Unit Expiration API',
    endpoint: '/api/v1/predict-expiry',
    method: 'POST',
    iconName: 'ShieldAlert',
    shortDescription: 'Identify near-expiry units and assign waste risk probabilities.',
    fullDescription: 'Analyzes RBC/Platelet unit storage timelines to prevent discard by generating automated transfer alerts before blood expires.',
    requestBody: {
      facility_id: "HOSP-SUBURBAN-12",
      inventory_units: [
        { unit_id: "U-1092", blood_type: "B_POS", component_type: "RBC", days_to_expiration: 3 },
        { unit_id: "U-1093", blood_type: "O_POS", component_type: "RBC", days_to_expiration: 2 }
      ]
    },
    responseBody: {
      request_id: "req_1109482c-7721",
      prediction: {
        facility_id: "HOSP-SUBURBAN-12",
        total_units_analyzed: 2,
        units_at_risk_count: 2,
        potential_cost_waste_usd: 620.0,
        expiring_units: [
          { unit_id: "U-1093", blood_type: "O_POS", days_remaining: 2, discard_probability: 0.89, waste_risk_category: "CRITICAL", suggested_action: "Route unit U-1093 immediately to emergency trauma center." }
        ]
      },
      confidence: 0.980,
      reasoning: "Analyzed 2 inventory units. Identified 2 units at imminent risk of expiration.",
      supporting_evidence: [{ metric: "at_risk_count", value: 2 }],
      recommendation: "Transfer or consume the 2 flagged units to avoid $620 in financial waste."
    },
    curlSnippet: `curl -X POST https://api.bloodbridge.ai/api/v1/predict-expiry \\
  -H "Authorization: Bearer bb_live_89f1a7d..." \\
  -H "Content-Type: application/json" \\
  -d '{ "facility_id": "HOSP-SUBURBAN-12", "inventory_units": [...] }'`,
    jsSnippet: `const result = await callBloodBridgeApi('/api/v1/predict-expiry', payload, apiKey);`,
    pySnippet: `response = requests.post("https://api.bloodbridge.ai/api/v1/predict-expiry", json=payload, headers=headers)`
  },
  {
    id: 'smart-redistribution',
    name: 'Smart Redistribution API',
    endpoint: '/api/v1/smart-redistribution',
    method: 'POST',
    iconName: 'Truck',
    shortDescription: 'Calculate optimal inter-hospital exchange routes and cold-chain dispatches.',
    fullDescription: 'Determines minimum-transit routes between regional hospitals to balance inventory and eliminate spoilage.',
    requestBody: {
      source_facility: "REGIONAL-BLOOD-HUB-A",
      destination_facilities: [
        { facility_id: "ST-JUDE-HOSPITAL", required_units: { "O_NEG": 5, "O_POS": 10 }, distance_km: 14.2 }
      ],
      available_units_for_transfer: { "O_NEG": 10, "O_POS": 20 },
      max_transit_time_mins: 45
    },
    responseBody: {
      request_id: "req_7781029d-4401",
      prediction: {
        source_facility: "REGIONAL-BLOOD-HUB-A",
        total_units_optimized: 15,
        optimal_routes: [
          { route_id: "RT-8842A", target_facility_id: "ST-JUDE-HOSPITAL", transferred_units: { O_NEG: 5, O_POS: 10 }, estimated_transit_mins: 25, cold_chain_compliance_score: 0.995 }
        ]
      },
      confidence: 0.965,
      reasoning: "Calculated optimal dispatch routes to 1 destination hospital from REGIONAL-BLOOD-HUB-A.",
      supporting_evidence: [{ metric: "total_transferred_units", value: 15 }],
      recommendation: "Dispatch express cold-chain courier along 1 calculated minimum-transit route."
    },
    curlSnippet: `curl -X POST https://api.bloodbridge.ai/api/v1/smart-redistribution \\
  -H "Authorization: Bearer bb_live_89f1a7d..." \\
  -H "Content-Type: application/json" \\
  -d '{ "source_facility": "REGIONAL-BLOOD-HUB-A", "destination_facilities": [...] }'`,
    jsSnippet: `const result = await callBloodBridgeApi('/api/v1/smart-redistribution', payload, apiKey);`,
    pySnippet: `response = requests.post("https://api.bloodbridge.ai/api/v1/smart-redistribution", json=payload, headers=headers)`
  },
  {
    id: 'emergency-response',
    name: 'Emergency Surge Response API',
    endpoint: '/api/v1/emergency-response',
    method: 'POST',
    iconName: 'Zap',
    shortDescription: 'Coordinate emergency mass casualty blood dispatches across regional hubs.',
    fullDescription: 'Calculates multi-hub emergency supply matrices for trauma incidents without causing secondary regional stockouts.',
    requestBody: {
      incident_id: "MCI-2026-904",
      trauma_center_id: "CENTRAL-TRAUMA-1",
      required_o_neg: 40,
      required_o_pos: 80,
      severity_tier: "MASS_CASUALTY_TIER_1"
    },
    responseBody: {
      request_id: "req_9940128e-5501",
      prediction: {
        incident_id: "MCI-2026-904",
        trauma_center_id: "CENTRAL-TRAUMA-1",
        fulfillment_percentage: 100.0,
        emergency_corridor_active: true,
        source_allocations: [
          { hub_id: "BLOOD-HUB-NORTH", allocated_o_neg: 20, allocated_o_pos: 40, eta_minutes: 12 },
          { hub_id: "BLOOD-HUB-EAST", allocated_o_neg: 20, allocated_o_pos: 40, eta_minutes: 18 }
        ]
      },
      confidence: 0.975,
      reasoning: "Emergency dispatch generated for incident MCI-2026-904 at CENTRAL-TRAUMA-1. 100% supply allocated.",
      supporting_evidence: [{ metric: "total_emergency_units_allocated", value: 120 }],
      recommendation: "Activate green corridor priority transit and prepare trauma bay receiving dock."
    },
    curlSnippet: `curl -X POST https://api.bloodbridge.ai/api/v1/emergency-response \\
  -H "Authorization: Bearer bb_live_89f1a7d..." \\
  -H "Content-Type: application/json" \\
  -d '{ "incident_id": "MCI-2026-904", "trauma_center_id": "CENTRAL-TRAUMA-1", "required_o_neg": 40, "required_o_pos": 80 }'`,
    jsSnippet: `const result = await callBloodBridgeApi('/api/v1/emergency-response', payload, apiKey);`,
    pySnippet: `response = requests.post("https://api.bloodbridge.ai/api/v1/emergency-response", json=payload, headers=headers)`
  },
  {
    id: 'explain-ai',
    name: 'Explainable AI Clinical Audit API',
    endpoint: '/api/v1/explain-ai',
    method: 'POST',
    iconName: 'Clock',
    shortDescription: 'Generate audit-ready clinical explainability logs for AI predictions.',
    fullDescription: 'Formulates decision tree breakdowns and feature importance weights for clinical compliance auditing.',
    requestBody: {
      prediction_id: "PRED-99402",
      endpoint_name: "/api/v1/predict-shortage",
      input_payload: { facility_id: "HOSP-NYC-402" }
    },
    responseBody: {
      request_id: "req_4490182f-1102",
      prediction: {
        prediction_id: "PRED-99402",
        endpoint_name: "/api/v1/predict-shortage",
        decision_tree_summary: "Multi-factorial deterministic rule tree evaluating stock velocity, surgery volume, and cold-chain constraints.",
        key_factors: [
          { factor_name: "Historical Daily Burn Velocity", weight: 0.45, contribution: "High impact on depletion date" }
        ],
        compliance_protocol_reference: "AABB_STANDARD_B4_SECTION_2"
      },
      confidence: 0.985,
      reasoning: "Generated clinical audit trail for endpoint /api/v1/predict-shortage.",
      supporting_evidence: [{ metric: "clinical_factors_evaluated", value: 3 }],
      recommendation: "Retain this explainability record in facility transfusion committee audit log."
    },
    curlSnippet: `curl -X POST https://api.bloodbridge.ai/api/v1/explain-ai \\
  -H "Authorization: Bearer bb_live_89f1a7d..." \\
  -H "Content-Type: application/json" \\
  -d '{ "prediction_id": "PRED-99402", "endpoint_name": "/api/v1/predict-shortage" }'`,
    jsSnippet: `const result = await callBloodBridgeApi('/api/v1/explain-ai', payload, apiKey);`,
    pySnippet: `response = requests.post("https://api.bloodbridge.ai/api/v1/explain-ai", json=payload, headers=headers)`
  },
  {
    id: 'compatibility-crossmatch',
    name: 'Blood Compatibility & Safe Substitution API',
    endpoint: '/api/v1/compatibility/crossmatch',
    method: 'POST',
    iconName: 'ShieldAlert',
    shortDescription: 'Calculate ABO/Rh(D) cross-match compatibility and safe emergency substitute buffers.',
    fullDescription: 'Evaluates universal donor/recipient matrices and calculates safe substitute blood allocations when target groups are depleted.',
    requestBody: {
      recipient_blood_group: "A-NEG",
      component_type: "RBC",
      units_required: 4,
      current_inventory: { "O-NEG": 5, "O-POS": 10, "A-NEG": 1, "A-POS": 8 }
    },
    responseBody: {
      request_id: "compat_902a11bf",
      prediction: {
        recipient_blood_group: "A-NEG",
        component_type: "RBC",
        universal_donor_buffer: "O-NEG (RBC) / AB-POS (Plasma)",
        compatible_donor_groups: ["O-NEG", "A-NEG"],
        substitution_recommendation: {
          target_blood_group: "A-NEG",
          units_needed: 4,
          total_allocated: 4,
          allocated_substitutions: { "A-NEG": 1, "O-NEG": 3 },
          safety_tier: "SUBSTITUTE_ALLOCATED"
        },
        clinical_audit_hash: "a4f89d023b1c889f012..."
      },
      confidence: 0.99,
      reasoning: "Verified ABO and Rh(D) compatibility for recipient A-NEG.",
      recommendation: "Emergency compatibility substitution activated. Perform immediate major cross-matching."
    },
    curlSnippet: `curl -X POST https://api.bloodbridge.ai/api/v1/compatibility/crossmatch \\
  -H "Authorization: Bearer bb_live_89f1a7d..." \\
  -H "Content-Type: application/json" \\
  -d '{ "recipient_blood_group": "A-NEG", "component_type": "RBC", "units_required": 4 }'`,
    jsSnippet: `const result = await callBloodBridgeApi('/api/v1/compatibility/crossmatch', payload, apiKey);`,
    pySnippet: `response = requests.post("https://api.bloodbridge.ai/api/v1/compatibility/crossmatch", json=payload, headers=headers)`
  },
  {
    id: 'copilot-briefing',
    name: 'Clinical AI Copilot Executive Briefing API',
    endpoint: '/api/v1/copilot/briefing',
    method: 'POST',
    iconName: 'Zap',
    shortDescription: 'Generate automated transfusion director executive briefings and clinical action items.',
    fullDescription: 'Synthesizes real-time inventory levels, pending transfusion queues, and expiration risks into prioritized medical audit items.',
    requestBody: {
      facility_id: "Apollo Blood Centre",
      time_horizon_days: 7
    },
    responseBody: {
      request_id: "copilot_brief_7749021a",
      prediction: {
        facility_id: "Apollo Blood Centre",
        generated_at: "2026-08-19 02:15:00 UTC",
        executive_summary: "Transfusion intelligence audit: Operational inventory stands at 50 available units across 8 blood groups.",
        risk_level: "OPTIMAL_STABLE",
        critical_alerts: ["All operational metrics within standard clinical safety parameters."],
        action_items: [
          { priority: "HIGH", category: "NEAR_EXPIRY_DISPATCH", action: "Apply strict FEFO dispatch for units expiring within 72h." }
        ],
        attestation_state_hash: "99bf81c0021ae334..."
      },
      confidence: 0.96,
      reasoning: "Synthesized live HIS operational telemetry into actionable clinical recommendations.",
      recommendation: "Review top high-priority action items and authorize emergency donor recall if needed."
    },
    curlSnippet: `curl -X POST https://api.bloodbridge.ai/api/v1/copilot/briefing \\
  -H "Authorization: Bearer bb_live_89f1a7d..." \\
  -H "Content-Type: application/json" \\
  -d '{ "facility_id": "Apollo Blood Centre", "time_horizon_days": 7 }'`,
    jsSnippet: `const result = await callBloodBridgeApi('/api/v1/copilot/briefing', payload, apiKey);`,
    pySnippet: `response = requests.post("https://api.bloodbridge.ai/api/v1/copilot/briefing", json=payload, headers=headers)`
  },
  {
    id: 'donor-outreach',
    name: 'Predictive Voluntary Donor Recall API',
    endpoint: '/api/v1/donor-outreach/recommendations',
    method: 'POST',
    iconName: 'TrendingDown',
    shortDescription: 'AI-driven voluntary donor matching and recall scheduling based on predicted stockout deficits.',
    fullDescription: 'Ranks registered voluntary donors based on 90-day donation eligibility, geographic proximity, and deficit blood group rarity.',
    requestBody: {
      facility_id: "Apollo Blood Centre",
      target_blood_groups: ["O-NEG", "A-NEG"],
      max_donors_to_recall: 5
    },
    responseBody: {
      request_id: "donor_recall_891102ba",
      prediction: {
        facility_id: "Apollo Blood Centre",
        targeted_shortage_groups: ["O-NEG", "A-NEG"],
        total_eligible_donors_identified: 9,
        predicted_yield_units: 4,
        outreach_priority_tier: "CRITICAL_CODE_ORANGE",
        recommended_candidates: [
          {
            donor_id: "DNR-7721",
            blood_group: "O-NEG",
            days_since_last_donation: 112,
            contact_priority_score: 1.85,
            recommended_channel: "Automated SMS & WhatsApp Priority Dispatch",
            scheduled_appointment_slot: "Tomorrow 10:00 AM"
          }
        ],
        attestation_state_hash: "1198fbc0912d78..."
      },
      confidence: 0.94,
      reasoning: "Identified optimal voluntary donors for deficit groups. Outreach predicted to yield ~4 buffer units.",
      recommendation: "Trigger automated priority outreach for slots over the next 48 hours."
    },
    curlSnippet: `curl -X POST https://api.bloodbridge.ai/api/v1/donor-outreach/recommendations \\
  -H "Authorization: Bearer bb_live_89f1a7d..." \\
  -H "Content-Type: application/json" \\
  -d '{ "facility_id": "Apollo Blood Centre", "target_blood_groups": ["O-NEG", "A-NEG"] }'`,
    jsSnippet: `const result = await callBloodBridgeApi('/api/v1/donor-outreach/recommendations', payload, apiKey);`,
    pySnippet: `response = requests.post("https://api.bloodbridge.ai/api/v1/donor-outreach/recommendations", json=payload, headers=headers)`
  }
];
