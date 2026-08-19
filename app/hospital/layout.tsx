'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  TrendingDown,
  ShieldAlert,
  Truck,
  Link2,
  Settings,
  Building2,
  CheckCircle2,
  Layers,
  Cpu
} from 'lucide-react';

import { useOrg } from '@/components/org-context';

const NAV_LAYER_1 = [
  { label: 'Clinical Dashboard', href: '/hospital/clinical', icon: LayoutDashboard }
];

const NAV_LAYER_2 = [
  { label: 'AI Command Center', href: '/hospital', icon: Cpu },
  { label: 'Shortage & Demand', href: '/hospital/predictions', icon: TrendingDown },
  { label: 'Near Expiry Risk', href: '/hospital/expiry', icon: ShieldAlert },
  { label: 'Emergency Dispatch', href: '/hospital/emergency', icon: Truck },
  { label: 'Smart Redistribution', href: '/hospital/redistribution', icon: Truck },
  { label: 'BloodBridge API Setup', href: '/hospital/integration', icon: Link2 },
  { label: 'System Settings', href: '/hospital/settings', icon: Settings }
];

export default function HospitalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { settings, userName } = useOrg();

  return (
    <div className="min-h-screen flex flex-col font-sans bg-slate-100 text-slate-900 selection:bg-blue-600 selection:text-white">
      {/* Enterprise Header - Pure Light Styling */}
      <header className="h-12 px-4 border-b border-slate-200 bg-white text-slate-900 shadow-sm flex items-center justify-between shrink-0 select-none">
        <div className="flex items-center space-x-3">
          <div className="w-7 h-7 rounded bg-blue-600 flex items-center justify-center text-white font-black text-xs shadow-sm">
            <Building2 className="w-4 h-4" />
          </div>
          <div className="flex items-center space-x-2">
            <span className="font-bold text-xs tracking-tight uppercase">{settings.org_name || 'APOLLO BLOOD CENTRE'}</span>
          </div>
        </div>

        {/* Right Header Status Bar & User Profile */}
        <div className="flex items-center space-x-3 text-xs font-mono">
          <div className="flex items-center space-x-2 px-2.5 py-1 rounded border border-slate-200 bg-slate-50 text-slate-800 text-[11px] font-sans font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="hidden sm:inline">{userName}</span>
          </div>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <div className="flex-1 flex overflow-hidden">
        {/* Enterprise Sidebar Navigation */}
        <aside className="w-56 border-r border-slate-200 bg-white flex flex-col justify-between shrink-0 hidden md:flex shadow-sm">
          <div className="py-2 px-2 space-y-3 overflow-y-auto max-h-[calc(100vh-6rem)]">
            {/* LAYER 1 SECTION */}
            <div className="space-y-0.5">
              <div className="px-2 py-1 text-[9px] font-mono uppercase tracking-wider font-bold text-slate-500 flex items-center gap-1.5">
                <Layers className="w-3 h-3" />
                <span>Layer 1: Transactional HIS</span>
              </div>
              {NAV_LAYER_1.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center space-x-2 px-2.5 py-1.5 rounded text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-blue-600 text-white font-semibold shadow-sm'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* LAYER 2 SECTION */}
            <div className="space-y-0.5 pt-2 border-t border-slate-200">
              <div className="px-2 py-1 text-[9px] font-mono uppercase tracking-wider font-bold text-blue-600 flex items-center gap-1.5">
                <Cpu className="w-3 h-3 text-blue-600" />
                <span>Layer 2: BloodBridge AI</span>
              </div>
              {NAV_LAYER_2.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center space-x-2 px-2.5 py-1.5 rounded text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-blue-600 text-white font-semibold shadow-sm'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="p-2.5 border-t border-slate-200 bg-slate-50 text-slate-600 text-[10px] font-mono shrink-0">
            <div className="flex items-center justify-between font-bold text-slate-700">
              <span>HIS REST API Sync</span>
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            </div>
            <div className="text-[9px] text-slate-500 mt-0.5">HL7 FHIR v4.0.1 Protocol</div>
          </div>
        </aside>

        {/* Dynamic Workspace Container */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-5 bg-slate-100 text-slate-900">
          {children}
        </main>
      </div>
    </div>
  );
}
