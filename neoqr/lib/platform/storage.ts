import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { QRCollection, QRHistoryItem } from "@/lib/qr/types";

interface QRStudioDB extends DBSchema {
  history: {
    key: string;
    value: QRHistoryItem;
    indexes: { "by-updated": number; "by-collection": string };
  };
  collections: {
    key: string;
    value: QRCollection;
    indexes: { "by-created": number };
  };
}

const DB_NAME = "qr-studio-db";
const DB_VERSION = 1;
const PREFS_KEY = "qr-studio-prefs-v1";

export interface UserPreferences {
  theme: "light" | "dark" | "system";
  defaultExportSize: number;
  defaultErrorCorrection: "L" | "M" | "Q" | "H";
}

const DEFAULT_PREFS: UserPreferences = {
  theme: "system",
  defaultExportSize: 1024,
  defaultErrorCorrection: "M",
};

let dbPromise: Promise<IDBPDatabase<QRStudioDB>> | null = null;

function getDB(): Promise<IDBPDatabase<QRStudioDB>> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("IndexedDB is only available in the browser."));
  }
  if (!dbPromise) {
    dbPromise = openDB<QRStudioDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("history")) {
          const historyStore = db.createObjectStore("history", { keyPath: "id" });
          historyStore.createIndex("by-updated", "updatedAt");
          historyStore.createIndex("by-collection", "collectionId");
        }
        if (!db.objectStoreNames.contains("collections")) {
          const colStore = db.createObjectStore("collections", { keyPath: "id" });
          colStore.createIndex("by-created", "createdAt");
        }
      },
    });
  }
  return dbPromise;
}

export const DEFAULT_COLLECTIONS: QRCollection[] = [
  { id: "general", name: "General", color: "#2563eb", createdAt: 0 },
  { id: "business", name: "Business", color: "#0f172a", createdAt: 1 },
  { id: "wifi", name: "Wi-Fi & Access", color: "#10b981", createdAt: 2 },
  { id: "scanned", name: "Scanned", color: "#8b5cf6", createdAt: 3 },
];

export async function ensureDefaultCollections(): Promise<QRCollection[]> {
  const db = await getDB();
  const existing = await db.getAll("collections");
  if (existing.length === 0) {
    const tx = db.transaction("collections", "readwrite");
    for (const col of DEFAULT_COLLECTIONS) {
      await tx.store.put(col);
    }
    await tx.done;
    return DEFAULT_COLLECTIONS;
  }
  return existing.sort((a, b) => a.createdAt - b.createdAt);
}

export async function createCollection(name: string, color = "#2563eb"): Promise<QRCollection> {
  const db = await getDB();
  const col: QRCollection = {
    id: `col-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: name.trim(),
    color,
    createdAt: Date.now(),
  };
  await db.put("collections", col);
  return col;
}

export async function deleteCollection(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("collections", id);
}

export async function getAllHistory(): Promise<QRHistoryItem[]> {
  const db = await getDB();
  const items = await db.getAllFromIndex("history", "by-updated");
  return items.reverse();
}

export async function saveHistoryItem(item: QRHistoryItem): Promise<void> {
  const db = await getDB();
  await db.put("history", item);
}

export async function deleteHistoryItem(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("history", id);
}

export async function clearAllLocalData(): Promise<void> {
  const db = await getDB();
  await db.clear("history");
  await db.clear("collections");
  if (typeof localStorage !== "undefined") {
    localStorage.removeItem(PREFS_KEY);
  }
}

export function loadPreferences(): UserPreferences {
  if (typeof localStorage === "undefined") return DEFAULT_PREFS;
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePreferences(prefs: Partial<UserPreferences>): UserPreferences {
  const next = { ...loadPreferences(), ...prefs };
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  }
  return next;
}
