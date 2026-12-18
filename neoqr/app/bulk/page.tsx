"use client";

import { useState } from "react";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import JSZip from "jszip";
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Layers,
  Upload,
} from "lucide-react";
import { generateQRBlob } from "@/lib/qr/renderer";
import { DEFAULT_CUSTOMIZATION } from "@/lib/qr/presets";
import { sanitizeFileName, saveBlobAsFile } from "@/lib/platform/filesystem";
import { useQRStore } from "@/lib/store/qr-store";
import { toast } from "@/lib/store/toast-store";

interface GeneratedRow {
  index: number;
  name: string;
  content: string;
  blob?: Blob;
  previewUrl?: string;
  error?: string;
  isDuplicate?: boolean;
}

export default function BulkPage() {
  const { customization } = useQRStore();
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<Record<string, string>[]>([]);
  const [contentCol, setContentCol] = useState<string>("");
  const [nameCol, setNameCol] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [results, setResults] = useState<GeneratedRow[]>([]);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);

  const handleDownloadSample = () => {
    const sample = "name,url\nQR Studio,https://qrstudio.app\nGitHub,https://github.com\nDocs,https://nextjs.org/docs\n";
    saveBlobAsFile(new Blob([sample], { type: "text/csv" }), "qr-studio-sample.csv");
    toast.info("Sample CSV downloaded");
  };

  const handleSpreadsheet = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setResults([]);

    try {
      const ext = file.name.split(".").pop()?.toLowerCase();
      let parsedRows: Record<string, string>[] = [];

      if (ext === "csv" || ext === "txt") {
        const text = await file.text();
        const parsed = Papa.parse<Record<string, string>>(text, {
          header: true,
          skipEmptyLines: true,
        });
        parsedRows = parsed.data;
      } else if (ext === "xlsx" || ext === "xls") {
        const buffer = await file.arrayBuffer();
        const wb = XLSX.read(buffer, { type: "array" });
        const firstSheet = wb.Sheets[wb.SheetNames[0]];
        parsedRows = XLSX.utils.sheet_to_json<Record<string, string>>(firstSheet, {
          defval: "",
        });
      } else {
        toast.error("Unsupported file", "Please upload a .csv, .xlsx, or .xls file.");
        return;
      }

      if (parsedRows.length === 0) {
        toast.warning("Empty spreadsheet", "No rows were found in this file.");
        return;
      }

      const cols = Object.keys(parsedRows[0]);
      setHeaders(cols);
      setRows(parsedRows);
      setContentCol(cols[0] ?? "");
      setNameCol(cols[1] ?? "");
      toast.success("Spreadsheet loaded", `${parsedRows.length} rows ready to map.`);
    } catch (err) {
      toast.error(
        "Failed to parse file",
        err instanceof Error ? err.message : "Invalid spreadsheet format."
      );
    }
    e.target.value = "";
  };

  const handleGenerateAll = async () => {
    if (!contentCol || rows.length === 0) return;
    const seen = new Set<string>();
    const out: GeneratedRow[] = [];
    setProgress({ current: 0, total: rows.length });

    for (let i = 0; i < rows.length; i++) {
      const rawContent = String(rows[i][contentCol] ?? "").trim();
      const rawName = nameCol
        ? String(rows[i][nameCol] ?? "").trim()
        : `qr-${i + 1}`;
      const safeName = sanitizeFileName(rawName, `qr-${i + 1}`);

      if (!rawContent) {
        out.push({
          index: i + 1,
          name: safeName,
          content: "",
          error: "Empty content cell",
        });
      } else {
        const isDuplicate = seen.has(rawContent);
        seen.add(rawContent);
        try {
          const blob = await generateQRBlob(rawContent, customization ?? DEFAULT_CUSTOMIZATION, {
            format: "png",
            size: 512,
            transparentBg: false,
          });
          out.push({
            index: i + 1,
            name: safeName,
            content: rawContent,
            blob,
            previewUrl: URL.createObjectURL(blob),
            isDuplicate,
          });
        } catch (err) {
          out.push({
            index: i + 1,
            name: safeName,
            content: rawContent,
            error: err instanceof Error ? err.message : "Generation failed",
          });
        }
      }
      setProgress({ current: i + 1, total: rows.length });
    }

    setResults(out);
    setProgress(null);
    const validCount = out.filter((r) => r.blob).length;
    toast.success("Bulk generation complete", `${validCount} of ${out.length} QR codes ready.`);
  };

  const handleDownloadZip = async () => {
    const valid = results.filter((r) => r.blob);
    if (valid.length === 0) return;
    const zip = new JSZip();
    const usedNames = new Map<string, number>();

    for (const item of valid) {
      const count = usedNames.get(item.name) ?? 0;
      usedNames.set(item.name, count + 1);
      const finalName = count === 0 ? `${item.name}.png` : `${item.name}-${count}.png`;
      if (item.blob) zip.file(finalName, item.blob);
    }

    const zipBlob = await zip.generateAsync({ type: "blob" });
    saveBlobAsFile(zipBlob, `qr-studio-bulk-${Date.now()}.zip`);
    toast.success("ZIP archive downloaded", `Included ${valid.length} QR codes.`);
  };

  const errorCount = results.filter((r) => r.error).length;
  const dupCount = results.filter((r) => r.isDuplicate).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Bulk QR Generator</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Upload a CSV or Excel spreadsheet, map your columns, and export all QR codes as a ZIP archive—100% locally.
        </p>
      </div>

      {/* Upload & Mapping */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5 space-y-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-2.5 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 px-4 py-3 text-xs font-semibold cursor-pointer hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
              <Upload className="h-4 w-4" />
              <span>{fileName ? `Loaded: ${fileName}` : "Upload CSV or Excel (.xlsx, .xls)"}</span>
              <input
                type="file"
                accept=".csv,.xlsx,.xls,.txt"
                onChange={handleSpreadsheet}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={handleDownloadSample}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <Download className="h-3.5 w-3.5" />
              Sample CSV
            </button>
          </div>

          {rows.length > 0 && (
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
              <span>{rows.length} rows detected</span>
            </div>
          )}
        </div>

        {headers.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-zinc-200 dark:border-zinc-800 items-end">
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                Content Column (QR Payload)
              </label>
              <select
                value={contentCol}
                onChange={(e) => setContentCol(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 text-xs"
              >
                {headers.map((h) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5">
                File Name Column (Optional)
              </label>
              <select
                value={nameCol}
                onChange={(e) => setNameCol(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 text-xs"
              >
                <option value="">Auto-number (qr-1, qr-2...)</option>
                {headers.map((h) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              disabled={progress !== null}
              onClick={handleGenerateAll}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-2.5 text-xs font-semibold text-white transition-colors"
            >
              <Layers className="h-4 w-4" />
              {progress
                ? `Generating ${progress.current}/${progress.total}...`
                : `Generate ${rows.length} QR Codes`}
            </button>
          </div>
        )}
      </div>

      {/* Results & ZIP Download */}
      {results.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-4">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="h-4 w-4" />
                {results.length - errorCount} Valid
              </span>
              {dupCount > 0 && (
                <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-medium">
                  <AlertTriangle className="h-4 w-4" />
                  {dupCount} Duplicates
                </span>
              )}
              {errorCount > 0 && (
                <span className="inline-flex items-center gap-1.5 text-red-600 dark:text-red-400 font-medium">
                  <AlertTriangle className="h-4 w-4" />
                  {errorCount} Errors
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleDownloadZip}
              className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-4 py-2 text-xs font-semibold hover:opacity-90"
            >
              <Archive className="h-4 w-4" />
              Download All as ZIP
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {results.map((r) => (
              <div
                key={r.index}
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-3 flex flex-col gap-2"
              >
                {r.previewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={r.previewUrl}
                    alt={r.name}
                    className="w-full aspect-square object-contain rounded-lg bg-white p-1 border border-zinc-100"
                  />
                ) : (
                  <div className="w-full aspect-square rounded-lg bg-red-500/10 flex items-center justify-center p-2 text-center text-[11px] text-red-600">
                    {r.error}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{r.name}</p>
                  <p className="text-[10px] text-zinc-500 truncate font-mono">{r.content || "—"}</p>
                </div>
                {r.blob && (
                  <button
                    type="button"
                    onClick={() => r.blob && saveBlobAsFile(r.blob, `${r.name}.png`)}
                    className="mt-auto inline-flex items-center justify-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-800 py-1 text-[11px] font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  >
                    <Download className="h-3 w-3" />
                    PNG
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
