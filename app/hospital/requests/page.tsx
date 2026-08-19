'use client';

import React, { useState, useEffect } from 'react';
import { FileCheck, CheckCircle2, XCircle, Send, Plus, Search } from 'lucide-react';
import { fetchHISRequests, createHISRequest, approveHISRequest, rejectHISRequest, issueHISRequest, HISPatientRequest } from '@/lib/his-api';

export default function PatientRequestsPage() {
  const [requests, setRequests] = useState<HISPatientRequest[]>([]);
  const [newPatientName, setNewPatientName] = useState('');
  const [newPatientId, setNewPatientId] = useState('');
  const [newBloodType, setNewBloodType] = useState('O-NEG');
  const [newUnits, setNewUnits] = useState(2);
  const [newDept, setNewDept] = useState('ICU Bay 1');
  const [newPriority, setNewPriority] = useState<'EMERGENCY' | 'HIGH' | 'ROUTINE'>('HIGH');
  const [showAddModal, setShowAddModal] = useState(false);

  const loadRequests = async () => {
    const data = await fetchHISRequests();
    setRequests(data);
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleApprove = async (id: string) => {
    await approveHISRequest(id);
    loadRequests();
  };

  const handleReject = async (id: string) => {
    await rejectHISRequest(id);
    loadRequests();
  };

  const handleIssue = async (r: HISPatientRequest) => {
    await issueHISRequest(r.id);
    loadRequests();
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    await createHISRequest({
      patient_id: newPatientId || `PAT-${Math.floor(1000 + Math.random() * 9000)}`,
      patient_name: newPatientName,
      blood_type: newBloodType,
      units_requested: newUnits,
      department: newDept,
      priority: newPriority,
      status: 'PENDING'
    });
    setShowAddModal(false);
    setNewPatientName('');
    loadRequests();
  };

  return (
    <div className="space-y-4 font-sans text-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white border border-slate-200 p-4 rounded-2xl shadow-sm">
        <div className="flex items-center space-x-2">
          <FileCheck className="w-5 h-5 text-blue-600" />
          <h1 className="font-bold text-sm text-slate-900 uppercase">Layer 1: Patient Transfusion Requests</h1>
          <span className="text-slate-300 font-mono">|</span>
          <span className="text-slate-500 font-mono text-[11px]">{requests.length} Clinical Requests</span>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center space-x-1 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>New Transfusion Request</span>
        </button>
      </div>

      {/* Requests Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden font-mono text-[11px] shadow-sm">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[9px] font-bold">
            <tr>
              <th className="py-2.5 px-4">Request ID</th>
              <th className="py-2.5 px-4">Patient Name</th>
              <th className="py-2.5 px-4">Patient ID</th>
              <th className="py-2.5 px-4">Blood Type</th>
              <th className="py-2.5 px-4">Units Needed</th>
              <th className="py-2.5 px-4">Department</th>
              <th className="py-2.5 px-4">Priority</th>
              <th className="py-2.5 px-4">Status</th>
              <th className="py-2.5 px-4 text-right font-sans">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {requests.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                <td className="py-3 px-4 font-bold text-blue-600">{r.id}</td>
                <td className="py-3 px-4 font-bold text-slate-900">{r.patient_name}</td>
                <td className="py-3 px-4 text-slate-500">{r.patient_id}</td>
                <td className="py-3 px-4 font-bold text-slate-900">{r.blood_type}</td>
                <td className="py-3 px-4 font-bold text-slate-800">{r.units_requested} Units</td>
                <td className="py-3 px-4 text-slate-700">{r.department}</td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                    r.priority === 'EMERGENCY' ? 'bg-red-50 text-red-700 border border-red-200' :
                    r.priority === 'HIGH' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {r.priority}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                    r.status === 'ISSUED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                    r.status === 'APPROVED' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                    r.status === 'REJECTED' ? 'bg-red-50 text-red-700 border border-red-200' :
                    'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}>
                    {r.status}
                  </span>
                </td>
                <td className="py-3 px-4 text-right space-x-1 font-sans">
                  {r.status === 'PENDING' && (
                    <>
                      <button
                        onClick={() => handleApprove(r.id)}
                        className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(r.id)}
                        className="px-3 py-1 rounded-lg bg-red-50 border border-red-200 hover:bg-red-100 text-red-700 text-[10px] font-bold"
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {r.status === 'APPROVED' && (
                    <button
                      onClick={() => handleIssue(r)}
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold flex items-center gap-1 ml-auto"
                    >
                      <Send className="w-3 h-3" />
                      <span>Issue Blood</span>
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* NEW REQUEST MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 text-left font-sans">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2">New Transfusion Request Form</h3>

            <form onSubmit={handleCreateRequest} className="space-y-3 text-xs font-mono">
              <div>
                <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">Patient Name</label>
                <input
                  type="text"
                  required
                  value={newPatientName}
                  onChange={(e) => setNewPatientName(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-sans"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">Blood Type</label>
                  <select
                    value={newBloodType}
                    onChange={(e) => setNewBloodType(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  >
                    <option value="O-NEG">O-NEG</option>
                    <option value="O-POS">O-POS</option>
                    <option value="A-NEG">A-NEG</option>
                    <option value="A-POS">A-POS</option>
                    <option value="B-NEG">B-NEG</option>
                    <option value="B-POS">B-POS</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">Units Needed</label>
                  <input
                    type="number"
                    value={newUnits}
                    onChange={(e) => setNewUnits(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">Department</label>
                  <input
                    type="text"
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900"
                  >
                    <option value="EMERGENCY">EMERGENCY</option>
                    <option value="HIGH">HIGH</option>
                    <option value="ROUTINE">ROUTINE</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2 font-sans">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm"
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
