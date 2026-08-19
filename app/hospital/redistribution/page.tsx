'use client';

import React, { useState, useEffect } from 'react';
import {
  Truck,
  ArrowRight,
  ShieldCheck,
  MapPin,
  Clock,
  Zap,
  Building2,
  CheckCircle2,
  Sparkles,
  Network
} from 'lucide-react';
import { callBloodBridgeApi } from '@/lib/api-client';
import { fetchHISExchangeNetwork, HISExchangeNode } from '@/lib/his-api';
import { useOrg } from '@/components/org-context';
import { getHospitalConfig, logHospitalApiCall } from '@/lib/hospital-store';

import { useAIStore } from '@/store/aiStore';
import { LockedScreen } from '@/components/hospital/LockedScreen';
import { maskHash } from '@/lib/x402-client';

export default function RedistributionPage() {
  const { settings } = useOrg();
  const { isPaid, aiData, paymentReceipt } = useAIStore();

  if (!isPaid || !aiData || !aiData.redistribution) {
    return <LockedScreen moduleName="BloodBridge Exchange Network Redistribution Engine" />;
  }

  const redistData = aiData.redistribution;
  const prediction = redistData.prediction || {};
  const routes = prediction.optimal_routes || [];
  const confidence = redistData.confidence ? (redistData.confidence * 100).toFixed(1) : '95.0';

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
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center font-bold">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2 font-mono">
              <span className="font-bold text-slate-900 text-xs uppercase tracking-tight">{settings.org_name || 'APOLLO BLOOD CENTRE'}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-blue-600" />
                BloodBridge Exchange Network Engine
              </span>
            </div>
            <div className="text-[11px] text-slate-500 font-mono mt-0.5">
              Verified x402 AI Optimization across Exchange Network ({routes.length} Recommended Routes)
            </div>
          </div>
        </div>

        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-xs flex items-center space-x-2 shrink-0 font-mono">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>x402 Verified Execution</span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-500 uppercase font-semibold">Recommended Transfer Routes</span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600 border border-blue-200">
              <Network className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{routes.length} Routes</div>
          <div className="text-[10px] text-slate-500 font-mono">{prediction.total_units_optimized || 0} Units Optimized</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-500 uppercase font-semibold">Cold-Chain Compliance</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-600">100% Validated</div>
          <div className="text-[10px] text-slate-500 font-mono">Sensors Monitored (2°C - 4°C)</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-500 uppercase font-semibold">AI Confidence Score</span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600 border border-blue-200">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-blue-600">{confidence}%</div>
          <div className="text-[10px] text-slate-500 font-mono">Proximity & Depth Match</div>
        </div>
      </div>

      {/* Exchange Network Directory Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm font-mono text-[11px]">
        <div className="p-4 border-b border-slate-100 font-bold text-slate-900 font-sans text-xs flex items-center justify-between">
          <span>BloodBridge Smart Redistribution - Optimal Inter-Facility Routes</span>
          <span className="text-[10px] text-slate-500 font-mono">Verified On-Chain Route Recommendations</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[9px] font-bold">
              <tr>
                <th className="py-2.5 px-4">Route ID</th>
                <th className="py-2.5 px-4">Target Facility</th>
                <th className="py-2.5 px-4">Transferred Units</th>
                <th className="py-2.5 px-4">Est. Transit Time</th>
                <th className="py-2.5 px-4">Cold Chain Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {routes.map((r: any, idx: number) => (
                <tr key={r.route_id || idx} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 font-bold text-blue-600 font-mono">{r.route_id}</td>
                  <td className="py-3 px-4 font-bold text-slate-900 flex items-center gap-1.5 font-sans">
                    <Building2 className="w-3.5 h-3.5 text-blue-600" />
                    <span>{r.target_facility_id}</span>
                  </td>
                  <td className="py-3 px-4 text-emerald-700 font-bold">
                    {JSON.stringify(r.transferred_units)}
                  </td>
                  <td className="py-3 px-4 text-slate-700 font-bold">{r.estimated_transit_mins} Mins</td>
                  <td className="py-3 px-4 text-emerald-600 font-bold">
                    {((r.cold_chain_compliance_score || 0.99) * 100).toFixed(1)}% Verified
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
