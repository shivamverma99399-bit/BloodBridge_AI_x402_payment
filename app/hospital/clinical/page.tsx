'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  UserPlus,
  FileCheck,
  Package,
  RotateCcw,
  Trash2,
  Zap,
  Activity,
  AlertTriangle,
  Clock,
  Database,
  Layers,
  Search,
  Eye,
  Edit,
  Send,
  X,
  CheckCircle2,
  BarChart3,
  RefreshCw,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import {
  fetchHISInventory,
  fetchHISDonations,
  fetchHISRequests,
  fetchHISTransactions,
  registerHISDonation,
  createHISInventoryUnit,
  updateHISInventoryUnit,
  deleteHISInventoryUnit,
  createHISRequest,
  approveHISRequest,
  rejectHISRequest,
  issueHISRequest,
  HISInventoryUnit,
  HISPatientRequest,
  HISTransaction
} from '@/lib/his-api';
import { useOrg } from '@/components/org-context';
import { callBloodBridgeApi } from '@/lib/api-client';
import { getHospitalConfig, logHospitalApiCall } from '@/lib/hospital-store';

const UTILIZATION_CHART_DATA = [
  { day: 'Mon', issued: 18, received: 14 },
  { day: 'Tue', issued: 22, received: 16 },
  { day: 'Wed', issued: 25, received: 20 },
  { day: 'Thu', issued: 19, received: 12 },
  { day: 'Fri', issued: 30, received: 22 },
  { day: 'Sat', issued: 15, received: 10 },
  { day: 'Sun', issued: 12, received: 8 }
];

export default function ClinicalDashboardPage() {
  const router = useRouter();
  const { settings } = useOrg();

  // Live HIS / FastAPI State
  const [units, setUnits] = useState<HISInventoryUnit[]>([]);
  const [requests, setRequests] = useState<HISPatientRequest[]>([]);
  const [transactions, setTransactions] = useState<HISTransaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterType]);

  // Trigger states
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Modals state
  const [showRegisterDonationModal, setShowRegisterDonationModal] = useState(false);
  const [editingUnit, setEditingUnit] = useState<HISInventoryUnit | null>(null);
  const [viewingUnit, setViewingUnit] = useState<HISInventoryUnit | null>(null);

  // Form inputs
  const [donorId, setDonorId] = useState('DNR-90412');
  const [donorBloodType, setDonorBloodType] = useState('O-NEG');
  const [donorComponent, setDonorComponent] = useState('RBC');
  const [donorVolume, setDonorVolume] = useState('350 ml');
  const [donorLocation, setDonorLocation] = useState('Fridge A-01');
  const [donorStatus, setDonorStatus] = useState('AVAILABLE');

  const loadLiveData = async () => {
    setIsLoading(true);
    try {
      const [invData, reqData, txData] = await Promise.all([
        fetchHISInventory(),
        fetchHISRequests(),
        fetchHISTransactions()
      ]);
      setUnits(invData);
      setRequests(reqData);
      setTransactions(txData);
    } catch (err) {
      console.error('Error loading live HIS data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLiveData();

    const handleUpdate = () => {
      loadLiveData();
    };

    window.addEventListener('bloodbridge_his_updated', handleUpdate);
    return () => {
      window.removeEventListener('bloodbridge_his_updated', handleUpdate);
    };
  }, []);

  // Trigger AI Sync
  const handleAnalyzeWithAI = async () => {
    setIsAnalyzing(true);
    const cfg = getHospitalConfig();
    const start = Date.now();

    try {
      const res = await callBloodBridgeApi('/api/v1/shortage/predict', {
        facility_id: settings.org_name || "Apollo Blood Centre",
        horizon_days: 7,
        current_inventory: {},
        scheduled_surgeries_count: 84
      }, cfg.apiKey);

      const latency = Date.now() - start;

      logHospitalApiCall({
        endpoint: '/api/v1/shortage/predict',
        method: 'POST',
        statusCode: 200,
        latencyMs: latency,
        timestamp: new Date().toLocaleTimeString(),
        requestId: res.request_id,
        model: res.model || 'BloodBridge AI Engine'
      });

      router.push('/hospital/predictions');
    } catch (err) {
      console.error(err);
      router.push('/hospital/predictions');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Operational Actions via FastAPI CRUD
  const handleRegisterDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    const barcode = `BAR-${Math.floor(100000 + Math.random() * 900000)}`;
    const today = new Date().toISOString().split('T')[0];
    const expDate = new Date(Date.now() + 35 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    await registerHISDonation({
      donor_id: donorId,
      blood_type: donorBloodType,
      component: donorComponent,
      volume: donorVolume,
      collection_date: today,
      expiry_date: expDate,
      location: donorLocation,
      barcode,
      status: donorStatus as any,
      remarks: `Voluntary donor ${donorId}`
    });

    setShowRegisterDonationModal(false);
    loadLiveData();
  };

  const handleSaveEdit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!editingUnit) return;
    await updateHISInventoryUnit(editingUnit.id, {
      blood_type: editingUnit.blood_type,
      component: editingUnit.component,
      volume: editingUnit.volume,
      location: editingUnit.location,
      status: editingUnit.status
    });
    setEditingUnit(null);
    loadLiveData();
  };

  const handleIssueUnit = async (unit: HISInventoryUnit) => {
    await updateHISInventoryUnit(unit.id, { status: 'ISSUED' });
    loadLiveData();
  };

  const handleDeleteUnit = async (unit: HISInventoryUnit) => {
    await deleteHISInventoryUnit(unit.id);
    loadLiveData();
  };

  const handleApproveRequest = async (id: string) => {
    await approveHISRequest(id);
    loadLiveData();
  };

  const handleRejectRequest = async (id: string) => {
    await rejectHISRequest(id);
    loadLiveData();
  };

  const handleIssueRequest = async (r: HISPatientRequest) => {
    await issueHISRequest(r.id);
    loadLiveData();
  };

  const filteredUnits = units.filter(u => {
    const matchesSearch = u.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          u.barcode.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          u.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'ALL' || u.blood_type === filterType;
    return matchesSearch && matchesType;
  });

  const totalPages = Math.ceil(filteredUnits.length / rowsPerPage) || 1;
  const paginatedUnits = filteredUnits.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  const availableCount = units.filter(u => u.status === 'AVAILABLE').length;
  const nearExpiryCount = units.filter(u => u.status === 'NEAR EXPIRY' || u.status === 'CRITICAL EXPIRY').length;
  const pendingRequestsCount = requests.filter(r => r.status === 'PENDING').length;
  const emergencyRequestsCount = requests.filter(r => r.priority === 'EMERGENCY' && r.status === 'PENDING').length;

  return (
    <div className="space-y-4 font-sans text-xs">
      {/* ENTERPRISE INTEGRATION STATUS BANNER - Pure Light Theme */}
      <div className="p-3.5 rounded-xl bg-white border border-blue-200 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center font-bold">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2 font-mono">
              <span className="font-bold text-slate-900 text-xs uppercase tracking-tight">{settings.org_name || 'APOLLO BLOOD CENTRE'} HIS</span>
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                Live Enterprise HIS Backend
              </span>
            </div>
            <div className="text-[11px] text-slate-500 font-mono mt-0.5 flex flex-wrap items-center gap-3">
              <span>Sync: <strong className="text-emerald-600">HIS REST Live API</strong></span>
              <span>•</span>
              <span>Units in DB: <strong className="text-slate-800">{units.length}</strong></span>
              <span>•</span>
              <span>AI Engine: <strong className="text-blue-600">Active</strong></span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={loadLiveData}
            className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold transition-all"
            title="Refresh Live DB"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={handleAnalyzeWithAI}
            disabled={isAnalyzing}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center space-x-2 shrink-0 disabled:opacity-50"
          >
            <Zap className={`w-4 h-4 text-amber-300 ${isAnalyzing ? 'animate-spin' : ''}`} />
            <span>{isAnalyzing ? 'Analyzing live DB...' : 'Analyze with BloodBridge AI'}</span>
          </button>
        </div>
      </div>

      {/* OPERATIONAL KPIS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Total Stock Units</div>
          <div className="text-lg font-bold text-slate-900">{units.length} Units</div>
          <div className="text-[9px] text-emerald-600 font-mono font-semibold">Stored in HIS Register</div>
        </div>

        <div className="p-3 rounded-xl bg-white border border-slate-200 shadow-sm space-y-1">
          <div className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Available Units</div>
          <div className="text-lg font-bold text-emerald-600">{availableCount} Units</div>
          <div className="text-[9px] text-emerald-700 font-mono font-semibold">Ready for Transfusion</div>
        </div>

        <div className="p-3 rounded-xl bg-white border border-amber-200 shadow-sm space-y-1">
          <div className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Pending Requests</div>
          <div className="text-lg font-bold text-amber-600">{pendingRequestsCount} Pending</div>
          <div className="text-[9px] text-amber-700 font-mono font-semibold">Awaiting Approval</div>
        </div>

        <div className="p-3 rounded-xl bg-white border border-amber-200 shadow-sm space-y-1">
          <div className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Near Expiry Units</div>
          <div className="text-lg font-bold text-amber-600">{nearExpiryCount} Units</div>
          <div className="text-[9px] text-amber-700 font-mono font-semibold">≤ 7 Days Shelf-Life</div>
        </div>

        <div className="p-3 rounded-xl bg-white border border-red-200 shadow-sm space-y-1">
          <div className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Emergency Requests</div>
          <div className="text-lg font-bold text-red-600">{emergencyRequestsCount} Emergency</div>
          <div className="text-[9px] text-red-600 font-mono font-semibold">Trauma ICU</div>
        </div>

        <div className="p-3 rounded-xl bg-white border border-blue-200 shadow-sm space-y-1">
          <div className="text-[10px] font-mono text-slate-500 uppercase font-semibold">Total Logged TXs</div>
          <div className="text-lg font-bold text-blue-600">{transactions.length} Logs</div>
          <div className="text-[9px] text-blue-700 font-mono font-semibold">Audit History</div>
        </div>
      </div>

      {/* QUICK ACTIONS BAR */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-sm space-y-3">
        <div className="text-xs font-bold text-slate-900 uppercase tracking-tight flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-blue-600" />
            <span>Operational Quick Actions Workspace</span>
          </div>
          <span className="text-[10px] font-mono text-slate-500 font-normal">Executes live database transactions</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <button
            onClick={() => setShowRegisterDonationModal(true)}
            className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 flex flex-col items-center justify-center space-y-1 text-center group transition-all"
          >
            <UserPlus className="w-4.5 h-4.5 text-emerald-600 group-hover:scale-110 transition-transform" />
            <span className="font-bold text-[11px]">Register Donation</span>
          </button>

          <button
            onClick={() => {
              if (units.length > 0) handleIssueUnit(units[0]);
            }}
            className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 flex flex-col items-center justify-center space-y-1 text-center group transition-all"
          >
            <FileCheck className="w-4.5 h-4.5 text-blue-600 group-hover:scale-110 transition-transform" />
            <span className="font-bold text-[11px]">Issue Blood Unit</span>
          </button>

          <button
            onClick={() => setShowRegisterDonationModal(true)}
            className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 flex flex-col items-center justify-center space-y-1 text-center group transition-all"
          >
            <Package className="w-4.5 h-4.5 text-purple-600 group-hover:scale-110 transition-transform" />
            <span className="font-bold text-[11px]">Receive Shipment</span>
          </button>

          <button
            onClick={loadLiveData}
            className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 flex flex-col items-center justify-center space-y-1 text-center group transition-all"
          >
            <RotateCcw className="w-4.5 h-4.5 text-amber-600 group-hover:scale-110 transition-transform" />
            <span className="font-bold text-[11px]">Refresh State</span>
          </button>

          <button
            onClick={() => {
              const exp = units.find(u => u.status === 'NEAR EXPIRY' || u.status === 'CRITICAL EXPIRY');
              if (exp) handleDeleteUnit(exp);
            }}
            className="p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 flex flex-col items-center justify-center space-y-1 text-center group transition-all"
          >
            <Trash2 className="w-4.5 h-4.5 text-red-600 group-hover:scale-110 transition-transform" />
            <span className="font-bold text-[11px]">Discard Expired</span>
          </button>

          <button
            onClick={handleAnalyzeWithAI}
            className="p-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex flex-col items-center justify-center space-y-1 text-center group shadow-md transition-all font-bold"
          >
            <Zap className="w-4.5 h-4.5 text-amber-300 group-hover:scale-110 transition-transform" />
            <span className="text-[11px]">Analyze with AI</span>
          </button>
        </div>
      </div>

      {/* BLOOD INVENTORY MASTER REGISTER TABLE */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2 font-bold text-slate-900 text-sm">
            <Database className="w-4 h-4 text-blue-600" />
            <span>Blood Inventory Master Register ({filteredUnits.length} Units)</span>
          </div>

          <div className="flex items-center space-x-2 font-mono">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search Barcode, ID, Location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 text-[11px] focus:outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 text-[11px]"
            >
              <option value="ALL">All Types</option>
              <option value="O-NEG">O-NEG</option>
              <option value="O-POS">O-POS</option>
              <option value="A-NEG">A-NEG</option>
              <option value="A-POS">A-POS</option>
              <option value="B-NEG">B-NEG</option>
              <option value="B-POS">B-POS</option>
            </select>
          </div>
        </div>

        <div className="max-h-[460px] overflow-y-auto overflow-x-auto relative rounded-lg border border-slate-200 shadow-inner">
          <table className="w-full text-left font-mono text-[11px]">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase text-[9px] font-bold sticky top-0 z-10 shadow-sm backdrop-blur-md">
              <tr>
                <th className="py-2.5 px-3">Barcode</th>
                <th className="py-2.5 px-3">ABO / Rh</th>
                <th className="py-2.5 px-3">Component</th>
                <th className="py-2.5 px-3">Volume</th>
                <th className="py-2.5 px-3">Collection</th>
                <th className="py-2.5 px-3">Expiry</th>
                <th className="py-2.5 px-3">Days Left</th>
                <th className="py-2.5 px-3">Location</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right font-sans">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {paginatedUnits.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-400 font-sans">
                    No matching blood inventory units found.
                  </td>
                </tr>
              ) : (
                paginatedUnits.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 px-3 font-bold text-blue-600">{u.barcode}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{u.blood_type}</td>
                    <td className="py-2.5 px-3 text-slate-700">{u.component}</td>
                    <td className="py-2.5 px-3 text-slate-500">{u.volume}</td>
                    <td className="py-2.5 px-3 text-slate-500">{u.collection_date}</td>
                    <td className="py-2.5 px-3 text-slate-500">{u.expiry_date}</td>
                    <td className="py-2.5 px-3 font-bold text-amber-600">{u.days_left} Days</td>
                    <td className="py-2.5 px-3 text-slate-700">{u.location}</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                        u.status === 'CRITICAL EXPIRY' ? 'bg-red-50 text-red-700 border border-red-200' :
                        u.status === 'NEAR EXPIRY' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                        u.status === 'FROZEN' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                        'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right space-x-1 font-sans">
                      <button
                        onClick={() => setViewingUnit(u)}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => setEditingUnit({ ...u })}
                        className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors"
                        title="Edit Details"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleIssueUnit(u)}
                        className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition-colors"
                        title="Issue Blood"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDeleteUnit(u)}
                        className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 transition-colors"
                        title="Discard Unit"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION BAR */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-100 text-slate-600 font-mono text-[11px]">
          <div>
            Showing <strong className="text-slate-900">{filteredUnits.length === 0 ? 0 : (currentPage - 1) * rowsPerPage + 1}</strong> to <strong className="text-slate-900">{Math.min(currentPage * rowsPerPage, filteredUnits.length)}</strong> of <strong className="text-slate-900">{filteredUnits.length}</strong> registered units (10 rows per page)
          </div>

          <div className="flex items-center space-x-1.5 self-end sm:self-auto">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 text-[11px] font-semibold transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Prev</span>
            </button>

            <div className="flex items-center space-x-1 px-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-7 h-7 rounded-lg text-[11px] font-bold transition-all ${
                    currentPage === page
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'border border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 text-[11px] font-semibold transition-colors"
            >
              <span>Next</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* PENDING BLOOD REQUESTS QUEUE & TRANSACTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-4 space-y-3 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 font-bold text-slate-900 text-sm">
            <div className="flex items-center space-x-2">
              <FileCheck className="w-4 h-4 text-blue-600" />
              <span>Pending Patient Blood Requests ({requests.filter(r => r.status === 'PENDING').length})</span>
            </div>
          </div>

          <div className="divide-y divide-slate-100 font-mono">
            {requests.map((r) => (
              <div key={r.id} className="py-2.5 flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-900">{r.patient_name}</span>
                    <span className="text-[10px] text-slate-500">({r.patient_id})</span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                      r.priority === 'EMERGENCY' ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-blue-50 text-blue-700'
                    }`}>
                      {r.priority}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Dept: {r.department} • Needed: <strong className="text-slate-800">{r.units_requested} Units ({r.blood_type})</strong>
                  </div>
                </div>

                <div className="flex items-center space-x-1.5 font-sans">
                  {r.status === 'PENDING' && (
                    <>
                      <button
                        onClick={() => handleApproveRequest(r.id)}
                        className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold shadow-sm"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleRejectRequest(r.id)}
                        className="px-3 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[10px] font-bold"
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {r.status === 'APPROVED' && (
                    <button
                      onClick={() => handleIssueRequest(r)}
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold flex items-center gap-1 shadow-sm"
                    >
                      <Send className="w-3 h-3" />
                      <span>Issue Blood</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 space-y-3 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 font-bold text-slate-900 text-sm">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-emerald-600" />
              <span>Recent Transactions (HIS Audit Log)</span>
            </div>
          </div>

          <div className="divide-y divide-slate-100 font-mono text-[11px]">
            {transactions.slice(0, 5).map((t) => (
              <div key={t.id} className="py-2.5 space-y-0.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">{t.type.replace('_', ' ')}</span>
                  <span className="text-[10px] text-slate-400">{t.timestamp}</span>
                </div>
                <div className="text-[10px] text-slate-500">
                  Unit <span className="text-blue-600 font-bold">{t.unit_id}</span> ({t.blood_type}) • Operator: {t.operator}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* REGISTER DONATION MODAL */}
      {showRegisterDonationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 text-left font-sans">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 font-mono">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 font-sans">
              <h3 className="text-base font-bold text-slate-900">Register Blood Donation Intake</h3>
              <button onClick={() => setShowRegisterDonationModal(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRegisterDonation} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">Donor ID</label>
                  <input
                    type="text"
                    required
                    value={donorId}
                    onChange={(e) => setDonorId(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">Blood Group</label>
                  <select
                    value={donorBloodType}
                    onChange={(e) => setDonorBloodType(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                  >
                    <option value="O-NEG">O-NEG</option>
                    <option value="O-POS">O-POS</option>
                    <option value="A-NEG">A-NEG</option>
                    <option value="A-POS">A-POS</option>
                    <option value="B-NEG">B-NEG</option>
                    <option value="B-POS">B-POS</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">Component</label>
                  <select
                    value={donorComponent}
                    onChange={(e) => setDonorComponent(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                  >
                    <option value="RBC">Red Blood Cells (RBC)</option>
                    <option value="PLATELETS">Platelets</option>
                    <option value="PLASMA">Fresh Frozen Plasma</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">Storage Refrigerator</label>
                  <input
                    type="text"
                    required
                    value={donorLocation}
                    onChange={(e) => setDonorLocation(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">Initial Unit Status</label>
                <select
                  value={donorStatus}
                  onChange={(e) => setDonorStatus(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold"
                >
                  <option value="AVAILABLE">AVAILABLE (Ready for Transfusion)</option>
                  <option value="RESERVED">RESERVED (Surgical Hold)</option>
                  <option value="FROZEN">FROZEN (Deep Storage)</option>
                  <option value="QUARANTINE">QUARANTINE (Lab Testing)</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2 font-sans">
                <button
                  type="button"
                  onClick={() => setShowRegisterDonationModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md"
                >
                  Save & Log Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW UNIT DETAILS MODAL */}
      {viewingUnit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 text-left font-sans">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 font-mono">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 font-sans">
              <div className="flex items-center space-x-2">
                <Database className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">Unit Passport: {viewingUnit.barcode}</h3>
              </div>
              <button onClick={() => setViewingUnit(null)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Unit ID:</span>
                <strong className="text-blue-600">{viewingUnit.id}</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">ABO / Rh Type:</span>
                <strong className="text-slate-900">{viewingUnit.blood_type}</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Component:</span>
                <strong className="text-slate-800">{viewingUnit.component}</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Volume:</span>
                <strong className="text-slate-800">{viewingUnit.volume}</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Collection Date:</span>
                <strong className="text-slate-800">{viewingUnit.collection_date}</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Expiration Date:</span>
                <strong className="text-amber-600">{viewingUnit.expiry_date} ({viewingUnit.days_left} Days Left)</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Storage Location:</span>
                <strong className="text-slate-800">{viewingUnit.location}</strong>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Unit Status:</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
                  {viewingUnit.status}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end font-sans">
              <button
                onClick={() => setViewingUnit(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
              >
                Close Passport
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT UNIT MODAL */}
      {editingUnit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 text-left font-sans">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 font-mono">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 font-sans">
              <div className="flex items-center space-x-2">
                <Edit className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">Edit Inventory Unit ({editingUnit.barcode})</h3>
              </div>
              <button onClick={() => setEditingUnit(null)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">Blood Group</label>
                  <select
                    value={editingUnit.blood_type}
                    onChange={(e) => setEditingUnit({ ...editingUnit, blood_type: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold"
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
                  <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">Component</label>
                  <select
                    value={editingUnit.component}
                    onChange={(e) => setEditingUnit({ ...editingUnit, component: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold"
                  >
                    <option value="RBC">Red Blood Cells (RBC)</option>
                    <option value="PLATELETS">Platelets</option>
                    <option value="PLASMA">Fresh Frozen Plasma</option>
                    <option value="CRYO">Cryoprecipitate</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">Storage Refrigerator / Location</label>
                  <input
                    type="text"
                    required
                    value={editingUnit.location}
                    onChange={(e) => setEditingUnit({ ...editingUnit, location: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 uppercase text-[10px] mb-1 font-bold">Unit Status</label>
                  <select
                    value={editingUnit.status}
                    onChange={(e) => setEditingUnit({ ...editingUnit, status: e.target.value as any })}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold"
                  >
                    <option value="AVAILABLE">AVAILABLE</option>
                    <option value="RESERVED">RESERVED</option>
                    <option value="FROZEN">FROZEN</option>
                    <option value="QUARANTINE">QUARANTINE</option>
                    <option value="NEAR EXPIRY">NEAR EXPIRY</option>
                    <option value="CRITICAL EXPIRY">CRITICAL EXPIRY</option>
                    <option value="ISSUED">ISSUED</option>
                    <option value="DISCARDED">DISCARDED</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2 font-sans">
                <button
                  type="button"
                  onClick={() => setEditingUnit(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
