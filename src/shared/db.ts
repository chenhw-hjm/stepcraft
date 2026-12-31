import {
  AIConfig,
  AppSettings,
  DEFAULT_AI_CONFIG,
  DEFAULT_APP_SETTINGS,
  DEFAULT_RECORDING_SESSION,
  Guide,
  LicenseState,
  RecordingSession,
} from './types';

const DB_NAME = 'stepcraft-db';
const DB_VERSION = 1;
const STORE_GUIDES = 'guides';

const KEYS = {
  settings: 'stepcraft_settings',
  ai: 'stepcraft_ai_config',
  license: 'stepcraft_license',
  session: 'stepcraft_recording_session',
  guidesFallback: 'stepcraft_guides_fallback',
};

function hasChromeStorage(): boolean {
  return typeof chrome !== 'undefined' && Boolean(chrome.storage?.local);
}

async function kvGet<T>(key: string, fallback: T): Promise<T> {
  if (hasChromeStorage()) {
    return new Promise((resolve) => {
      chrome.storage.local.get([key], (result) => {
        if (chrome.runtime?.lastError) {
          resolve(fallback);
          return;
        }
        resolve((result?.[key] as T | undefined) ?? fallback);
      });
    });
  }
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function kvSet<T>(key: string, value: T): Promise<void> {
  if (hasChromeStorage()) {
    return new Promise((resolve, reject) => {
      chrome.storage.local.set({ [key]: value }, () => {
        if (chrome.runtime?.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        resolve();
      });
    });
  }
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota in fallback preview
  }
}

function hasIndexedDB(): boolean {
  return typeof indexedDB !== 'undefined';
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_GUIDES)) {
        const store = db.createObjectStore(STORE_GUIDES, { keyPath: 'id' });
        store.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function listGuides(): Promise<Guide[]> {
  if (!hasIndexedDB()) {
    const list = await kvGet<Guide[]>(KEYS.guidesFallback, []);
    return [...list].sort((a, b) => b.updatedAt - a.updatedAt);
  }
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_GUIDES, 'readonly');
    const req = tx.objectStore(STORE_GUIDES).getAll();
    req.onsuccess = () => {
      const items = (req.result as Guide[]) || [];
      items.sort((a, b) => b.updatedAt - a.updatedAt);
      resolve(items);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function getGuide(id: string): Promise<Guide | null> {
  if (!hasIndexedDB()) {
    const list = await kvGet<Guide[]>(KEYS.guidesFallback, []);
    return list.find((g) => g.id === id) ?? null;
  }
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_GUIDES, 'readonly');
    const req = tx.objectStore(STORE_GUIDES).get(id);
    req.onsuccess = () => resolve((req.result as Guide) ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function saveGuide(guide: Guide): Promise<Guide> {
  const updated: Guide = {
    ...guide,
    updatedAt: Date.now(),
    steps: guide.steps.map((s, idx) => ({ ...s, order: idx + 1 })),
  };
  if (!hasIndexedDB()) {
    const list = await kvGet<Guide[]>(KEYS.guidesFallback, []);
    const next = list.filter((g) => g.id !== updated.id);
    next.unshift(updated);
    await kvSet(KEYS.guidesFallback, next);
    return updated;
  }
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_GUIDES, 'readwrite');
    tx.objectStore(STORE_GUIDES).put(updated);
    tx.oncomplete = () => resolve(updated);
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteGuide(id: string): Promise<void> {
  if (!hasIndexedDB()) {
    const list = await kvGet<Guide[]>(KEYS.guidesFallback, []);
    await kvSet(KEYS.guidesFallback, list.filter((g) => g.id !== id));
    return;
  }
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_GUIDES, 'readwrite');
    tx.objectStore(STORE_GUIDES).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getSettings(): Promise<AppSettings> {
  const saved = await kvGet<Partial<AppSettings>>(KEYS.settings, {});
  return {
    ...DEFAULT_APP_SETTINGS,
    ...saved,
    privacy: {
      ...DEFAULT_APP_SETTINGS.privacy,
      ...(saved.privacy ?? {}),
    },
  };
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await kvSet(KEYS.settings, settings);
}

export async function getAIConfig(): Promise<AIConfig> {
  const saved = await kvGet<Partial<AIConfig>>(KEYS.ai, {});
  return { ...DEFAULT_AI_CONFIG, ...saved };
}

export async function saveAIConfig(config: AIConfig): Promise<void> {
  await kvSet(KEYS.ai, config);
}

export async function getLicenseState(): Promise<LicenseState> {
  return kvGet<LicenseState>(KEYS.license, { isPro: false });
}

export async function saveLicenseState(state: LicenseState): Promise<void> {
  await kvSet(KEYS.license, state);
}

export async function getRecordingSession(): Promise<RecordingSession> {
  const saved = await kvGet<Partial<RecordingSession>>(KEYS.session, {});
  return { ...DEFAULT_RECORDING_SESSION, ...saved };
}

export async function saveRecordingSession(session: RecordingSession): Promise<void> {
  await kvSet(KEYS.session, session);
}
