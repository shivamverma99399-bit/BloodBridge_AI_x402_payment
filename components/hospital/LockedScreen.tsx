'use client';

import React from 'react';
import Link from 'next/link';
import { Lock, Sparkles, ArrowRight, ShieldAlert } from 'lucide-react';
import { X402_CONFIG, maskHash } from '@/lib/x402-client';

interface LockedScreenProps {
  moduleName?: string;
}

export function LockedScreen({ moduleName = 'AI Predictive Intelligence' }: LockedScreenProps) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-6 shadow-xl relative overflow-hidden my-4">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-emerald-500 to-indigo-500"></div>

      <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center mx-auto shadow-inner">
        <Lock className="w-8 h-8" />
      </div>

      <div className="space-y-2 max-w-lg mx-auto">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-900/40 border border-blue-700/50 text-blue-300 font-mono text-[11px] font-bold">
          <Sparkles className="w-3 h-3 text-yellow-400" />
          <span>x402 Protocol • Algorand TestNet Paywall</span>
        </div>
        <h2 className="text-xl font-extrabold text-white tracking-tight">
          {moduleName} Locked
        </h2>
        <p className="text-slate-400 text-xs leading-relaxed font-normal">
          This AI module is protected by x402 on-chain micropayments. One payment of <strong>${X402_CONFIG.price} USDC</strong> on Algorand TestNet unlocks ALL AI modules across the system.
        </p>
      </div>

      {/* Specifications Pill */}
      <div className="inline-grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-slate-800/80 border border-slate-700/60 rounded-xl text-left font-mono text-[11px] max-w-xl mx-auto">
        <div>
          <div className="text-slate-500 text-[9px] uppercase font-bold">Execution Price</div>
          <div className="text-emerald-400 font-extrabold mt-0.5">${X402_CONFIG.price} USDC</div>
        </div>
        <div>
          <div className="text-slate-500 text-[9px] uppercase font-bold">Network</div>
          <div className="text-white font-semibold mt-0.5">Algorand TestNet</div>
        </div>
        <div>
          <div className="text-slate-500 text-[9px] uppercase font-bold">ASA Token ID</div>
          <div className="text-blue-300 font-semibold mt-0.5">USDC (#{X402_CONFIG.assetId})</div>
        </div>
      </div>

      <div>
        <Link
          href="/hospital"
          className="inline-flex items-center space-x-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white font-mono font-bold text-xs tracking-wide shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 transition-all mx-auto"
        >
          <Sparkles className="w-4 h-4 text-yellow-300" />
          <span>Go to AI Command Center to Unlock (${X402_CONFIG.price} USDC)</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
