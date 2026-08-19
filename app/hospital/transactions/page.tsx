'use client';

import React, { useState, useEffect } from 'react';
import { History } from 'lucide-react';
import { fetchHISTransactions, HISTransaction } from '@/lib/his-api';

export default function TransactionsPage() {
  const [txs, setTxs] = useState<HISTransaction[]>([]);

  useEffect(() => {
    fetchHISTransactions().then(setTxs);
  }, []);

  return (
    <div className="space-y-4 font-sans text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white border border-slate-200 p-4 rounded-2xl shadow-sm">
        <div className="flex items-center space-x-2">
          <History className="w-5 h-5 text-emerald-600" />
          <h1 className="font-bold text-sm text-slate-900 uppercase">Layer 1: Inventory Operational Audit Log</h1>
          <span className="text-slate-300 font-mono">|</span>
          <span className="text-slate-500 font-mono text-[11px]">{txs.length} Recorded Operational Events</span>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden font-mono text-[11px] shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[9px] font-bold">
            <tr>
              <th className="py-2.5 px-4">Transaction ID</th>
              <th className="py-2.5 px-4">Event Type</th>
              <th className="py-2.5 px-4">Unit ID / Barcode</th>
              <th className="py-2.5 px-4">Blood Type</th>
              <th className="py-2.5 px-4">Operator</th>
              <th className="py-2.5 px-4">Timestamp</th>
              <th className="py-2.5 px-4">Operational Remarks</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {txs.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                <td className="py-3 px-4 font-bold text-blue-600">{t.id}</td>
                <td className="py-3 px-4 font-bold">
                  <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold ${
                    t.type === 'DONATION_RECEIVED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                    t.type === 'BLOOD_ISSUED' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                    t.type === 'UNIT_DISCARDED' ? 'bg-red-50 text-red-700 border border-red-200' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {t.type.replace('_', ' ')}
                  </span>
                </td>
                <td className="py-3 px-4 font-bold text-slate-900">{t.unit_id}</td>
                <td className="py-3 px-4 text-slate-700">{t.blood_type}</td>
                <td className="py-3 px-4 text-slate-500">{t.operator}</td>
                <td className="py-3 px-4 text-slate-500">{t.timestamp}</td>
                <td className="py-3 px-4 text-slate-800 font-sans font-medium">{t.remarks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
