'use client';

import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { InteractivePlayground } from '@/components/InteractivePlayground';
import { BLOODBRIDGE_APIS } from '@/lib/api-data';
import {
  TrendingDown,
  GitFork,
  ShieldAlert,
  Truck,
  Clock,
  Zap,
  ArrowRight,
  CheckCircle2,
  Lock,
  Cpu,
  Server,
  Key,
  Database
} from 'lucide-react';

const ICON_MAP: Record<string, React.ReactNode> = {
  TrendingDown: <TrendingDown className="w-5 h-5 text-blue-600" />,
  GitFork: <GitFork className="w-5 h-5 text-indigo-600" />,
  ShieldAlert: <ShieldAlert className="w-5 h-5 text-red-600" />,
  Truck: <Truck className="w-5 h-5 text-amber-600" />,
  Clock: <Clock className="w-5 h-5 text-emerald-600" />,
  Zap: <Zap className="w-5 h-5 text-yellow-600" />
};

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      <Navbar />

      <main className="flex-1">
        {/* ================= HERO SECTION ================= */}
        <section className="relative pt-20 pb-16 overflow-hidden bg-white border-b border-slate-200">
          {/* Executive Backdrop Pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f080_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f080_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="max-w-4xl mx-auto text-center space-y-6">
              {/* Minimal Hero Tagline - ONE SENTENCE */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                The AI Intelligence Layer for Hospital Blood Systems.
              </h1>

              {/* One short subtext paragraph */}
              <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto font-normal leading-relaxed">
                Connect real-time shortage predictions, automated crossmatching, and waste minimization directly into your existing hospital ERP via simple REST APIs.
              </p>

              {/* Primary CTA */}
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/signup"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2 group"
                >
                  <Key className="w-4 h-4" />
                  Get API Key
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/docs"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  <span>Explore Documentation</span>
                </Link>
              </div>

              {/* Realistic Hero Dashboard Preview Card */}
              <div className="pt-10 max-w-4xl mx-auto">
                <div className="rounded-2xl bg-[#0F172A] border border-slate-800 p-4 sm:p-6 shadow-xl text-left font-mono">
                  <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800 text-xs text-slate-400">
                    <div className="flex items-center space-x-2">
                      <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
                      <span className="text-white font-semibold">POST /v1/predictions/shortage</span>
                    </div>
                    <span className="text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded border border-emerald-500/30">200 OK • 32ms</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4 text-xs font-sans">
                    <div className="p-3 rounded-lg bg-slate-800/60 border border-slate-700">
                      <div className="text-slate-400 text-[11px]">Facility ID</div>
                      <div className="text-white font-mono font-semibold">HOSP-NYC-402</div>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-800/60 border border-slate-700">
                      <div className="text-slate-400 text-[11px]">Depletion Risk</div>
                      <div className="text-red-400 font-mono font-semibold">CRITICAL (O_NEG)</div>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-800/60 border border-slate-700">
                      <div className="text-slate-400 text-[11px]">AI Confidence</div>
                      <div className="text-emerald-400 font-mono font-semibold">96.2%</div>
                    </div>
                  </div>

                  <div className="bg-[#090D16] p-4 rounded-xl border border-slate-800 text-[11px] text-slate-300 overflow-x-auto leading-relaxed">
                    <pre>
{`{
  "status": "success",
  "facility_id": "HOSP-NYC-402",
  "forecast_horizon": "14 days",
  "risk_level": "HIGH",
  "shortage_predictions": [
    { "blood_type": "O_NEG", "projected_demand": 34, "current_stock": 12, "deficit": -22, "risk_score": 0.94 }
  ]
}`}
                    </pre>
                  </div>
                </div>
              </div>

              {/* Trust Badges Bar */}
              <div className="pt-8 grid grid-cols-2 md:grid-cols-4 gap-4 text-slate-600 text-xs font-semibold">
                <div className="flex items-center justify-center space-x-2">
                  <Lock className="w-4 h-4 text-blue-600" />
                  <span>HIPAA & HL7 Compliant</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <Cpu className="w-4 h-4 text-purple-600" />
                  <span>Sub-50ms Latency SLA</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <Server className="w-4 h-4 text-emerald-600" />
                  <span>REST & GraphQL Ready</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <Database className="w-4 h-4 text-amber-600" />
                  <span>Zero PHI Retention</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= FEATURES SECTION (6 AI APIs ONLY) ================= */}
        <section id="apis" className="py-20 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs font-mono text-blue-700 uppercase tracking-widest font-bold">
                APIs & Capabilities
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-2">
                Six Specialized Intelligence APIs
              </h2>
              <p className="text-slate-600 text-sm mt-2 font-normal">
                Modular APIs designed to plug into existing inventory and transfusion workflows.
              </p>
            </div>

            {/* Grid of 6 APIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {BLOODBRIDGE_APIS.map((api) => (
                <div
                  key={api.id}
                  className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between group"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center">
                        {ICON_MAP[api.iconName]}
                      </div>
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                        {api.method} {api.endpoint}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {api.name}
                      </h3>
                      <p className="text-slate-600 text-xs mt-2 leading-relaxed">
                        {api.shortDescription}
                      </p>
                    </div>
                  </div>

                  <div className="pt-6 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                    <Link
                      href={`/docs#${api.id}`}
                      className="text-blue-600 hover:text-blue-700 font-semibold inline-flex items-center gap-1"
                    >
                      <span>View API Spec</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= INTERACTIVE API PREVIEW ================= */}
        <InteractivePlayground />

        {/* ================= PRICING SECTION ================= */}
        <section id="pricing" className="py-20 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs font-mono text-blue-700 uppercase tracking-widest font-bold">
                Transparent Enterprise Pricing
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight mt-2">
                Simple, Predictable API Pricing
              </h2>
              <p className="text-slate-600 text-sm mt-2">
                Subscribe for production API keys with dedicated SLAs and volume discounts.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Starter Tier */}
              <div className="p-8 rounded-2xl bg-white border border-slate-200 flex flex-col justify-between space-y-6 shadow-sm">
                <div>
                  <div className="text-xs font-mono text-slate-500 uppercase tracking-wider font-bold">
                    Starter
                  </div>
                  <div className="mt-2 flex items-baseline">
                    <span className="text-4xl font-extrabold text-slate-900">$499</span>
                    <span className="text-slate-500 text-xs ml-2 font-medium">/ month</span>
                  </div>
                  <p className="text-slate-600 text-xs mt-3">
                    Ideal for single blood banks or community hospital facilities.
                  </p>

                  <ul className="mt-6 space-y-3 text-xs text-slate-700 font-medium">
                    <li className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Up to 100,000 API calls / mo</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>All 6 AI Intelligence APIs</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>99.9% Uptime SLA</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Email Support</span>
                    </li>
                  </ul>
                </div>

                <Link
                  href="/signup?plan=Starter"
                  className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold text-xs text-center transition-colors block border border-slate-200"
                >
                  Subscribe to Starter
                </Link>
              </div>

              {/* Professional Tier (Featured) */}
              <div className="p-8 rounded-2xl bg-white border-2 border-blue-600 flex flex-col justify-between space-y-6 relative shadow-lg">
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[10px] font-mono font-bold uppercase tracking-widest px-3 py-1 rounded-full">
                  Most Popular
                </div>

                <div>
                  <div className="text-xs font-mono text-blue-700 uppercase tracking-wider font-bold">
                    Professional
                  </div>
                  <div className="mt-2 flex items-baseline">
                    <span className="text-4xl font-extrabold text-slate-900">$1,999</span>
                    <span className="text-slate-500 text-xs ml-2 font-medium">/ month</span>
                  </div>
                  <p className="text-slate-600 text-xs mt-3">
                    For multi-location hospital networks and regional blood authorities.
                  </p>

                  <ul className="mt-6 space-y-3 text-xs text-slate-700 font-medium">
                    <li className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Up to 1,000,000 API calls / mo</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Sub-35ms Latency SLA</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Dedicated Technical Account Manager</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>24/7 Phone & Slack Support</span>
                    </li>
                  </ul>
                </div>

                <Link
                  href="/signup?plan=Professional"
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs text-center transition-colors shadow-sm block"
                >
                  Subscribe to Professional
                </Link>
              </div>

              {/* Enterprise Tier */}
              <div className="p-8 rounded-2xl bg-white border border-slate-200 flex flex-col justify-between space-y-6 shadow-sm">
                <div>
                  <div className="text-xs font-mono text-slate-500 uppercase tracking-wider font-bold">
                    Enterprise
                  </div>
                  <div className="mt-2 flex items-baseline">
                    <span className="text-4xl font-extrabold text-slate-900">Custom</span>
                  </div>
                  <p className="text-slate-600 text-xs mt-3">
                    For state healthcare systems and national blood logistics providers.
                  </p>

                  <ul className="mt-6 space-y-3 text-xs text-slate-700 font-medium">
                    <li className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Unlimited API throughput</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>On-premises deployment optional</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Custom ML model fine-tuning</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Custom BAA & HIPAA Contracts</span>
                    </li>
                  </ul>
                </div>

                <a
                  href="mailto:enterprise@bloodbridge.ai"
                  className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold text-xs text-center transition-colors block border border-slate-200"
                >
                  Contact Enterprise Sales
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
