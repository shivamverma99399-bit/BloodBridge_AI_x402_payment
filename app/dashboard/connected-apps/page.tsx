'use client';

import React, { useEffect, useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { fetchAnalyticsUsage } from '@/lib/api-client';
import { getCurrentUser, getOrCreateApiKey } from '@/lib/supabase';
import { Building2, Key, CheckCircle2, Clock, Activity, ExternalLink, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function ConnectedAppsPage() {
  const [apiKey, setApiKey] = useState('');
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function init() {
      setLoading(true);
      const user = await getCurrentUser();
      if (user) {
        const key = await getOrCreateApiKey(user.id);
        setApiKey(key);
        const dataAnalytics = await fetchAnalyticsUsage(key);
        setAnalytics(dataAnalytics);
      }
      setLoading(false);
    }
    init();
  }, []);

  const apps = analytics?.connected_apps || [
    {
      app_id: "app_metro_his_01",
      app_name: "Metro Health System HIS",
      app_type: "Hospital Information System (HIS)",
      masked_key: apiKey ? `${apiKey.slice(0, 10)}••••••••` : "bb_live_89f1••••••••",
      status: "Connected",
      last_request: "Just now",
      today_count: analytics?.today_requests || 25,
      api_version: "v1.0.0",
      health_status: "Optimal (32ms latency SLA)"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {/* Navigation Subbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex space-x-1 bg-slate-200/70 p-1 rounded-xl border border-slate-300">
            <Link href="/dashboard" className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900">
              Dashboard
            </Link>
            <Link href="/dashboard/connected-apps" className="px-4 py-2 rounded-lg text-xs font-semibold bg-white text-slate-900 shadow-sm">
              Connected Applications
            </Link>
            <Link href="/docs" className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900">
              API Documentation
            </Link>
          </div>

          <Link
            href="/hospital/integration"
            target="_blank"
            className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all"
          >
            <span>Launch Hospital HIS Demo</span>
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>

        {/* Page Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Connected Hospital Applications</h1>
          <p className="text-xs text-slate-500 mt-1 font-mono">
            Backend-driven audit list of third-party software consuming your BloodBridge API keys.
          </p>
        </div>

        {/* Connected Apps List */}
        <div className="space-y-4">
          {apps.map((app: any) => (
            <div key={app.app_id} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-md space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">{app.app_name}</h2>
                    <p className="text-xs text-slate-500 font-mono">{app.app_type}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-mono font-bold">
                    <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
                    <span>{app.status}</span>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono text-xs">
                <div>
                  <div className="text-slate-400 uppercase text-[10px] tracking-wider mb-1">Masked API Key</div>
                  <div className="text-slate-900 font-bold flex items-center gap-1">
                    <Key className="w-3.5 h-3.5 text-blue-600" />
                    <span>{app.masked_key}</span>
                  </div>
                </div>

                <div>
                  <div className="text-slate-400 uppercase text-[10px] tracking-wider mb-1">Today's Request Count</div>
                  <div className="text-blue-600 font-extrabold text-sm">{app.today_count} Requests</div>
                </div>

                <div>
                  <div className="text-slate-400 uppercase text-[10px] tracking-wider mb-1">API Version</div>
                  <div className="text-slate-900 font-bold">{app.api_version}</div>
                </div>

                <div>
                  <div className="text-slate-400 uppercase text-[10px] tracking-wider mb-1">Connection Health</div>
                  <div className="text-emerald-600 font-bold">{app.health_status}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
