'use client';

import React, { useState, useEffect } from 'react';
import {
  Settings,
  Building2,
  Cpu,
  Link2,
  Bell,
  Users,
  Save,
  CheckCircle2,
  Key,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import { useOrg } from '@/components/org-context';
import { updateHISSettings, HISOrgSettings } from '@/lib/his-api';

export default function HospitalSettingsPage() {
  const { settings, refreshSettings } = useOrg();
  const [activeTab, setActiveTab] = useState<'profile' | 'ai' | 'integration' | 'notifications' | 'users'>('profile');
  const [form, setForm] = useState<HISOrgSettings>(settings);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleChange = (field: keyof HISOrgSettings, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      const res = await updateHISSettings(form);
      if (res) {
        await refreshSettings();
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Failed to save settings:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 font-sans">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-mono font-semibold mb-2">
            <Settings className="w-3.5 h-3.5" />
            <span>Enterprise System Configuration</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">System & Organization Settings</h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage hospital profile branding, AI threshold parameters, HL7/FHIR integration, and user roles.
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-xs transition-all flex items-center justify-center space-x-2 shadow-sm disabled:opacity-50"
        >
          {isSaving ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : saveSuccess ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-300" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>{isSaving ? 'Saving...' : saveSuccess ? 'Saved Configuration!' : 'Save Configuration'}</span>
        </button>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center space-x-1 border-b border-slate-200 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all flex items-center space-x-2 border-b-2 shrink-0 ${
            activeTab === 'profile'
              ? 'border-blue-600 text-blue-600 bg-blue-50/50'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Hospital Profile</span>
        </button>

        <button
          onClick={() => setActiveTab('ai')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all flex items-center space-x-2 border-b-2 shrink-0 ${
            activeTab === 'ai'
              ? 'border-blue-600 text-blue-600 bg-blue-50/50'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Cpu className="w-4 h-4" />
          <span>AI Configuration</span>
        </button>

        <button
          onClick={() => setActiveTab('integration')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all flex items-center space-x-2 border-b-2 shrink-0 ${
            activeTab === 'integration'
              ? 'border-blue-600 text-blue-600 bg-blue-50/50'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Link2 className="w-4 h-4" />
          <span>Integration & API</span>
        </button>

        <button
          onClick={() => setActiveTab('notifications')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all flex items-center space-x-2 border-b-2 shrink-0 ${
            activeTab === 'notifications'
              ? 'border-blue-600 text-blue-600 bg-blue-50/50'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Bell className="w-4 h-4" />
          <span>Sync & Alerts</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2.5 text-xs font-semibold rounded-t-xl transition-all flex items-center space-x-2 border-b-2 shrink-0 ${
            activeTab === 'users'
              ? 'border-blue-600 text-blue-600 bg-blue-50/50'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User Management</span>
        </button>
      </div>

      {/* Tab Content Panes */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* TAB 1: HOSPITAL PROFILE */}
        {activeTab === 'profile' && (
          <div className="p-6 bg-white rounded-2xl border border-slate-200 space-y-5 shadow-sm">
            <div className="flex items-center space-x-3 border-b border-slate-200 pb-3">
              <Building2 className="w-5 h-5 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Organization Profile & Branding</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
              <div>
                <label className="block text-slate-600 uppercase tracking-wider mb-1 font-bold">Organization Name</label>
                <input
                  type="text"
                  value={form.org_name || ''}
                  onChange={(e) => handleChange('org_name', e.target.value)}
                  placeholder="e.g. Apollo Blood Centre"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-sans"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 uppercase tracking-wider mb-1 font-bold">Organization Type</label>
                <select
                  value={form.org_type || 'Hospital Blood Centre'}
                  onChange={(e) => handleChange('org_type', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-sans"
                >
                  <option value="Hospital Blood Centre">Hospital Blood Centre</option>
                  <option value="Regional Blood Bank">Regional Blood Bank</option>
                  <option value="Trauma Specialty Center">Trauma Specialty Center</option>
                  <option value="Government Blood Bank">Government Blood Bank</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 uppercase tracking-wider mb-1 font-bold">Facility Location</label>
                <input
                  type="text"
                  value={form.location || ''}
                  onChange={(e) => handleChange('location', e.target.value)}
                  placeholder="e.g. Metro Wing A, New Delhi"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-sans"
                />
              </div>

              <div>
                <label className="block text-slate-600 uppercase tracking-wider mb-1 font-bold">Emergency 24/7 Contact</label>
                <input
                  type="text"
                  value={form.emergency_contact || ''}
                  onChange={(e) => handleChange('emergency_contact', e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-sans"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: AI CONFIGURATION */}
        {activeTab === 'ai' && (
          <div className="p-6 bg-white rounded-2xl border border-slate-200 space-y-5 shadow-sm">
            <div className="flex items-center space-x-3 border-b border-slate-200 pb-3">
              <Cpu className="w-5 h-5 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">BloodBridge AI Decision Engine Thresholds</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
              <div>
                <label className="block text-slate-600 uppercase tracking-wider mb-1 font-bold">Minimum Safety Reserve (Units)</label>
                <input
                  type="number"
                  value={form.min_reserve_threshold || 10}
                  onChange={(e) => handleChange('min_reserve_threshold', parseInt(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-sans"
                />
              </div>

              <div>
                <label className="block text-slate-600 uppercase tracking-wider mb-1 font-bold">Critical Shortage Threshold (Units)</label>
                <input
                  type="number"
                  value={form.critical_threshold || 5}
                  onChange={(e) => handleChange('critical_threshold', parseInt(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-sans"
                />
              </div>

              <div>
                <label className="block text-slate-600 uppercase tracking-wider mb-1 font-bold">Forecast Horizon (Days)</label>
                <input
                  type="number"
                  value={form.forecast_horizon_days || 7}
                  onChange={(e) => handleChange('forecast_horizon_days', parseInt(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-sans"
                />
              </div>

              <div>
                <label className="block text-slate-600 uppercase tracking-wider mb-1 font-bold">Near Expiry Risk Warning (Days)</label>
                <input
                  type="number"
                  value={form.expiry_threshold_days || 5}
                  onChange={(e) => handleChange('expiry_threshold_days', parseInt(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-sans"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: INTEGRATION */}
        {activeTab === 'integration' && (
          <div className="p-6 bg-white rounded-2xl border border-slate-200 space-y-5 shadow-sm">
            <div className="flex items-center space-x-3 border-b border-slate-200 pb-3">
              <Link2 className="w-5 h-5 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">REST API & HL7 FHIR Interoperability</h2>
            </div>

            <div className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-slate-600 uppercase tracking-wider mb-1 font-bold">HIS REST Backend Endpoint</label>
                <input
                  type="text"
                  value={form.integration_endpoint || ''}
                  onChange={(e) => handleChange('integration_endpoint', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-sans"
                />
              </div>

              <div>
                <label className="block text-slate-600 uppercase tracking-wider mb-1 font-bold">BloodBridge Production API Key</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    readOnly
                    value={form.api_key || 'bb_live_9a8f2k4m1n'}
                    className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => handleChange('api_key', `bb_live_${Math.random().toString(36).substring(2, 10)}`)}
                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-all flex items-center space-x-1"
                  >
                    <Key className="w-3.5 h-3.5" />
                    <span>Rotate</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: NOTIFICATIONS */}
        {activeTab === 'notifications' && (
          <div className="p-6 bg-white rounded-2xl border border-slate-200 space-y-5 shadow-sm">
            <div className="flex items-center space-x-3 border-b border-slate-200 pb-3">
              <Bell className="w-5 h-5 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Automated Alerts & Webhooks</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
              <div>
                <label className="block text-slate-600 uppercase tracking-wider mb-1 font-bold">Emergency Alert Email</label>
                <input
                  type="email"
                  value={form.notification_email || ''}
                  onChange={(e) => handleChange('notification_email', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-sans"
                />
              </div>

              <div>
                <label className="block text-slate-600 uppercase tracking-wider mb-1 font-bold">Critical SMS Recipient</label>
                <input
                  type="text"
                  value={form.notification_sms || ''}
                  onChange={(e) => handleChange('notification_sms', e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-sans"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: USER MANAGEMENT */}
        {activeTab === 'users' && (
          <div className="p-6 bg-white rounded-2xl border border-slate-200 space-y-5 shadow-sm">
            <div className="flex items-center space-x-3 border-b border-slate-200 pb-3">
              <Users className="w-5 h-5 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Role-Based Access Control (RBAC)</h2>
            </div>

            <div className="space-y-3">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-900">Dr. S. Jenkins</p>
                  <p className="text-[10px] text-slate-500 font-mono">Chief Transfusion Officer • s.jenkins@apollo.org</p>
                </div>
                <span className="px-2.5 py-1 bg-blue-100 text-blue-800 rounded font-mono text-[10px] font-bold">ADMINISTRATOR</span>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-900">Tech S. Miller</p>
                  <p className="text-[10px] text-slate-500 font-mono">Senior Blood Bank Lab Lead • s.miller@apollo.org</p>
                </div>
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded font-mono text-[10px] font-bold">MANAGER</span>
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
