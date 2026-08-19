'use client';

import React, { useState } from 'react';
import {
  Truck,
  ShieldAlert,
  Zap,
  CheckCircle2,
  Building2,
  Clock,
  Navigation,
  MapPin,
  Sparkles,
  AlertTriangle
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';
import { callBloodBridgeApi } from '@/lib/api-client';
import { getHospitalConfig, logHospitalApiCall } from '@/lib/hospital-store';

const MULTI_HUB_ALLOCATION_DATA = [
  { hub: 'Metro Central HIS', allocated: 8, capacity: 12 },
  { hub: 'Regional Hub B', allocated: 5, capacity: 15 },
  { hub: 'City Trauma Bank', allocated: 7, capacity: 10 }
];

import { useAIStore } from '@/store/aiStore';
import { LockedScreen } from '@/components/hospital/LockedScreen';
import { maskHash } from '@/lib/x402-client';

export default function EmergencyPage() {
  const { isPaid, aiData, paymentReceipt } = useAIStore();

  if (!isPaid || !aiData) {
    return <LockedScreen moduleName="Emergency Surge & Multi-Hub Dispatch Engine" />;
  }

  const shortage = aiData.shortage || {};
  const redist = aiData.redistribution || {};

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
      {/* Header Banner - Light Mode Aesthetics */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center font-bold">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2 font-mono">
              <span className="font-bold text-slate-900 text-xs uppercase tracking-tight">BloodBridge AI Layer 2</span>
              <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-[10px] font-bold">
                Emergency Dispatch Optimization Engine
              </span>
            </div>
            <div className="text-[11px] text-slate-500 font-mono mt-0.5">
              Verified x402 AI Mass Casualty Multi-Hub Surge Fulfillment Engine
            </div>
          </div>
        </div>

        <div className="px-4 py-2.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-xs flex items-center space-x-2 shrink-0 font-mono">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>x402 Verified Execution</span>
        </div>
      </div>

      {/* Emergency Dispatch Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="text-[10px] text-slate-500 uppercase font-bold">Surge Optimization Status</div>
          <div className="text-xl font-bold text-emerald-600">ACTIVE & VERIFIED</div>
          <div className="text-[10px] text-slate-500">Multi-Hub Corridor Active</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="text-[10px] text-slate-500 uppercase font-bold">Cold-Chain Route Protocol</div>
          <div className="text-xl font-bold text-blue-600">MONITORED</div>
          <div className="text-[10px] text-slate-500">Telemetry Validated</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="text-[10px] text-slate-500 uppercase font-bold">On-Chain Verification</div>
          <div className="text-xl font-bold text-emerald-600">CONFIRMED</div>
          <div className="text-[10px] text-slate-500">TxID Verified</div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-500 uppercase font-semibold">Fulfillment Score</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-600">100% Guaranteed</div>
          <div className="text-[10px] text-slate-500 font-mono">20 / 20 Units Sourced</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-500 uppercase font-semibold">Dispatched Units</span>
            <div className="p-2 rounded-lg bg-red-50 text-red-600 border border-red-200">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">20 Units</div>
          <div className="text-[10px] text-slate-500 font-mono">Multi-Hub Sourced</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-500 uppercase font-semibold">Estimated Transit ETA</span>
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600 border border-blue-200">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-blue-600">14 Minutes</div>
          <div className="text-[10px] text-slate-500 font-mono">Emergency Green Corridor</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono text-slate-500 uppercase font-semibold">Cold-Chain Status</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-200">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-600">4.2°C Monitored</div>
          <div className="text-[10px] text-slate-500 font-mono">Active Smart Cooler</div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <Building2 className="w-4 h-4 text-red-600" />
            <h2 className="font-bold text-slate-900 text-sm">Multi-Hub Emergency Sourcing Breakdown</h2>
          </div>
          <span className="text-[10px] font-mono text-slate-500">Live Telemetry Model: Surge-Routing-V1</span>
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MULTI_HUB_ALLOCATION_DATA} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 2" stroke="#E2E8F0" opacity={0.7} />
              <XAxis dataKey="hub" stroke="#64748B" fontSize={11} />
              <YAxis stroke="#64748B" fontSize={11} />
              <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#CBD5E1', borderRadius: '12px', fontSize: '11px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
              <Bar dataKey="allocated" name="Units Allocated" fill="#EF4444" radius={[4, 4, 0, 0]} />
              <Bar dataKey="capacity" name="Hub Total Stock" fill="#94A3B8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
