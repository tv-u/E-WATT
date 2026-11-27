export type VaultStoreName = 'bills' | 'meterReadings' | 'calculations' | 'complaints' | 'assets';

export interface VaultBillRecord {
  id: string;
  createdAt: string;
  discom: string;
  state: string;
  consumerNumber: string;
  billingPeriod: string;
  previousReading: number;
  currentReading: number;
  totalUnitsKwh: number;
  totalAmountInr: number;
  dueDate: string;
  verifiedByUser: boolean;
}

export interface VaultMeterReading {
  id: string;
  date: string;
  readingKwh: number;
  note: string;
}

export interface VaultCalculation {
  id: string;
  createdAt: string;
  calculatorSlug: string;
  title: string;
  summary: string;
  inputs: Record<string, string | number>;
  outputs: Record<string, string | number>;
}

export interface VaultComplaint {
  id: string;
  createdAt: string;
  type: string;
  state: string;
  discom: string;
  consumerNumber: string;
  status: 'Draft' | 'Submitted to DISCOM' | 'Escalated to CGRF' | 'Ombudsman' | 'Resolved';
  subject: string;
  bodyText: string;
}

export interface VaultAsset {
  id: string;
  createdAt: string;
  assetType: 'Solar' | 'Battery/Inverter' | 'EV';
  label: string;
  capacitySummary: string;
}

const DB_NAME = 'ewatt-vault-db';
const DB_VERSION = 1;
const STORES: VaultStoreName[] = ['bills', 'meterReadings', 'calculations', 'complaints', 'assets'];

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const store of STORES) {
        if (!db.objectStoreNames.contains(store)) {
          db.createObjectStore(store, { keyPath: 'id' });
        }
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB.'));
  });
}

export async function getAllRecords<T>(storeName: VaultStoreName): Promise<T[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const store = tx.objectStore(storeName);
    const req = store.getAll();
    req.onsuccess = () => resolve((req.result as T[]) || []);
    req.onerror = () => reject(req.error);
  });
}

export async function putRecord<T extends { id: string }>(storeName: VaultStoreName, record: T): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteRecord(storeName: VaultStoreName, id: string): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearAllVaultData(): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORES, 'readwrite');
    for (const store of STORES) {
      tx.objectStore(store).clear();
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function exportAllVaultJson(): Promise<string> {
  const payload: Record<string, unknown[]> = {};
  for (const store of STORES) {
    payload[store] = await getAllRecords(store);
  }
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      platform: 'E-WATT Personal Energy Vault',
      version: 1,
      data: payload,
    },
    null,
    2
  );
}

export async function importVaultJson(jsonStr: string): Promise<number> {
  const parsed = JSON.parse(jsonStr);
  const data = parsed?.data || parsed;
  let importedCount = 0;
  for (const store of STORES) {
    const items = data?.[store];
    if (Array.isArray(items)) {
      for (const item of items) {
        if (item && typeof item.id === 'string') {
          await putRecord(store, item);
          importedCount++;
        }
      }
    }
  }
  return importedCount;
}

export function downloadTextFile(filename: string, content: string, mime = 'application/json') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
