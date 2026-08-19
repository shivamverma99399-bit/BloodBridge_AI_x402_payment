export interface HospitalApiLog {
  id: string;
  endpoint: string;
  method: string;
  statusCode: number;
  latencyMs: number;
  timestamp: string;
  requestId: string;
  model: string;
}

export interface HospitalConfig {
  apiKey: string;
  baseUrl: string;
  isConnected: boolean;
  lastVerified: string | null;
  latencyMs: number;
  apiVersion: string;
}

const STORAGE_KEY_CONFIG = 'bloodbridge_hospital_config';
const STORAGE_KEY_LOGS = 'bloodbridge_hospital_logs';

export function getHospitalConfig(): HospitalConfig {
  if (typeof window === 'undefined') {
    return {
      apiKey: '',
      baseUrl: 'http://localhost:8000',
      isConnected: false,
      lastVerified: null,
      latencyMs: 32,
      apiVersion: 'v1.0.0'
    };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY_CONFIG);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error reading hospital config', e);
  }

  return {
    apiKey: '',
    baseUrl: 'http://localhost:8000',
    isConnected: false,
    lastVerified: null,
    latencyMs: 32,
    apiVersion: 'v1.0.0'
  };
}

export function saveHospitalConfig(config: Partial<HospitalConfig>): HospitalConfig {
  const current = getHospitalConfig();
  const updated = { ...current, ...config };
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(updated));
  }
  return updated;
}

export function getHospitalApiLogs(): HospitalApiLog[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LOGS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading hospital logs', e);
  }
  return [];
}

export function logHospitalApiCall(log: Omit<HospitalApiLog, 'id'>): HospitalApiLog {
  const newLog: HospitalApiLog = {
    ...log,
    id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`
  };

  const logs = getHospitalApiLogs();
  const updatedLogs = [newLog, ...logs].slice(0, 50);

  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(updatedLogs));
    
    // Dispatch custom event so Developer Portal / Dashboard can sync immediately
    window.dispatchEvent(new Event('bloodbridge_api_called'));
  }

  return newLog;
}

export function verifyHospitalConnection(baseUrl: string, apiKey: string): Promise<{ success: boolean; latencyMs: number; version: string; message: string }> {
  const start = Date.now();
  const url = `${baseUrl.replace(/\/$/, '')}/health`;

  return fetch(url)
    .then((res) => {
      const elapsed = Date.now() - start;
      if (!res.ok) {
        throw new Error(`Health check returned status ${res.status}`);
      }
      return res.json().then((data) => ({
        success: true,
        latencyMs: elapsed,
        version: data.version || 'v1.0.0',
        message: 'Connected to BloodBridge AI Backend Engine.'
      }));
    })
    .catch((err) => {
      const elapsed = Date.now() - start;
      return {
        success: false,
        latencyMs: elapsed,
        version: 'v1.0.0',
        message: err?.message || 'Failed to reach BloodBridge AI backend.'
      };
    });
}
