'use client';

import React, { useState, useEffect } from 'react';
import {
  Link2,
  Key,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Copy,
  ExternalLink,
  ShieldCheck,
  Building2,
  Cpu,
  Layers
} from 'lucide-react';
import { getHospitalConfig, saveHospitalConfig, verifyHospitalConnection } from '@/lib/hospital-store';
import { useOrg } from '@/components/org-context';

export default function IntegrationPage() {
  const { settings } = useOrg();
  const [apiKey, setApiKey] = useState('');
  const [status, setStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const config = getHospitalConfig();
    if (config.apiKey) {
      setApiKey(config.apiKey);
    }
  }, []);

  const handleTestConnection = async () => {
    if (!apiKey.trim()) {
      setStatus('error');
      setMessage('Please enter a valid BloodBridge API Key.');
      return;
    }

    setStatus('testing');
    setMessage('Testing REST API endpoint authentication...');

    try {
      const config = getHospitalConfig();
      const result = await verifyHospitalConnection(config.baseUrl || 'http://localhost:8000', apiKey);
      if (result.success) {
        saveHospitalConfig({ apiKey, isConnected: true, lastVerified: new Date().toLocaleTimeString() });
        setStatus('success');
        setMessage(result.message);
      } else {
        saveHospitalConfig({ apiKey, isConnected: false });
        setStatus('error');
        setMessage(result.message);
      }
    } catch (err) {
      setStatus('error');
      setMessage('Network failure attempting to reach BloodBridge AI backend server.');
    }
  };

  const handleCopyKey = () => {
    if (apiKey) {
      navigator.clipboard.writeText(apiKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-4 font-sans text-xs">
      {/* Header Banner */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center font-bold">
            <Link2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2 font-mono">
              <span className="font-bold text-slate-900 text-xs uppercase tracking-tight">BloodBridge AI Layer 2</span>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">
                HL7 FHIR & REST API Gateway
              </span>
            </div>
            <div className="text-[11px] text-slate-500 font-mono mt-0.5">
              Secure Production Credentials & Real-Time Operational Data Telemetry Integration
            </div>
          </div>
        </div>
      </div>

      {/* Main Connection Form Card */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4 font-mono">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 font-sans">
          <h2 className="font-bold text-slate-900 text-sm">{settings.org_name || 'APOLLO BLOOD CENTRE'} Integration Key Setup</h2>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold flex items-center gap-1 font-mono">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Active REST API Connection
          </span>
        </div>

        <div className="space-y-2">
          <label className="block text-slate-500 uppercase text-[10px] font-bold">BloodBridge Live API Bearer Token</label>
          <div className="flex items-center space-x-2">
            <div className="relative flex-1">
              <Key className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="bb_live_..."
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 text-xs"
              />
            </div>

            <button
              onClick={handleCopyKey}
              className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-sans text-xs font-semibold flex items-center space-x-1 transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>

            <button
              onClick={handleTestConnection}
              disabled={status === 'testing'}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-sans text-xs font-bold shadow-md transition-all flex items-center space-x-1.5 shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${status === 'testing' ? 'animate-spin' : ''}`} />
              <span>Test API Key Connection</span>
            </button>
          </div>
        </div>

        {message && (
          <div className={`p-3 rounded-xl border font-mono text-xs flex items-center space-x-2 ${
            status === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
            status === 'error' ? 'bg-red-50 text-red-700 border-red-200' :
            'bg-blue-50 text-blue-700 border-blue-200'
          }`}>
            {status === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-red-600" />}
            <span>{message}</span>
          </div>
        )}
      </div>
    </div>
  );
}
