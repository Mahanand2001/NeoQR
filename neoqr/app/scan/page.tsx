"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import {
  AlertTriangle,
  BookmarkPlus,
  Camera,
  CameraOff,
  Copy,
  ExternalLink,
  ImageUp,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Wifi,
} from "lucide-react";
import {
  listVideoCameras,
  requestCameraStream,
  stopCameraStream,
  type CameraDeviceInfo,
} from "@/lib/platform/camera";
import { copyTextToClipboard } from "@/lib/platform/clipboard";
import { saveHistoryItem } from "@/lib/platform/storage";
import { DEFAULT_CUSTOMIZATION } from "@/lib/qr/presets";
import { analyzeScannedPayload, type ScannedPayloadAnalysis } from "@/lib/qr/validator";
import { toast } from "@/lib/store/toast-store";

export default function ScanPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameras, setCameras] = useState<CameraDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("");
  const [result, setResult] = useState<ScannedPayloadAnalysis | null>(null);
  const [confirmOpenUrl, setConfirmOpenUrl] = useState(false);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    stopCameraStream(streamRef.current);
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setScanning(false);
  }, []);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const handleDecoded = useCallback(
    (raw: string) => {
      const analysis = analyzeScannedPayload(raw);
      setResult(analysis);
      setConfirmOpenUrl(false);
      stopCamera();
      toast.success("QR Code decoded", analysis.summary);
    },
    [stopCamera]
  );

  const scanFrame = useCallback(() => {
    const tick = () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: "dontInvert",
        });
        if (decoded?.data) {
          handleDecoded(decoded.data);
          return;
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [handleDecoded]);

  const startCamera = async (deviceId?: string) => {
    setCameraError(null);
    stopCamera();
    const { stream, error } = await requestCameraStream(deviceId || selectedDeviceId || undefined);
    if (error || !stream) {
      setCameraError(error ?? "Unable to start camera.");
      return;
    }

    streamRef.current = stream;
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
    }
    setScanning(true);
    const devices = await listVideoCameras();
    setCameras(devices);
    rafRef.current = requestAnimationFrame(scanFrame);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const decoded = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: "attemptBoth",
        });
        if (decoded?.data) {
          handleDecoded(decoded.data);
        } else {
          toast.error("No QR code found", "Try a clearer or cropped screenshot.");
        }
      };
      if (typeof reader.result === "string") {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSaveResult = async () => {
    if (!result) return;
    const now = Date.now();
    await saveHistoryItem({
      id: `scan-${now}`,
      name: result.summary.slice(0, 48),
      category: result.kind === "wifi" ? "wifi" : result.kind === "url" ? "url" : "text",
      subType: result.kind === "wifi" ? "wifi-network" : result.kind === "url" ? "website" : "plain-text",
      payload: result.raw,
      formData: result.kind === "url" ? { url: result.raw } : { text: result.raw },
      customization: DEFAULT_CUSTOMIZATION,
      collectionId: "scanned",
      source: "scanned",
      createdAt: now,
      updatedAt: now,
    });
    toast.success("Saved to History", "Added to your Scanned collection.");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">QR Code Scanner</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Scan QR codes via camera or upload a screenshot. Decoded links are never opened automatically.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Scanner Viewport */}
        <div className="lg:col-span-7 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {!scanning ? (
                <button
                  type="button"
                  onClick={() => startCamera()}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors"
                >
                  <Camera className="h-4 w-4" />
                  Start Camera
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 px-4 py-2 text-xs font-semibold text-white transition-colors"
                >
                  <CameraOff className="h-4 w-4" />
                  Stop Camera
                </button>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 px-3.5 py-2 text-xs font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              >
                <ImageUp className="h-4 w-4" />
                Upload Image / Screenshot
              </button>
            </div>

            {cameras.length > 1 && (
              <select
                value={selectedDeviceId}
                onChange={(e) => {
                  setSelectedDeviceId(e.target.value);
                  if (scanning) startCamera(e.target.value);
                }}
                aria-label="Select camera"
                className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs"
              >
                {cameras.map((cam) => (
                  <option key={cam.deviceId} value={cam.deviceId}>
                    {cam.label}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="relative aspect-video rounded-xl overflow-hidden bg-zinc-950 flex items-center justify-center border border-zinc-800">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`w-full h-full object-cover ${scanning ? "block" : "hidden"}`}
            />
            <canvas ref={canvasRef} className="hidden" />

            {!scanning && (
              <div className="text-center p-6 space-y-2">
                <Camera className="h-10 w-10 text-zinc-600 mx-auto" />
                <p className="text-sm font-medium text-zinc-300">
                  Camera is idle
                </p>
                <p className="text-xs text-zinc-500 max-w-xs mx-auto">
                  Click &ldquo;Start Camera&rdquo; to scan in real time or upload a saved QR image.
                </p>
              </div>
            )}

            {scanning && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-48 w-48 rounded-2xl border-2 border-blue-400/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]" />
              </div>
            )}
          </div>

          {cameraError && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-600 dark:text-red-400 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{cameraError}</span>
            </div>
          )}
        </div>

        {/* Decoded Result & Security Gate */}
        <div className="lg:col-span-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Decoded Result</h2>
            {result && (
              <button
                type="button"
                onClick={() => setResult(null)}
                className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>

          {!result ? (
            <div className="rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 p-8 text-center space-y-2">
              <ShieldCheck className="h-8 w-8 text-zinc-400 mx-auto" />
              <p className="text-xs text-zinc-500">
                Scan a QR code to inspect its payload safely before taking any action.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800 p-3.5 space-y-2">
                <span className="inline-block rounded-md bg-blue-600/10 text-blue-600 dark:text-blue-400 px-2 py-0.5 text-[11px] font-semibold uppercase">
                  {result.kind}
                </span>
                <p className="text-sm font-medium">{result.summary}</p>
                <pre className="text-xs font-mono text-zinc-600 dark:text-zinc-400 whitespace-pre-wrap break-all bg-white dark:bg-zinc-950 p-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800">
                  {result.raw}
                </pre>
              </div>

              {/* URL Security Confirmation */}
              {result.urlDetails && (
                <div className="space-y-3">
                  <div
                    className={`rounded-xl border p-3 text-xs space-y-1.5 ${
                      result.urlDetails.isSuspicious
                        ? "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300"
                        : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold">
                      {result.urlDetails.isSuspicious ? (
                        <ShieldAlert className="h-4 w-4" />
                      ) : (
                        <ShieldCheck className="h-4 w-4" />
                      )}
                      <span>Destination Domain: {result.urlDetails.domain}</span>
                    </div>
                    {result.urlDetails.warnings.map((w, i) => (
                      <p key={i} className="leading-relaxed">
                        • {w}
                      </p>
                    ))}
                  </div>

                  {!result.urlDetails.fullUrl.startsWith("javascript:") &&
                    !result.urlDetails.fullUrl.startsWith("data:") &&
                    !result.urlDetails.fullUrl.startsWith("vbscript:") && (
                      <div>
                        {!confirmOpenUrl ? (
                          <button
                            type="button"
                            onClick={() => setConfirmOpenUrl(true)}
                            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors"
                          >
                            <ExternalLink className="h-4 w-4" />
                            Review & Open External Link
                          </button>
                        ) : (
                          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 space-y-2.5">
                            <p className="text-xs font-medium text-amber-800 dark:text-amber-200">
                              Confirm opening <strong>{result.urlDetails.domain}</strong> in a new tab?
                            </p>
                            <div className="flex gap-2">
                              <a
                                href={result.urlDetails.fullUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 text-center rounded-lg bg-amber-600 hover:bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white"
                              >
                                Yes, Open URL
                              </a>
                              <button
                                type="button"
                                onClick={() => setConfirmOpenUrl(false)}
                                className="rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                </div>
              )}

              {/* Wi-Fi Details (Never auto-connects) */}
              {result.wifiDetails && (
                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-3.5 space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-zinc-800 dark:text-zinc-200">
                    <Wifi className="h-4 w-4 text-blue-500" />
                    <span>Wi-Fi Credentials (Display Only)</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-zinc-600 dark:text-zinc-400">
                    <span>SSID:</span>
                    <span className="font-mono text-zinc-900 dark:text-zinc-100">
                      {result.wifiDetails.ssid}
                    </span>
                    <span>Security:</span>
                    <span className="font-mono">{result.wifiDetails.security}</span>
                    <span>Password:</span>
                    <span className="font-mono text-zinc-900 dark:text-zinc-100">
                      {result.wifiDetails.password || "None"}
                    </span>
                  </div>
                </div>
              )}

              {/* Parsed Fields */}
              {result.parsedFields && (
                <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-3.5 space-y-1.5 text-xs">
                  {Object.entries(result.parsedFields).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4">
                      <span className="text-zinc-500">{k}</span>
                      <span className="font-medium text-right">{v}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const res = await copyTextToClipboard(result.raw);
                    if (res.ok) toast.success("Copied decoded content");
                    else toast.error("Copy failed", res.error);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy Content
                </button>
                <button
                  type="button"
                  onClick={handleSaveResult}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 px-3 py-2 text-xs font-medium"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Save to History
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
