import React from 'react';
import Link from 'next/link';
import { Activity, ShieldCheck, Cpu, CheckCircle2 } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 text-sm border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand & Purpose */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center space-x-2">
              <div className="w-7 h-7 rounded bg-red-600 flex items-center justify-center">
                <Activity className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-white text-base">BloodBridge AI</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Enterprise AI Intelligence Layer integrating predictive algorithms directly into existing hospital inventory & clinical software.
            </p>
            <div className="flex items-center space-x-2 text-xs text-emerald-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>All API Nodes Operational (99.99% SLA)</span>
            </div>
          </div>

          {/* Company */}
          <div className="space-y-3">
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider font-mono">Company</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/#apis" className="hover:text-white transition-colors">About API Engine</Link></li>
              <li><Link href="/#pricing" className="hover:text-white transition-colors">Enterprise Pricing</Link></li>
              <li><a href="mailto:enterprise@bloodbridge.ai" className="hover:text-white transition-colors">Contact Engineering</a></li>
              <li><a href="mailto:security@bloodbridge.ai" className="hover:text-white transition-colors">Security Overview</a></li>
            </ul>
          </div>

          {/* Docs & Developer */}
          <div className="space-y-3">
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider font-mono">Developer Docs</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/docs" className="hover:text-white transition-colors">API Reference & OpenAPI Spec</Link></li>
              <li><Link href="/docs#shortage-prediction" className="hover:text-white transition-colors">Shortage Prediction API</Link></li>
              <li><Link href="/docs#crossmatch" className="hover:text-white transition-colors">AI Crossmatch API</Link></li>
              <li><Link href="/docs#waste" className="hover:text-white transition-colors">Waste Minimization API</Link></li>
            </ul>
          </div>

          {/* Compliance & Trust */}
          <div className="space-y-3">
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider font-mono">Compliance & Trust</h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-center space-x-2 text-slate-300">
                <ShieldCheck className="w-4 h-4 text-blue-400" />
                <span>HIPAA & HL7/FHIR Compliant</span>
              </div>
              <div className="flex items-center space-x-2 text-slate-300">
                <Cpu className="w-4 h-4 text-purple-400" />
                <span>Zero PHI Retention Layer</span>
              </div>
              <div className="flex items-center space-x-2 text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>SOC2 Type II Certified Pipeline</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} BloodBridge AI Technologies Inc. All rights reserved.</p>
          <div className="flex items-center space-x-6">
            <Link href="#" className="hover:text-slate-300">Privacy Policy</Link>
            <Link href="#" className="hover:text-slate-300">Terms of API Service</Link>
            <Link href="#" className="hover:text-slate-300">Security BAA</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
