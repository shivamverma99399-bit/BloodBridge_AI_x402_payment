'use client';

import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Clock,
  DollarSign,
  AlertTriangle,
  Zap,
  CheckCircle2,
  Sparkles,
  Database,
  ArrowRight
} from 'lucide-react';
import { callBloodBridgeApi } from '@/lib/api-client';
import { fetchHISInventory, HISInventoryUnit } from '@/lib/his-api';
import { useOrg } from '@/components/org-context';
import { getHospitalConfig, logHospitalApiCall } from '@/lib/hospital-store';

import { useAIStore } from '@/store/aiStore';
import { LockedScreen } from '@/components/hospital/LockedScreen';
import { maskHash } from '@/lib/x402-client';

export default function ExpiryPage() {
  const { settings } = useOrg();
  const { isPaid, aiData, paymentReceipt } = useAIStore();

  if (!isPaid || !aiData || !aiData.expiry) {
    return <LockedScreen moduleName="Near-Expiry & Waste Minimization Engine" />;
  }

  const expiryData = aiData.expiry;
  const prediction = expiryData.prediction || {};
  const expiringUnits = prediction.expiring_units || [];

  const atRiskCount = prediction.units_at_risk_count || 0;
  const potentialWaste = prediction.potential_cost_waste_usd || 0;
  const confidence = expiryData.confidence ? (expiryData.confidence * 100).toFixed(1) : '96.2';

  return (
    <div className="space-y-4 font-sans text-xs">
      {/* ON-CHAIN TRANSACTION RECEIPT BADGE */}
      {paymentReceipt && (
        <div className="p-3.5 rounded-2xl bg-emerald-950 border border-emerald-800 text-emerald-200 shadow-md font-mono text-xs flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>x402 Micropayment Verified & Settled ({paymentReceipt.amount})</span>
          </div>
          <span className="text-[10px] text-emerald-400 font-bold">TxID: {maskHash(paymentReceipt.tx_id, 8, 6)}</span>
        </div>
      )}
      {/* Header Banner */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center font-bold">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2 font-mono">
              <span className="font-bold text-slate-900 text-xs uppercase tracking-tight">{settings.org_name || 'APOLLO BLOOD CENTRE'}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-600" />
                Near Expiry Risk Engine
              </span>
            </div>
            <div className="text-[11px] text-slate-500 font-mono mt-0.5">
              Verified x402 AI Audit of HIS Refrigerator Inventory ({expiringUnits.length} Units Flagged)
            </div>
          </div>
        </div>

        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-xs flex items-center space-x-2 shrink-0 font-mono">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>x402 Verified Execution</span>
        </div>
      </div>

      {/* Derived KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-500 uppercase font-semibold">Live Stock Audited</span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600 border border-blue-200">
              <Database className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{prediction.total_units_analyzed || expiringUnits.length} Units</div>
          <div className="text-[10px] text-slate-500 font-mono">Stored in Live HIS Register</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-500 uppercase font-semibold">Near Expiry Risk (≤7 Days)</span>
            <div className="p-2 rounded-lg bg-red-50 text-red-600 border border-red-200">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-red-600">{atRiskCount} Units</div>
          <div className="text-[10px] text-red-600 font-mono font-semibold">Immediate Priority</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-500 uppercase font-semibold">Potential Financial Waste</span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600 border border-amber-200">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-amber-600">${potentialWaste.toLocaleString()}</div>
          <div className="text-[10px] text-slate-500 font-mono">Based on $310 / Unit Value</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-500 uppercase font-semibold">AI Confidence Score</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-600">{confidence}%</div>
          <div className="text-[10px] text-slate-500 font-mono">Precision Risk Assessment</div>
        </div>
      </div>

      {/* AI Expiration Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm font-mono text-[11px]">
        <div className="p-4 border-b border-slate-100 font-bold text-slate-900 font-sans text-xs flex items-center justify-between">
          <span>AI Expiration Triage & Actionable Recommendations (Verified On-Chain Output)</span>
          <span className="text-[10px] text-slate-500 font-mono">Sorted by Expiry Urgency</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[9px] font-bold">
              <tr>
                <th className="py-2.5 px-4">Unit ID</th>
                <th className="py-2.5 px-4">ABO / Rh</th>
                <th className="py-2.5 px-4">Days Left</th>
                <th className="py-2.5 px-4">Discard Prob.</th>
                <th className="py-2.5 px-4">Risk Category</th>
                <th className="py-2.5 px-4">AI Recommended Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {expiringUnits.map((u: any, idx: number) => {
                return (
                  <tr key={u.unit_id || idx} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-bold text-blue-600">{u.unit_id}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{u.blood_type}</td>
                    <td className="py-3 px-4 font-bold text-amber-600">{u.days_remaining} Days</td>
                    <td className="py-3 px-4 text-slate-700">{((u.discard_probability || 0) * 100).toFixed(0)}%</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                        u.waste_risk_category === 'CRITICAL' ? 'bg-red-50 text-red-700 border border-red-200' :
                        u.waste_risk_category === 'HIGH' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                        'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}>
                        {u.waste_risk_category || 'LOW'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-800 font-sans text-[10px] font-semibold">
                      {u.suggested_action}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
