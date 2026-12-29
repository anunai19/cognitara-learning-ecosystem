import {
  EMPTY_WARDROBE,
  mergeWithLegacy,
  migrateLegacyWardrobe,
  normalizeStudentKey,
  sanitizeWardrobeState,
  type WardrobeState,
} from "./wardrobe";

const LEGACY_STORAGE_KEY = "cognitara-wardrobe-v1";
const V2_PREFIX = "cognitara-wardrobe-v2:";
const ACTIVE_STUDENT_KEY = "cognitara-wardrobe-active-student";
const IDB_NAME = "cognitara-wardrobe-db";
const IDB_VERSION = 1;
const IDB_STORE = "profiles";
export const WARDROBE_EVENT = "cognitara:wardrobe-updated";

export function setActiveWardrobeStudent(studentKey: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ACTIVE_STUDENT_KEY, studentKey);
  } catch {
    // ignore
  }
}

export function getActiveWardrobeStudent(): string {
  if (typeof window === "undefined") return "guest";
  try {
    return window.localStorage.getItem(ACTIVE_STUDENT_KEY) || "guest";
  } catch {
    return "guest";
  }
}

function storageKey(studentKey: string) {
  return `${V2_PREFIX}${studentKey}`;
}

function readLocalJson(key: string): unknown {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeLocalSafe(key: string, state: WardrobeState): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    // Quota exceeded because of large custom PNGs — save metadata-only mirror
    try {
      const lightweight: WardrobeState = {
        ...state,
        customItems: state.customItems.map((i) => ({ ...i, src: "" })),
      };
      window.localStorage.setItem(key, JSON.stringify(lightweight));
    } catch {
      // Ignore storage failures completely
    }
    return false;
  }
}

function openWardrobeDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || typeof window.indexedDB === "undefined") {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function idbGet(key: string): Promise<unknown> {
  const db = await openWardrobeDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    } finally {
      db.close();
    }
  });
}

async function idbSet(key: string, value: WardrobeState): Promise<boolean> {
  const db = await openWardrobeDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readwrite");
      const req = tx.objectStore(IDB_STORE).put(value, key);
      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
    } catch {
      resolve(false);
    } finally {
      db.close();
    }
  });
}

function readLegacyIfAny(): Partial<WardrobeState> {
  return migrateLegacyWardrobe(readLocalJson(LEGACY_STORAGE_KEY));
}

export function emitWardrobeUpdate(studentKey: string, state: WardrobeState) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(WARDROBE_EVENT, { detail: { studentKey, state } }),
  );
}

/**
 * Synchronous fast-boot read from localStorage (never blocks initial paint).
 * Automatically preserves legacy v1 unlocked items without deleting legacy data.
 */
export function loadWardrobeFast(identity: string | null | undefined): WardrobeState {
  const key = normalizeStudentKey(identity);
  const rawV2 = readLocalJson(storageKey(key));
  const legacy = readLegacyIfAny();
  if (rawV2) {
    const parsed = sanitizeWardrobeState(rawV2);
    return mergeWithLegacy(parsed, { owned: legacy.owned ?? [] });
  }
  return mergeWithLegacy({ ...EMPTY_WARDROBE }, legacy);
}

/**
 * Persistent async load prioritizing IndexedDB (50MB+ quota for custom PNGs),
 * falling back cleanly to localStorage, while preserving legacy v1 unlocks.
 */
export async function loadWardrobe(identity: string | null | undefined): Promise<WardrobeState> {
  const key = normalizeStudentKey(identity);
  const idbData = await idbGet(key);
  const localData = readLocalJson(storageKey(key));
  const legacy = readLegacyIfAny();

  const chosen = idbData ?? localData;
  if (chosen) {
    const state = sanitizeWardrobeState(chosen);
    // Keep legacy unlocked items intact (never overwrite user unlocks)
    const merged = mergeWithLegacy(state, { owned: legacy.owned ?? [] });
    // Filter out any empty-src stub if local mirror stripped data URLs while IDB failed
    return {
      ...merged,
      customItems: merged.customItems.filter((item) => Boolean(item.src)),
    };
  }

  return mergeWithLegacy({ ...EMPTY_WARDROBE }, legacy);
}

/**
 * Saves wardrobe state durably per student account in IndexedDB AND mirrors to
 * localStorage so reloads, logout/login, and FloatingCompanion all stay in sync.
 * Does NOT rely on Render's temporary filesystem.
 */
export async function saveWardrobe(
  identity: string | null | undefined,
  state: WardrobeState,
): Promise<{ persistedIdb: boolean; persistedLocal: boolean }> {
  const key = normalizeStudentKey(identity);
  setActiveWardrobeStudent(key);
  const persistedLocal = writeLocalSafe(storageKey(key), state);
  const persistedIdb = await idbSet(key, state);
  emitWardrobeUpdate(key, state);
  return { persistedIdb, persistedLocal };
}
