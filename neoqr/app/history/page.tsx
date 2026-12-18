"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CopyPlus,
  Download,
  Edit3,
  FolderPlus,
  Info,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import {
  clearAllLocalData,
  createCollection,
  deleteHistoryItem,
  ensureDefaultCollections,
  getAllHistory,
  saveHistoryItem,
} from "@/lib/platform/storage";
import { generateQRBlob } from "@/lib/qr/renderer";
import { sanitizeFileName, saveBlobAsFile } from "@/lib/platform/filesystem";
import type { QRCollection, QRHistoryItem } from "@/lib/qr/types";
import { useQRStore } from "@/lib/store/qr-store";
import { toast } from "@/lib/store/toast-store";

export default function HistoryPage() {
  const router = useRouter();
  const { loadFromHistory } = useQRStore();
  const [items, setItems] = useState<QRHistoryItem[]>([]);
  const [collections, setCollections] = useState<QRCollection[]>([]);
  const [selectedCollection, setSelectedCollection] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [newColName, setNewColName] = useState("");
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    const [cols, hist] = await Promise.all([
      ensureDefaultCollections(),
      getAllHistory(),
    ]);
    setCollections(cols);
    setItems(hist);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    Promise.all([ensureDefaultCollections(), getAllHistory()]).then(([cols, hist]) => {
      if (!active) return;
      setCollections(cols);
      setItems(hist);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = items.filter((item) => {
    const matchesCol =
      selectedCollection === "all" || item.collectionId === selectedCollection;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.payload.toLowerCase().includes(q) ||
      item.subType.toLowerCase().includes(q);
    return matchesCol && matchesQuery;
  });

  const handleCreateCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColName.trim()) return;
    await createCollection(newColName);
    setNewColName("");
    await refresh();
    toast.success("Collection created");
  };

  const handleReopen = (item: QRHistoryItem) => {
    loadFromHistory(item);
    router.push("/create");
  };

  const handleDuplicate = async (item: QRHistoryItem) => {
    const now = Date.now();
    await saveHistoryItem({
      ...item,
      id: `qr-${now}-${Math.random().toString(36).slice(2, 6)}`,
      name: `${item.name} (Copy)`,
      createdAt: now,
      updatedAt: now,
    });
    await refresh();
    toast.success("QR duplicated");
  };

  const handleRename = async (item: QRHistoryItem) => {
    const nextName = window.prompt("Rename QR code:", item.name);
    if (!nextName || !nextName.trim()) return;
    await saveHistoryItem({ ...item, name: nextName.trim(), updatedAt: Date.now() });
    await refresh();
    toast.success("Renamed");
  };

  const handleDelete = async (id: string) => {
    await deleteHistoryItem(id);
    await refresh();
    toast.info("Deleted from history");
  };

  const handleDownload = async (item: QRHistoryItem) => {
    const blob = await generateQRBlob(item.payload, item.customization, {
      format: "png",
      size: 1024,
      transparentBg: item.customization.transparentBg,
    });
    saveBlobAsFile(blob, `${sanitizeFileName(item.name)}.png`);
    toast.success("Downloaded PNG");
  };

  const handleExportBackup = () => {
    const payload = JSON.stringify({ version: 1, exportedAt: Date.now(), collections, items }, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    saveBlobAsFile(blob, `qr-studio-backup-${new Date().toISOString().slice(0, 10)}.json`);
    toast.success("Backup exported", `${items.length} QR codes saved to JSON.`);
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as { items?: QRHistoryItem[] };
      if (!Array.isArray(parsed.items)) {
        toast.error("Invalid backup file", "Expected a QR Studio JSON backup.");
        return;
      }
      for (const item of parsed.items) {
        if (item.id && item.payload) {
          await saveHistoryItem(item);
        }
      }
      await refresh();
      toast.success("Backup restored", `Imported ${parsed.items.length} QR codes.`);
    } catch {
      toast.error("Failed to import backup", "File is not valid JSON.");
    }
    e.target.value = "";
  };

  const handleClearAll = async () => {
    if (!window.confirm("Clear all locally saved QR codes and collections? This cannot be undone.")) {
      return;
    }
    await clearAllLocalData();
    await refresh();
    toast.info("Local storage cleared");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My QR Codes</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Stored locally in your browser&apos;s IndexedDB. No account required.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportBackup}
            disabled={items.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Export Backup
          </button>
          <label className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer">
            <span>Import Backup</span>
            <input type="file" accept=".json" onChange={handleImportBackup} className="hidden" />
          </label>
          {items.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Local Storage
            </button>
          )}
        </div>
      </div>

      {/* Browser Storage Notice */}
      <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 px-4 py-3 text-xs text-zinc-600 dark:text-zinc-300 flex items-start gap-2.5">
        <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
        <p>
          Your saved QR codes and collections live exclusively on this device in IndexedDB.
          Clearing your browser site data will permanently remove locally stored history.
        </p>
      </div>

      {/* Collections & Search */}
      <div className="flex flex-col md:flex-row gap-3 justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCollection("all")}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedCollection === "all"
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
            }`}
          >
            All ({items.length})
          </button>
          {collections.map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() => setSelectedCollection(col.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedCollection === col.id
                  ? "bg-blue-600 text-white"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
              }`}
            >
              {col.name}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <div className="relative flex-1 sm:w-60">
            <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search saved QRs..."
              className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 pl-8 pr-3 py-1.5 text-xs"
            />
          </div>
          <form onSubmit={handleCreateCollection} className="flex gap-1.5">
            <input
              type="text"
              value={newColName}
              onChange={(e) => setNewColName(e.target.value)}
              placeholder="New folder..."
              className="w-28 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs"
            />
            <button
              type="submit"
              aria-label="Create collection"
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 px-2.5 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <FolderPlus className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Items Grid */}
      {loading ? (
        <div className="py-12 text-center text-xs text-zinc-500">Loading local history...</div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 p-12 text-center space-y-2">
          <p className="text-sm font-medium">No saved QR codes yet</p>
          <p className="text-xs text-zinc-500">
            Generate a QR code and click &ldquo;Save&rdquo; to store it here for instant re-editing or downloading.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-4 flex flex-col gap-3 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="inline-block rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 text-[10px] font-semibold uppercase mb-1">
                    {item.subType} • {item.source}
                  </span>
                  <h3 className="text-sm font-semibold truncate">{item.name}</h3>
                </div>
                <span
                  className="h-5 w-5 rounded border border-zinc-200 dark:border-zinc-700 shrink-0"
                  style={{ backgroundColor: item.customization.foregroundColor }}
                />
              </div>

              <p className="text-xs font-mono text-zinc-500 truncate bg-zinc-50 dark:bg-zinc-900 rounded-lg px-2.5 py-1.5">
                {item.payload}
              </p>

              <div className="mt-auto pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() => handleReopen(item)}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600/10 text-blue-600 dark:text-blue-400 px-2.5 py-1.5 text-xs font-medium hover:bg-blue-600/20"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleDownload(item)}
                    title="Download PNG"
                    className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(item)}
                    title="Duplicate"
                    className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <CopyPlus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRename(item)}
                    title="Rename"
                    className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    title="Delete"
                    className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
