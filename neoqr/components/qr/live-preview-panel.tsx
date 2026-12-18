"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  BookmarkPlus,
  Check,
  Copy,
  Download,
  FileText,
  Monitor,
  Moon,
  Printer,
  Share2,
  Smartphone,
  Sun,
  XCircle,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { buildQRStylingOptions, generateQRBlob } from "@/lib/qr/renderer";
import { validateQRConfiguration } from "@/lib/qr/validator";
import type { ErrorCorrectionLevel, ExportFormat } from "@/lib/qr/types";
import { useQRStore } from "@/lib/store/qr-store";
import { toast } from "@/lib/store/toast-store";
import { copyImageBlobToClipboard, copyTextToClipboard } from "@/lib/platform/clipboard";
import { sanitizeFileName, saveBlobAsFile } from "@/lib/platform/filesystem";
import { shareQRCode } from "@/lib/platform/share";
import { saveHistoryItem } from "@/lib/platform/storage";

const EXPORT_FORMATS: { id: ExportFormat; label: string }[] = [
  { id: "png", label: "PNG" },
  { id: "svg", label: "SVG" },
  { id: "jpeg", label: "JPEG" },
  { id: "webp", label: "WebP" },
  { id: "pdf", label: "PDF" },
];

const EXPORT_SIZES = [512, 1024, 2048, 4096];

export function LivePreviewPanel() {
  const {
    activeId,
    name,
    category,
    subType,
    formData,
    payload,
    customization,
    previewMode,
    previewBackdrop,
    previewZoom,
    updateCustomization,
    setPreviewMode,
    setPreviewBackdrop,
    setPreviewZoom,
  } = useQRStore();

  const qrContainerRef = useRef<HTMLDivElement>(null);
  const [exportSize, setExportSize] = useState(1024);
  const [isExporting, setIsExporting] = useState<string | null>(null);
  const [copiedPayload, setCopiedPayload] = useState(false);

  const validation = useMemo(
    () => validateQRConfiguration(payload, customization),
    [payload, customization]
  );

  // Render live qr-code-styling SVG inside container
  useEffect(() => {
    let cancelled = false;
    const container = qrContainerRef.current;
    if (!container) return;

    (async () => {
      try {
        const { default: QRCodeStyling } = await import("qr-code-styling");
        if (cancelled) return;
        const opts = buildQRStylingOptions(payload, customization, 232, "svg");
        const instance = new QRCodeStyling(
          opts as ConstructorParameters<typeof QRCodeStyling>[0]
        );
        container.innerHTML = "";
        instance.append(container);
      } catch {
        // Fallback handled by validation banner
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [payload, customization]);

  const handleExport = async (format: ExportFormat) => {
    if (!validation.isValid) {
      toast.error("Cannot export", "Please enter valid QR content first.");
      return;
    }
    setIsExporting(format);
    try {
      const blob = await generateQRBlob(payload, customization, {
        format,
        size: exportSize,
        transparentBg: customization.transparentBg,
      });
      const fileName = `${sanitizeFileName(name || subType)}.${format}`;
      saveBlobAsFile(blob, fileName);
      toast.success(`Exported ${format.toUpperCase()}`, `Saved ${fileName} (${exportSize}px)`);
    } catch (err) {
      toast.error(
        `${format.toUpperCase()} export failed`,
        err instanceof Error ? err.message : "Unsupported export in this browser."
      );
    } finally {
      setIsExporting(null);
    }
  };

  const handleCopyImage = async () => {
    if (!validation.isValid) return;
    try {
      const blob = await generateQRBlob(payload, customization, {
        format: "png",
        size: 1024,
        transparentBg: customization.transparentBg,
      });
      const res = await copyImageBlobToClipboard(blob);
      if (res.ok) {
        toast.success("QR image copied", "Paste directly into Docs, Figma, or Slack.");
      } else {
        toast.error("Copy image unavailable", res.error);
      }
    } catch (err) {
      toast.error("Copy failed", err instanceof Error ? err.message : "Unknown error");
    }
  };

  const handleCopyPayload = async () => {
    if (!payload) return;
    const res = await copyTextToClipboard(payload);
    if (res.ok) {
      setCopiedPayload(true);
      setTimeout(() => setCopiedPayload(false), 1800);
      toast.success("Encoded payload copied");
    } else {
      toast.error("Copy failed", res.error);
    }
  };

  const handleShare = async () => {
    if (!validation.isValid) return;
    try {
      const blob = await generateQRBlob(payload, customization, {
        format: "png",
        size: 1024,
        transparentBg: false,
      });
      const res = await shareQRCode({
        title: name || "QR Studio Code",
        text: payload,
        blob,
        fileName: `${sanitizeFileName(name || "qr-code")}.png`,
      });
      if (!res.ok && res.error !== "Share cancelled.") {
        toast.warning("Share unavailable", res.error);
      }
    } catch (err) {
      toast.error("Share failed", err instanceof Error ? err.message : "Unknown error");
    }
  };

  const handleSaveToHistory = async () => {
    if (!validation.isValid) {
      toast.error("Nothing to save", "Enter content before saving to My QR Codes.");
      return;
    }
    const now = Date.now();
    const id = activeId ?? `qr-${now}-${Math.random().toString(36).slice(2, 6)}`;
    await saveHistoryItem({
      id,
      name: name.trim() || `${subType} QR`,
      category,
      subType,
      payload,
      formData,
      customization,
      collectionId: category === "wifi" ? "wifi" : "general",
      source: "generated",
      createdAt: now,
      updatedAt: now,
    });
    toast.success("Saved to My QR Codes", "Stored locally in IndexedDB.");
  };

  const hasFrame =
    customization.frameStyle !== "none" && customization.frameText.trim().length > 0;

  const qrCard = (
    <div
      style={{
        transform: `scale(${previewZoom})`,
        backgroundColor: hasFrame ? customization.frameColor : "transparent",
      }}
      className={`transition-transform duration-150 ${
        hasFrame ? "p-3.5 rounded-2xl shadow-xl" : ""
      }`}
    >
      <div
        className={`rounded-xl overflow-hidden flex items-center justify-center ${
          customization.transparentBg && !hasFrame
            ? ""
            : "shadow-sm border border-black/5"
        }`}
        style={{
          backgroundColor: customization.transparentBg
            ? hasFrame
              ? "#ffffff"
              : "transparent"
            : customization.backgroundColor,
        }}
      >
        <div ref={qrContainerRef} className="w-[232px] h-[232px] flex items-center justify-center" />
      </div>
      {hasFrame && (
        <p
          style={{ color: customization.frameTextColor || "#ffffff" }}
          className="mt-2.5 text-center text-xs font-bold tracking-wider uppercase"
        >
          {customization.frameText}
        </p>
      )}
    </div>
  );

  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] shadow-sm overflow-hidden flex flex-col">
      {/* Top Preview Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 p-1">
          {[
            { id: "standard" as const, label: "Standard", icon: Monitor },
            { id: "mobile" as const, label: "Mobile", icon: Smartphone },
            { id: "print" as const, label: "Print", icon: Printer },
          ].map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setPreviewMode(m.id)}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  previewMode === m.id
                    ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs"
                    : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{m.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPreviewZoom(previewZoom - 0.1)}
            aria-label="Zoom out preview"
            className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="text-[11px] font-mono w-10 text-center text-zinc-500">
            {Math.round(previewZoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setPreviewZoom(previewZoom + 0.1)}
            aria-label="Zoom in preview"
            className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() =>
              setPreviewBackdrop(previewBackdrop === "light" ? "dark" : "light")
            }
            aria-label="Toggle preview backdrop"
            className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 ml-1"
            title="Toggle light/dark preview stage"
          >
            {previewBackdrop === "light" ? (
              <Moon className="h-3.5 w-3.5" />
            ) : (
              <Sun className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Preview Stage */}
      <div
        className={`relative min-h-[340px] flex items-center justify-center p-6 overflow-hidden ${
          previewBackdrop === "light" ? "bg-preview-grid-light" : "bg-preview-grid-dark"
        }`}
      >
        {previewMode === "standard" && qrCard}

        {previewMode === "mobile" && (
          <div className="w-[276px] rounded-[2.2rem] border-[6px] border-zinc-800 dark:border-zinc-700 bg-white dark:bg-zinc-950 p-4 shadow-2xl">
            <div className="mx-auto mb-3 h-1.5 w-14 rounded-full bg-zinc-300 dark:bg-zinc-700" />
            <div className="flex flex-col items-center py-3">
              <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 mb-3 truncate max-w-full">
                {name || "QR Studio Pass"}
              </p>
              <div className="scale-[0.82] origin-center -my-4">{qrCard}</div>
            </div>
          </div>
        )}

        {previewMode === "print" && (
          <div className="w-full max-w-[300px] rounded-sm bg-white p-6 shadow-xl border border-zinc-200 text-center">
            <p className="text-[10px] uppercase tracking-widest text-zinc-400 mb-2">
              A4 Print Preview
            </p>
            <div className="flex justify-center scale-[0.85] origin-center -my-2">{qrCard}</div>
            <p className="mt-3 text-xs font-medium text-zinc-800 truncate">{name}</p>
            <p className="text-[10px] text-zinc-400 font-mono truncate mt-0.5">{payload}</p>
          </div>
        )}
      </div>

      {/* Telemetry & Error Correction */}
      <div className="px-4 py-3 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3 font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
            <span>Ver {validation.version ?? "—"}</span>
            <span>•</span>
            <span>
              {validation.moduleCount ? `${validation.moduleCount}×${validation.moduleCount}` : "—"}
            </span>
            <span>•</span>
            <span>{validation.byteLength}B</span>
            <span>•</span>
            <span>Contrast {validation.contrastRatio}:1</span>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-[11px] text-zinc-500 mr-1">EC:</span>
            {(["L", "M", "Q", "H"] as ErrorCorrectionLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => updateCustomization({ errorCorrectionLevel: lvl })}
                className={`h-6 w-6 rounded text-[11px] font-mono font-semibold transition-colors ${
                  customization.errorCorrectionLevel === lvl
                    ? "bg-blue-600 text-white"
                    : "bg-zinc-200/70 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-300 dark:hover:bg-zinc-700"
                }`}
                title={`Error Correction ${lvl}`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Validation Warnings */}
        {validation.warnings.length > 0 && (
          <div className="space-y-1.5">
            {validation.warnings.map((w) => (
              <div
                key={w.id}
                className={`flex items-start gap-2 rounded-lg px-2.5 py-2 text-xs ${
                  w.severity === "error"
                    ? "bg-red-500/10 text-red-600 dark:text-red-400"
                    : w.severity === "warning"
                    ? "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                    : "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                }`}
              >
                {w.severity === "error" ? (
                  <XCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                )}
                <span>{w.message}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Export & Actions */}
      <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Export Resolution
          </span>
          <div className="flex gap-1">
            {EXPORT_SIZES.map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setExportSize(sz)}
                className={`rounded-lg px-2 py-1 text-[11px] font-mono transition-colors ${
                  exportSize === sz
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
                }`}
              >
                {sz}px
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {EXPORT_FORMATS.map((fmt) => (
            <button
              key={fmt.id}
              type="button"
              disabled={!validation.isValid || isExporting !== null}
              onClick={() => handleExport(fmt.id)}
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 px-2 py-2 text-xs font-semibold text-white transition-colors shadow-xs"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{isExporting === fmt.id ? "…" : fmt.label}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          <button
            type="button"
            disabled={!validation.isValid}
            onClick={handleCopyImage}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 transition-colors"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Image
          </button>
          <button
            type="button"
            disabled={!payload}
            onClick={handleCopyPayload}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 transition-colors"
          >
            {copiedPayload ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <FileText className="h-3.5 w-3.5" />
            )}
            Copy Text
          </button>
          <button
            type="button"
            disabled={!validation.isValid}
            onClick={handleShare}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 transition-colors"
          >
            <Share2 className="h-3.5 w-3.5" />
            Share
          </button>
          <button
            type="button"
            disabled={!validation.isValid}
            onClick={handleSaveToHistory}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-3 py-2 text-xs font-medium hover:opacity-90 disabled:opacity-40 transition-opacity"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
