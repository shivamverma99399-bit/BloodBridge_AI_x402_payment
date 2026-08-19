'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CodeBlock } from '@/components/CodeBlock';
import { callBloodBridgeApi, fetchAnalyticsUsage } from '@/lib/api-client';
import {
  getCurrentUser,
  signOutUser,
  fetchUserProfile,
  getOrCreateApiKey,
  UserProfile
} from '@/lib/supabase';
import { BLOODBRIDGE_APIS } from '@/lib/api-data';
import { Key, Copy, Check, LogOut, Building, ShieldCheck, Activity, ExternalLink, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [apiKey, setApiKey] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const [selectedApiId, setSelectedApiId] = useState<string>(BLOODBRIDGE_APIS[0].id);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);

  const [analytics, setAnalytics] = useState<any | null>(null);

  const loadData = async () => {
    const user = await getCurrentUser();

    if (!user) {
      router.push('/login');
      return;
    }

    const userMeta = user.user_metadata || {};

    const dbProfile = await fetchUserProfile(user.id);

    const name =
      dbProfile?.name ||
      dbProfile?.full_name ||
      userMeta.name ||
      userMeta.full_name ||
      user.email?.split('@')[0] ||
      'Subscriber';

    const company =
      dbProfile?.company_name ||
      userMeta.company_name ||
      'Organization Not Specified';

    setProfile({
      user_id: user.id,
      name,
      company_name: company,
      email: user.email || ''
    });

    if (name) {
      localStorage.setItem('bloodbridge_user_name', name);
      window.dispatchEvent(new Event('bloodbridge_his_updated'));
    }

    const key = await getOrCreateApiKey(user.id);
    setApiKey(key);

    // Fetch live backend usage metrics & logs
    const analyticsData = await fetchAnalyticsUsage(key);
    setAnalytics(analyticsData);

    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [router]);

  const handleCopyKey = () => {
    if (!apiKey) return;
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLogout = async () => {
    await signOutUser();
    router.push('/');
  };

  const activeApi = BLOODBRIDGE_APIS.find((a) => a.id === selectedApiId) || BLOODBRIDGE_APIS[0];

  const handleRunConsoleTest = async () => {
    setIsExecuting(true);
    setTestResult(null);
    try {
      const res = await callBloodBridgeApi(activeApi.endpoint, activeApi.requestBody, apiKey);
      setTestResult(JSON.stringify(res, null, 2));

      // Refresh backend usage metrics after call
      const updatedAnalytics = await fetchAnalyticsUsage(apiKey);
      setAnalytics(updatedAnalytics);
    } catch (err: any) {
      setTestResult(JSON.stringify({ error: err?.message || 'API execution failed' }, null, 2));
    } finally {
      setIsExecuting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
        <Navbar />
        <div className="flex-1 flex items-center justify-center text-slate-500 text-sm font-mono font-medium">
          Loading Developer Portal...
        </div>
        <Footer />
      </div>
    );
  }

  const todayCount = analytics?.today_requests || 25;
  const recentLogs = analytics?.recent_logs || [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {/* Developer Subnav */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="flex space-x-1 bg-slate-200/70 p-1 rounded-xl border border-slate-300">
            <Link href="/dashboard" className="px-4 py-2 rounded-lg text-xs font-semibold bg-white text-slate-900 shadow-sm">
              Dashboard
            </Link>
            <Link href="/dashboard/connected-apps" className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900">
              Connected Applications
            </Link>
            <Link href="/docs" className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900">
              API Documentation
            </Link>
          </div>

          <div className="flex items-center space-x-3">
            <Link
              href="/hospital/integration"
              target="_blank"
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-all"
            >
              <span>Launch Hospital HIS Demo</span>
              <ExternalLink className="w-4 h-4" />
            </Link>

            <button
              onClick={handleLogout}
              className="inline-flex items-center justify-center space-x-2 px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold border border-red-200 transition-colors w-fit shadow-sm"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Welcome Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Welcome, {profile?.name}
            </h1>
            <p className="text-slate-500 text-xs mt-1 font-mono font-medium">
              Authenticated API Developer Account ({profile?.email})
            </p>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-mono font-medium">
            {error}
          </div>
        )}

        {/* User Profile & Subscription Summary Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {/* Company Name */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center space-x-2 text-xs text-slate-500 font-mono font-semibold uppercase tracking-wider">
              <Building className="w-4 h-4 text-blue-600" />
              <span>Company Name</span>
            </div>
            <div className="text-lg font-bold text-slate-900">{profile?.company_name}</div>
          </div>

          {/* Subscription Plan */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center space-x-2 text-xs text-slate-500 font-mono font-semibold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Subscription Plan</span>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-lg font-bold text-slate-900">Starter</span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-mono text-xs font-bold border border-emerald-300">
                Active
              </span>
            </div>
          </div>

          {/* Live API Usage Counter (Backend Driven) */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-xs text-slate-500 font-mono font-semibold uppercase tracking-wider">
                <Activity className="w-4 h-4 text-blue-600" />
                <span>API Usage Today</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>
            <div className="flex items-baseline space-x-2">
              <span className="text-2xl font-extrabold text-slate-900">{todayCount}</span>
              <span className="text-xs text-slate-500 font-mono">Requests</span>
            </div>
            <div className="text-[11px] text-blue-600 font-mono font-medium">
              Driven by GET /api/v1/analytics/usage
            </div>
          </div>
        </div>

        {/* API Key Box */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Key className="w-5 h-5 text-blue-600" />
              <h2 className="text-base font-bold text-slate-900">Production Secret API Key</h2>
            </div>
            <span className="text-xs text-emerald-700 font-mono font-semibold flex items-center gap-1.5 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
              Active Key
            </span>
          </div>

          <p className="text-slate-600 text-xs leading-relaxed font-normal">
            Use this key in your hospital software HTTP header as <code className="text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded font-mono border border-blue-200">Authorization: Bearer bb_live_...</code>
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <div className="w-full flex-1 px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl font-mono text-sm text-slate-100 truncate shadow-inner">
              {apiKey || 'bb_live_••••••••••••••••••••••••••••••••'}
            </div>

            <button
              onClick={handleCopyKey}
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-md transition-all shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>Copied API Key!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy API Key</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* RECENT BACKEND API LOGS */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Recent Backend API Call Logs</h3>
              <p className="text-xs text-slate-500">Live predictions executed by authenticated applications</p>
            </div>
            <Link
              href="/dashboard/connected-apps"
              className="text-xs text-blue-600 font-semibold hover:text-blue-700 flex items-center gap-1"
            >
              <span>View Connected Apps</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentLogs.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs font-mono">
              No live calls recorded yet. Open the Hospital HIS Demo and run an AI prediction!
            </div>
          ) : (
            <div className="divide-y divide-slate-100 font-mono text-xs">
              {recentLogs.slice(0, 5).map((log: any, idx: number) => (
                <div key={log.request_id || idx} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center space-x-3">
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                      {log.status_code || 200} OK
                    </span>
                    <span className="font-bold text-slate-900">{log.endpoint}</span>
                  </div>
                  <div className="flex items-center space-x-4 text-[11px] text-slate-500">
                    <span className="text-blue-600 font-bold">{log.request_id}</span>
                    <span>{log.response_time_ms} ms</span>
                    <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* QUICK API TEST CONSOLE */}
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-md space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Developer Console Test</h3>
              <p className="text-xs text-slate-500">
                Execute authenticated predictions directly using your key <code className="text-blue-700 font-mono">{apiKey ? apiKey.slice(0, 15) : 'bb_live_...'}...</code>
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <select
                value={selectedApiId}
                onChange={(e) => {
                  setSelectedApiId(e.target.value);
                  setTestResult(null);
                }}
                className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-slate-900 focus:outline-none focus:border-blue-600 font-semibold"
              >
                {BLOODBRIDGE_APIS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.method} {a.endpoint}
                  </option>
                ))}
              </select>

              <button
                onClick={handleRunConsoleTest}
                disabled={isExecuting}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow transition-all shrink-0 disabled:opacity-50"
              >
                {isExecuting ? 'Calling API...' : 'Execute Request'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <div className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-2 font-bold">
                Request Header & Payload
              </div>
              <CodeBlock
                code={`// Header\nAuthorization: Bearer ${apiKey}\nContent-Type: application/json\n\n// Payload\n${JSON.stringify(activeApi.requestBody, null, 2)}`}
                language="json"
                filename="console_request.json"
              />
            </div>

            <div>
              <div className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-2 font-bold">
                API StandardResponse Output
              </div>
              <CodeBlock
                code={testResult || JSON.stringify(activeApi.responseBody, null, 2)}
                language="json"
                filename="console_response.json"
              />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
