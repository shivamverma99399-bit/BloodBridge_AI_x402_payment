export interface InventoryUnit {
  id: string;
  barcode: string;
  bloodType: string;
  component: string;
  volume: string;
  collectionDate: string;
  expiryDate: string;
  daysLeft: number;
  status: 'AVAILABLE' | 'NEAR EXPIRY' | 'CRITICAL EXPIRY' | 'FROZEN' | 'ISSUED' | 'DISCARDED';
  location: string;
  notes?: string;
}

export interface DonationRecord {
  id: string;
  donorId: string;
  bloodType: string;
  component: string;
  volume: string;
  collectionDate: string;
  expiryDate: string;
  location: string;
  barcode: string;
  remarks: string;
}

export interface PatientRequest {
  id: string;
  patientId: string;
  patientName: string;
  bloodType: string;
  unitsRequested: number;
  department: string;
  priority: 'EMERGENCY' | 'HIGH' | 'ROUTINE';
  status: 'PENDING' | 'APPROVED' | 'ISSUED' | 'REJECTED';
  requestedAt: string;
}

export interface InventoryTransaction {
  id: string;
  type: 'DONATION_RECEIVED' | 'BLOOD_ISSUED' | 'BLOOD_RETURNED' | 'UNIT_TRANSFERRED' | 'UNIT_DISCARDED';
  unitId: string;
  bloodType: string;
  operator: string;
  timestamp: string;
  remarks: string;
}

const bloodTypes = ['O-NEG', 'O-POS', 'A-NEG', 'A-POS', 'B-NEG', 'B-POS', 'AB-NEG', 'AB-POS'];
const components = ['RBC', 'PLATELETS', 'PLASMA', 'CRYO'];
const locations = ['Fridge A-01', 'Fridge A-02', 'Fridge B-01', 'Fridge B-02', 'Fridge B-03', 'Agitator C-01', 'Freezer D-01', 'Freezer D-02'];

export const GENERATED_UNITS: InventoryUnit[] = Array.from({ length: 50 }, (_, idx) => {
  const i = idx + 1;
  const unitId = `UNIT-${900 + i}`;
  const barcode = `BAR-90${((800 + i * 17) % 1000).toString().padStart(3, '0')}`;
  const bloodType = bloodTypes[i % bloodTypes.length];
  const comp = components[i % components.length];

  let daysLeft = 15;
  let status: InventoryUnit['status'] = 'AVAILABLE';

  if (comp === 'PLASMA' || comp === 'CRYO') {
    daysLeft = 300 + ((i * 7) % 60);
    status = 'FROZEN';
  } else if (i % 7 === 0) {
    daysLeft = 3;
    status = 'CRITICAL EXPIRY';
  } else if (i % 5 === 0) {
    daysLeft = 5;
    status = 'NEAR EXPIRY';
  } else if (i % 11 === 0) {
    daysLeft = 0;
    status = 'ISSUED';
  } else {
    daysLeft = 12 + ((i * 3) % 25);
    status = 'AVAILABLE';
  }

  const volume = comp === 'RBC' ? '450 ml' : comp === 'PLATELETS' ? '250 ml' : '200 ml';

  return {
    id: unitId,
    barcode,
    bloodType,
    component: comp,
    volume,
    collectionDate: `2026-07-${(1 + (i % 25)).toString().padStart(2, '0')}`,
    expiryDate: `2026-08-${(1 + ((i + 5) % 28)).toString().padStart(2, '0')}`,
    daysLeft,
    status,
    location: locations[i % locations.length],
    notes: `Batch ${100 + (i % 5)} Operational Stock`
  };
});

const patientNames = [
  "Robert Garcia", "Elena Rostova", "Sophia Martinez", "Arjun Patel", 
  "Vikram Mehta", "Clara Chen", "David Miller", "Aisha Khan",
  "Michael Chang", "Sarah Jenkins", "Devansh Sharma", "Maria Santos",
  "James Wilson", "Ananya Rao"
];

const departments = [
  "Trauma ICU Bay 2", "Surgical OR-4", "Maternity Delivery Room 2",
  "Hematology ICU Bay 4", "Oncology Ward 3", "Cardiothoracic OR-2",
  "Cardiology OR-1", "Emergency Trauma Bay 1", "Pediatric ICU Bay 3",
  "Neurosurgery OR-3", "Emergency Room 4", "General Surgery OR-1",
  "Transplant Unit 2", "Burn Unit ICU"
];

const priorities: ('EMERGENCY' | 'HIGH' | 'ROUTINE')[] = ['EMERGENCY', 'HIGH', 'EMERGENCY', 'HIGH', 'ROUTINE', 'EMERGENCY', 'HIGH'];

export const GENERATED_REQUESTS: PatientRequest[] = patientNames.map((name, i) => ({
  id: `REQ-${401 + i}`,
  patientId: `PAT-${((8800 + i * 13) % 1000).toString().padStart(3, '0')}`,
  patientName: name,
  bloodType: bloodTypes[i % bloodTypes.length],
  unitsRequested: 1 + (i % 3),
  department: departments[i % departments.length],
  priority: priorities[i % priorities.length],
  status: i % 4 === 0 ? 'APPROVED' : 'PENDING',
  requestedAt: `${(9 + (i % 4)).toString().padStart(2, '0')}:${((10 + i * 7) % 50).toString().padStart(2, '0')} AM`
}));

const txTypes: InventoryTransaction['type'][] = ['DONATION_RECEIVED', 'BLOOD_ISSUED', 'UNIT_TRANSFERRED', 'DONATION_RECEIVED', 'BLOOD_ISSUED'];

export const GENERATED_TRANSACTIONS: InventoryTransaction[] = Array.from({ length: 12 }, (_, idx) => {
  const i = idx + 1;
  return {
    id: `TX-${100 + i}`,
    type: txTypes[i % txTypes.length],
    unitId: `UNIT-${900 + i}`,
    bloodType: bloodTypes[i % bloodTypes.length],
    operator: i % 2 === 0 ? 'Tech S. Miller' : 'Nurse J. Vance',
    timestamp: `Today ${(8 + (i % 5)).toString().padStart(2, '0')}:${((15 + i * 4) % 45).toString().padStart(2, '0')} AM`,
    remarks: i % 2 === 0 ? 'Batch Processing Log' : 'Operational Audit Log'
  };
});

// Helper functions for managing transactional state in local storage / memory
export function getInventoryUnits(): InventoryUnit[] {
  if (typeof window === 'undefined') return GENERATED_UNITS;
  const stored = localStorage.getItem('his_inventory_units');
  if (!stored) {
    localStorage.setItem('his_inventory_units', JSON.stringify(GENERATED_UNITS));
    return GENERATED_UNITS;
  }
  try {
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed) || parsed.length < 20) {
      localStorage.setItem('his_inventory_units', JSON.stringify(GENERATED_UNITS));
      return GENERATED_UNITS;
    }
    return parsed;
  } catch {
    return GENERATED_UNITS;
  }
}

export function saveInventoryUnits(units: InventoryUnit[]) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('his_inventory_units', JSON.stringify(units));
  }
}

export function getPatientRequests(): PatientRequest[] {
  if (typeof window === 'undefined') return GENERATED_REQUESTS;
  const stored = localStorage.getItem('his_patient_requests');
  if (!stored) {
    localStorage.setItem('his_patient_requests', JSON.stringify(GENERATED_REQUESTS));
    return GENERATED_REQUESTS;
  }
  try {
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed) || parsed.length < 10) {
      localStorage.setItem('his_patient_requests', JSON.stringify(GENERATED_REQUESTS));
      return GENERATED_REQUESTS;
    }
    return parsed;
  } catch {
    return GENERATED_REQUESTS;
  }
}

export function savePatientRequests(requests: PatientRequest[]) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('his_patient_requests', JSON.stringify(requests));
  }
}

export function getInventoryTransactions(): InventoryTransaction[] {
  if (typeof window === 'undefined') return GENERATED_TRANSACTIONS;
  const stored = localStorage.getItem('his_transactions_log');
  if (!stored) {
    localStorage.setItem('his_transactions_log', JSON.stringify(GENERATED_TRANSACTIONS));
    return GENERATED_TRANSACTIONS;
  }
  try {
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed) || parsed.length < 8) {
      localStorage.setItem('his_transactions_log', JSON.stringify(GENERATED_TRANSACTIONS));
      return GENERATED_TRANSACTIONS;
    }
    return parsed;
  } catch {
    return GENERATED_TRANSACTIONS;
  }
}

export function addInventoryTransaction(tx: Omit<InventoryTransaction, 'id' | 'timestamp'>) {
  const current = getInventoryTransactions();
  const newTx: InventoryTransaction = {
    ...tx,
    id: `TX-${100 + current.length + 1}`,
    timestamp: 'Just now'
  };
  const updated = [newTx, ...current];
  if (typeof window !== 'undefined') {
    localStorage.setItem('his_transactions_log', JSON.stringify(updated));
  }
  return updated;
}
