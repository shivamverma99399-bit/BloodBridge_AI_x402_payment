export const getBackendBaseUrl = (): string => {
  if (process.env.NEXT_PUBLIC_BACKEND_URL) {
    return process.env.NEXT_PUBLIC_BACKEND_URL.replace(/\/$/, '');
  }
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, '');
  }
  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    return 'https://bloodbridge-ai-1.onrender.com';
  }
  return 'http://localhost:8000';
};

// Evaluate BACKEND_BASE_URL dynamically on access
export const getBaseUrl = getBackendBaseUrl;

export interface HISInventoryUnit {
  id: string;
  barcode: string;
  blood_type: string;
  component: string;
  volume: string;
  collection_date: string;
  expiry_date: string;
  days_left: number;
  status: 'AVAILABLE' | 'NEAR EXPIRY' | 'CRITICAL EXPIRY' | 'FROZEN' | 'ISSUED' | 'DISCARDED';
  location: string;
  notes?: string;
}

export interface HISDonation {
  id: string;
  donor_id: string;
  blood_type: string;
  component: string;
  volume: string;
  collection_date: string;
  expiry_date: string;
  location: string;
  barcode: string;
  status?: string;
  remarks?: string;
}

export interface HISPatientRequest {
  id: string;
  patient_id: string;
  patient_name: string;
  blood_type: string;
  units_requested: number;
  department: string;
  priority: 'EMERGENCY' | 'HIGH' | 'ROUTINE';
  status: 'PENDING' | 'APPROVED' | 'ISSUED' | 'REJECTED';
  requested_at: string;
}

export interface HISTransaction {
  id: string;
  type: 'DONATION_RECEIVED' | 'BLOOD_ISSUED' | 'BLOOD_RETURNED' | 'UNIT_TRANSFERRED' | 'UNIT_DISCARDED';
  unit_id: string;
  blood_type: string;
  operator: string;
  timestamp: string;
  remarks?: string;
}

export interface HISExchangeNode {
  id: string;
  organization_name: string;
  blood_group: string;
  available_units: number;
  location: string;
  distance_km: number;
  cold_chain_status: string;
  is_available: boolean;
}

export interface HISOrgSettings {
  id?: string;
  org_name: string;
  org_type: string;
  location: string;
  emergency_contact: string;
  min_reserve_threshold: number;
  critical_threshold: number;
  forecast_horizon_days: number;
  expiry_threshold_days: number;
  api_key: string;
  integration_endpoint: string;
  notification_email: string;
  notification_sms: string;
}

// Helper to notify all listening components to refresh state
export function notifyHisDataChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('bloodbridge_his_updated'));
  }
}

// ================= INVENTORY API =================
export async function fetchHISInventory(): Promise<HISInventoryUnit[]> {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/v1/his/inventory`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Inventory fetch failed');
    const data = await res.json();
    return data.inventory || [];
  } catch (err) {
    console.error('fetchHISInventory error:', err);
    return [];
  }
}

export async function createHISInventoryUnit(unit: Partial<HISInventoryUnit>): Promise<HISInventoryUnit | null> {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/v1/his/inventory`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(unit)
    });
    if (!res.ok) throw new Error('Create unit failed');
    const data = await res.json();
    notifyHisDataChanged();
    return data.unit;
  } catch (err) {
    console.error('createHISInventoryUnit error:', err);
    return null;
  }
}

export async function updateHISInventoryUnit(unitId: string, updates: Partial<HISInventoryUnit>): Promise<boolean> {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/v1/his/inventory/${unitId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    if (!res.ok) throw new Error('Update unit failed');
    notifyHisDataChanged();
    return true;
  } catch (err) {
    console.error('updateHISInventoryUnit error:', err);
    return false;
  }
}

export async function deleteHISInventoryUnit(unitId: string): Promise<boolean> {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/v1/his/inventory/${unitId}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Delete unit failed');
    notifyHisDataChanged();
    return true;
  } catch (err) {
    console.error('deleteHISInventoryUnit error:', err);
    return false;
  }
}

// ================= DONATIONS API =================
export async function fetchHISDonations(): Promise<HISDonation[]> {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/v1/his/donations`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Donations fetch failed');
    const data = await res.json();
    return data.donations || [];
  } catch (err) {
    console.error('fetchHISDonations error:', err);
    return [];
  }
}

export async function registerHISDonation(donation: Partial<HISDonation>): Promise<HISDonation | null> {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/v1/his/donations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(donation)
    });
    if (!res.ok) throw new Error('Register donation failed');
    const data = await res.json();
    notifyHisDataChanged();
    return data.donation;
  } catch (err) {
    console.error('registerHISDonation error:', err);
    return null;
  }
}

// ================= BLOOD REQUESTS API =================
export async function fetchHISRequests(): Promise<HISPatientRequest[]> {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/v1/his/requests`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Requests fetch failed');
    const data = await res.json();
    return data.requests || [];
  } catch (err) {
    console.error('fetchHISRequests error:', err);
    return [];
  }
}

export async function createHISRequest(req: Partial<HISPatientRequest>): Promise<HISPatientRequest | null> {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/v1/his/requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req)
    });
    if (!res.ok) throw new Error('Create request failed');
    const data = await res.json();
    notifyHisDataChanged();
    return data.request;
  } catch (err) {
    console.error('createHISRequest error:', err);
    return null;
  }
}

export async function approveHISRequest(requestId: string): Promise<boolean> {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/v1/his/requests/${requestId}/approve`, { method: 'POST' });
    if (!res.ok) throw new Error('Approve request failed');
    notifyHisDataChanged();
    return true;
  } catch (err) {
    console.error('approveHISRequest error:', err);
    return false;
  }
}

export async function rejectHISRequest(requestId: string): Promise<boolean> {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/v1/his/requests/${requestId}/reject`, { method: 'POST' });
    if (!res.ok) throw new Error('Reject request failed');
    notifyHisDataChanged();
    return true;
  } catch (err) {
    console.error('rejectHISRequest error:', err);
    return false;
  }
}

export async function issueHISRequest(requestId: string): Promise<boolean> {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/v1/his/requests/${requestId}/issue`, { method: 'POST' });
    if (!res.ok) throw new Error('Issue request failed');
    notifyHisDataChanged();
    return true;
  } catch (err) {
    console.error('issueHISRequest error:', err);
    return false;
  }
}

// ================= TRANSACTIONS API =================
export async function fetchHISTransactions(): Promise<HISTransaction[]> {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/v1/his/transactions`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Transactions fetch failed');
    const data = await res.json();
    return data.transactions || [];
  } catch (err) {
    console.error('fetchHISTransactions error:', err);
    return [];
  }
}

// ================= EXCHANGE NETWORK API =================
export async function fetchHISExchangeNetwork(): Promise<HISExchangeNode[]> {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/v1/his/exchange-network`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Exchange network fetch failed');
    const data = await res.json();
    return data.exchange_network || [];
  } catch (err) {
    console.error('fetchHISExchangeNetwork error:', err);
    return [];
  }
}

// ================= SETTINGS API =================
export async function fetchHISSettings(): Promise<HISOrgSettings> {
  const defaultSettings: HISOrgSettings = {
    org_name: 'Apollo Blood Centre',
    org_type: 'Hospital Blood Centre',
    location: 'Metro Wing A, New Delhi',
    emergency_contact: '+91 98765 43210',
    min_reserve_threshold: 10,
    critical_threshold: 5,
    forecast_horizon_days: 7,
    expiry_threshold_days: 5,
    api_key: 'bb_live_9a8f2k4m1n',
    integration_endpoint: 'https://api.bloodbridge.ai/v1',
    notification_email: 'alerts@apolloblood.org',
    notification_sms: '+91 98765 43210'
  };

  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/v1/his/settings`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Settings fetch failed');
    const data = await res.json();
    return data.settings || defaultSettings;
  } catch (err) {
    console.error('fetchHISSettings error:', err);
    return defaultSettings;
  }
}

export async function updateHISSettings(settings: Partial<HISOrgSettings>): Promise<HISOrgSettings | null> {
  try {
    const res = await fetch(`${getBackendBaseUrl()}/api/v1/his/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    });
    if (!res.ok) throw new Error('Update settings failed');
    const data = await res.json();
    notifyHisDataChanged();
    return data.settings;
  } catch (err) {
    console.error('updateHISSettings error:', err);
    return null;
  }
}
