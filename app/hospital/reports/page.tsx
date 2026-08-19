'use client';

import React from 'react';
import { BarChart3, Download } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

const DAILY_USAGE_DATA = [
  { day: 'Mon', issued: 18, received: 14, expired: 1 },
  { day: 'Tue', issued: 22, received: 16, expired: 0 },
  { day: 'Wed', issued: 25, received: 20, expired: 2 },
  { day: 'Thu', issued: 19, received: 12, expired: 1 },
  { day: 'Fri', issued: 30, received: 22, expired: 0 },
  { day: 'Sat', issued: 15, received: 10, expired: 1 },
  { day: 'Sun', issued: 12, received: 8, expired: 0 }
];

export default function OperationalReportsPage() {
  return (
    <div className="space-y-4 font-sans text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white border border-slate-200 p-4 rounded-2xl shadow-sm">
        <div className="flex items-center space-x-2">
          <BarChart3 className="w-5 h-5 text-blue-600" />
          <h1 className="font-bold text-sm text-slate-900 uppercase">Layer 1: Operational Reports & Summaries</h1>
          <span className="text-slate-300 font-mono">|</span>
          <span className="text-slate-500 font-mono text-[11px]">Transfusion Statistics & Daily Intake Audits</span>
        </div>

        <div className="flex items-center space-x-2">
          <button className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold flex items-center space-x-1">
            <Download className="w-3.5 h-3.5" />
            <span>Export PDF Audit</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-1">
          <div className="text-[10px] text-slate-500 uppercase font-semibold">Total Weekly Issued</div>
          <div className="text-2xl font-bold text-blue-600">141 Units</div>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-1">
          <div className="text-[10px] text-slate-500 uppercase font-semibold">Total Weekly Received</div>
          <div className="text-2xl font-bold text-emerald-600">102 Units</div>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-1">
          <div className="text-[10px] text-slate-500 uppercase font-semibold">Total Expired / Discarded</div>
          <div className="text-2xl font-bold text-red-600">5 Units</div>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-1">
          <div className="text-[10px] text-slate-500 uppercase font-semibold">Transfusion Efficiency</div>
          <div className="text-2xl font-bold text-slate-900">96.5%</div>
        </div>
      </div>

      {/* Chart */}
      <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-3">
        <div className="font-bold text-slate-900 border-b border-slate-100 pb-2 text-sm">
          Daily Blood Issues vs Donations Intake (7 Days)
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={DAILY_USAGE_DATA} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 2" stroke="#E2E8F0" opacity={0.6} />
              <XAxis dataKey="day" stroke="#64748B" fontSize={11} />
              <YAxis stroke="#64748B" fontSize={11} />
              <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#CBD5E1', borderRadius: '12px', fontSize: '11px' }} />
              <Bar dataKey="issued" name="Units Issued" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="received" name="Donations Received" fill="#10B981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expired" name="Expired/Discarded" fill="#EF4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
