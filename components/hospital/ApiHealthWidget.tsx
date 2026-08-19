'use client';

import React, { useEffect, useState } from 'react';
import { getHospitalConfig, verifyHospitalConnection, saveHospitalConfig, HospitalConfig } from '@/lib/hospital-store';
import { Activity, ShieldCheck, AlertCircle, RefreshCw } from 'lucide-react';
import Link from 'next/link';

export function ApiHealthWidget() {
  const [config, setConfig] = useState<HospitalConfig | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const loadAndVerify = async () => {
    const cfg = getHospitalConfig();
    setConfig(cfg);

    if (cfg.apiKey) {
      setIsVerifying(true);
      const res = await verifyHospitalConnection(cfg.baseUrl, cfg.apiKey);
      const updated = saveHospitalConfig({
        isConnected: res.success,
        latencyMs: res.latencyMs,
        apiVersion: res.version,
        lastVerified: new Date().toLocaleTimeString()
      });
      setConfig(updated);
      setIsVerifying(false);
    }
  };

  useEffect(() => {
    loadAndVerify();
  }, []);

  if (!config) return null;

  return (
    <div className="flex items-center space-x-3 bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 font-sans">
      <div className="flex items-center space-x-2">
        <div className="w-6 h-6 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center">
          <Activity className="w-3.5 h-3.5" />
        </div>
        <div>
          <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider leading-none">BloodBridge AI API</div>
          <div className="flex items-center space-x-1.5 mt-0.5">
            {config.isConnected ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-xs font-bold text-emerald-400">Connected</span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                <span className="text-xs font-bold text-amber-400">Unconfigured</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="h-6 w-px bg-slate-800 hidden sm:block"></div>

      <div className="hidden sm:flex items-center space-x-3 text-xs font-mono text-slate-300">
        <div>
          <span className="text-slate-500 text-[10px]">Ver: </span>
          <span className="font-semibold text-slate-200">{config.apiVersion}</span>
        </div>
        <div>
          <span className="text-slate-500 text-[10px]">Latency: </span>
          <span className="font-semibold text-emerald-400">{config.latencyMs}ms</span>
        </div>
      </div>

      {!config.isConnected && (
        <Link
          href="/hospital/integration"
          className="ml-2 px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-semibold transition-colors shrink-0"
        >
          Connect API Key
        </Link>
      )}
    </div>
  );
}
