'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserPlus, Barcode, CheckCircle2 } from 'lucide-react';
import { registerHISDonation } from '@/lib/his-api';

export default function DonationsPage() {
  const router = useRouter();

  const [donorId, setDonorId] = useState('DNR-90412');
  const [bloodType, setBloodType] = useState('O-NEG');
  const [component, setComponent] = useState('RBC');
  const [volume, setVolume] = useState('350 ml');
  const [location, setLocation] = useState('Fridge A-01');
  const [remarks, setRemarks] = useState('Voluntary Donor Drive');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleRegisterDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    const barcode = `BAR-${Math.floor(100000 + Math.random() * 900000)}`;
    const today = new Date().toISOString().split('T')[0];
    const expDate = new Date(Date.now() + 35 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const res = await registerHISDonation({
      donor_id: donorId,
      blood_type: bloodType,
      component,
      volume,
      collection_date: today,
      expiry_date: expDate,
      location,
      barcode,
      remarks
    });

    if (res) {
      setSuccessMessage(`Donation registered! Barcode: ${barcode}`);
      setTimeout(() => setSuccessMessage(null), 5000);
    }
  };

  return (
    <div className="space-y-4 font-sans text-xs">
      <div className="flex items-center justify-between bg-white border border-slate-200 p-4 rounded-2xl shadow-sm">
        <div className="flex items-center space-x-2">
          <UserPlus className="w-5 h-5 text-emerald-600" />
          <h1 className="font-bold text-sm text-slate-900 uppercase">Layer 1: Blood Donation Registration</h1>
          <span className="text-slate-300 font-mono">|</span>
          <span className="text-slate-500 font-mono text-[11px]">Register Donor Intake & Log Transaction</span>
        </div>
      </div>

      {successMessage && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-mono flex items-center justify-between shadow-sm">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{successMessage}</span>
          </div>
          <button onClick={() => router.push('/hospital/clinical')} className="text-xs font-bold underline">
            View in Clinical Workspace →
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Registration Form */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-2 uppercase tracking-wider">
            Donor & Component Intake Form
          </div>

          <form onSubmit={handleRegisterDonation} className="space-y-4 font-mono">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-600 uppercase text-[10px] mb-1 font-bold">Donor ID Reference</label>
                <input
                  type="text"
                  required
                  value={donorId}
                  onChange={(e) => setDonorId(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                />
              </div>

              <div>
                <label className="block text-slate-600 uppercase text-[10px] mb-1 font-bold">Blood Group (ABO/Rh)</label>
                <select
                  value={bloodType}
                  onChange={(e) => setBloodType(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                >
                  <option value="O-NEG">O-NEG</option>
                  <option value="O-POS">O-POS</option>
                  <option value="A-NEG">A-NEG</option>
                  <option value="A-POS">A-POS</option>
                  <option value="B-NEG">B-NEG</option>
                  <option value="B-POS">B-POS</option>
                  <option value="AB-NEG">AB-NEG</option>
                  <option value="AB-POS">AB-POS</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 uppercase text-[10px] mb-1 font-bold">Blood Component</label>
                <select
                  value={component}
                  onChange={(e) => setComponent(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                >
                  <option value="RBC">Red Blood Cells (RBC)</option>
                  <option value="PLATELETS">Platelets</option>
                  <option value="PLASMA">Fresh Frozen Plasma (FFP)</option>
                  <option value="CRYO">Cryoprecipitate</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 uppercase text-[10px] mb-1 font-bold">Collected Volume</label>
                <input
                  type="text"
                  required
                  value={volume}
                  onChange={(e) => setVolume(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                />
              </div>

              <div>
                <label className="block text-slate-600 uppercase text-[10px] mb-1 font-bold">Storage Refrigerator</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                />
              </div>

              <div>
                <label className="block text-slate-600 uppercase text-[10px] mb-1 font-bold">Intake Remarks</label>
                <input
                  type="text"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end font-sans">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm flex items-center space-x-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>Save & Log Transaction</span>
              </button>
            </div>
          </form>
        </div>

        {/* Auto Barcode Preview Card */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-3 font-mono shadow-sm">
          <div className="text-xs font-bold text-slate-900 border-b border-slate-100 pb-2 uppercase tracking-wider">
            Barcode Scanner Integration
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-2">
            <Barcode className="w-16 h-16 mx-auto text-blue-600" />
            <div className="text-slate-900 font-bold">AUTO-GENERATED BARCODE</div>
            <div className="text-[10px] text-slate-500">Barcode printer linked to HL7 FHIR Scanner</div>
          </div>
        </div>
      </div>
    </div>
  );
}
