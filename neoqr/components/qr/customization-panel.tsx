"use client";

import { useRef } from "react";
import { ImagePlus, RotateCcw, Trash2 } from "lucide-react";
import { FRAME_OPTIONS, QR_PRESETS } from "@/lib/qr/presets";
import type { CornerDotStyle, CornerSquareStyle, DotStyle } from "@/lib/qr/types";
import { useQRStore } from "@/lib/store/qr-store";
import { toast } from "@/lib/store/toast-store";

const DOT_STYLES: { id: DotStyle; label: string }[] = [
  { id: "square", label: "Square" },
  { id: "rounded", label: "Rounded" },
  { id: "extra-rounded", label: "Extra Rounded" },
  { id: "dots", label: "Dots" },
  { id: "classy", label: "Classy" },
  { id: "classy-rounded", label: "Classy Soft" },
];

const CORNER_SQUARE_STYLES: { id: CornerSquareStyle; label: string }[] = [
  { id: "square", label: "Square" },
  { id: "extra-rounded", label: "Rounded" },
  { id: "dot", label: "Circle" },
];

const CORNER_DOT_STYLES: { id: CornerDotStyle; label: string }[] = [
  { id: "square", label: "Square" },
  { id: "dot", label: "Dot" },
];

export function CustomizationPanel() {
  const { customization, updateCustomization, resetCustomization } = useQRStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Logo file too large", "Please choose an image under 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateCustomization({ logoDataUrl: reader.result });
        toast.success("Logo added", "Error correction automatically boosted for scannability.");
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-6">
      {/* Presets */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Style Presets
          </h3>
          <button
            type="button"
            onClick={() => {
              resetCustomization();
              toast.info("Customization reset", "Restored default Minimal Black style.");
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {QR_PRESETS.map((preset) => {
            const active = customization.presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  updateCustomization({
                    presetId: preset.id,
                    ...preset.customization,
                  })
                }
                className={`flex items-center gap-2 rounded-xl border p-2 text-left transition-all ${
                  active
                    ? "border-blue-500 bg-blue-500/5 ring-1 ring-blue-500/30"
                    : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
                }`}
              >
                <span
                  className="h-5 w-5 rounded-md border border-zinc-200 dark:border-zinc-700 shrink-0"
                  style={{
                    background: `linear-gradient(135deg, ${preset.swatch[0]} 50%, ${preset.swatch[1]} 50%)`,
                  }}
                />
                <span className="text-xs font-medium truncate text-zinc-800 dark:text-zinc-200">
                  {preset.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Colors & Gradient */}
      <section className="space-y-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Colors & Gradient
          </h3>
          <label className="inline-flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={customization.gradient.enabled}
              onChange={(e) =>
                updateCustomization({
                  presetId: "custom",
                  gradient: { ...customization.gradient, enabled: e.target.checked },
                })
              }
              className="h-3.5 w-3.5 rounded border-zinc-300 text-blue-600"
            />
            Gradient
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {!customization.gradient.enabled ? (
            <div>
              <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1">
                Foreground
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 px-2.5 py-1.5 bg-white dark:bg-zinc-900">
                <input
                  type="color"
                  value={customization.foregroundColor}
                  onChange={(e) =>
                    updateCustomization({ presetId: "custom", foregroundColor: e.target.value })
                  }
                  className="h-6 w-6 rounded cursor-pointer border-0 bg-transparent p-0"
                />
                <span className="text-xs font-mono text-zinc-700 dark:text-zinc-300">
                  {customization.foregroundColor}
                </span>
              </div>
            </div>
          ) : (
            <>
              <div>
                <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1">
                  Gradient Start
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 px-2.5 py-1.5 bg-white dark:bg-zinc-900">
                  <input
                    type="color"
                    value={customization.gradient.color1}
                    onChange={(e) =>
                      updateCustomization({
                        presetId: "custom",
                        gradient: { ...customization.gradient, color1: e.target.value },
                      })
                    }
                    className="h-6 w-6 rounded cursor-pointer border-0 bg-transparent p-0"
                  />
                  <span className="text-xs font-mono">{customization.gradient.color1}</span>
                </div>
              </div>
              <div>
                <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1">
                  Gradient End
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 px-2.5 py-1.5 bg-white dark:bg-zinc-900">
                  <input
                    type="color"
                    value={customization.gradient.color2}
                    onChange={(e) =>
                      updateCustomization({
                        presetId: "custom",
                        gradient: { ...customization.gradient, color2: e.target.value },
                      })
                    }
                    className="h-6 w-6 rounded cursor-pointer border-0 bg-transparent p-0"
                  />
                  <span className="text-xs font-mono">{customization.gradient.color2}</span>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1">
              Background
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 px-2.5 py-1.5 bg-white dark:bg-zinc-900">
              <input
                type="color"
                disabled={customization.transparentBg}
                value={customization.backgroundColor}
                onChange={(e) =>
                  updateCustomization({ presetId: "custom", backgroundColor: e.target.value })
                }
                className="h-6 w-6 rounded cursor-pointer border-0 bg-transparent p-0 disabled:opacity-40"
              />
              <span className="text-xs font-mono text-zinc-700 dark:text-zinc-300">
                {customization.transparentBg ? "Transparent" : customization.backgroundColor}
              </span>
            </div>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300 cursor-pointer">
          <input
            type="checkbox"
            checked={customization.transparentBg}
            onChange={(e) => updateCustomization({ transparentBg: e.target.checked })}
            className="h-3.5 w-3.5 rounded border-zinc-300 text-blue-600"
          />
          Transparent background (PNG / SVG / WebP)
        </label>
      </section>

      {/* Module & Corner Geometry */}
      <section className="space-y-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Geometry & Pattern
        </h3>
        <div>
          <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1.5">
            Dot Style
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {DOT_STYLES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => updateCustomization({ presetId: "custom", dotStyle: st.id })}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  customization.dotStyle === st.id
                    ? "border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                    : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1.5">
              Corner Frame
            </label>
            <div className="flex gap-1">
              {CORNER_SQUARE_STYLES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() =>
                    updateCustomization({ presetId: "custom", cornerSquareStyle: st.id })
                  }
                  className={`flex-1 rounded-lg border py-1.5 text-[11px] font-medium transition-colors ${
                    customization.cornerSquareStyle === st.id
                      ? "border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                      : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs text-zinc-600 dark:text-zinc-400 mb-1.5">
              Corner Center
            </label>
            <div className="flex gap-1">
              {CORNER_DOT_STYLES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() =>
                    updateCustomization({ presetId: "custom", cornerDotStyle: st.id })
                  }
                  className={`flex-1 rounded-lg border py-1.5 text-[11px] font-medium transition-colors ${
                    customization.cornerDotStyle === st.id
                      ? "border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                      : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Logo Integration */}
      <section className="space-y-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Center Logo
        </h3>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/svg+xml,image/webp"
          onChange={handleLogoUpload}
          className="hidden"
        />
        {!customization.logoDataUrl ? (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 py-3 px-4 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            <ImagePlus className="h-4 w-4" />
            Upload Logo (PNG, SVG, JPG)
          </button>
        ) : (
          <div className="space-y-3 rounded-xl border border-zinc-200 dark:border-zinc-800 p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={customization.logoDataUrl}
                  alt="Uploaded QR logo"
                  className="h-9 w-9 rounded-lg object-contain border border-zinc-200 dark:border-zinc-700 bg-white p-1"
                />
                <span className="text-xs font-medium">Logo Active</span>
              </div>
              <button
                type="button"
                onClick={() => updateCustomization({ logoDataUrl: undefined })}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-red-600 hover:bg-red-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="flex justify-between text-[11px] text-zinc-500 mb-1">
                  <span>Logo Size</span>
                  <span>{Math.round(customization.logoSize * 100)}%</span>
                </label>
                <input
                  type="range"
                  min={0.15}
                  max={0.42}
                  step={0.01}
                  value={customization.logoSize}
                  onChange={(e) =>
                    updateCustomization({ logoSize: parseFloat(e.target.value) })
                  }
                  className="w-full accent-blue-600"
                />
              </div>
              <div>
                <label className="flex justify-between text-[11px] text-zinc-500 mb-1">
                  <span>Padding</span>
                  <span>{customization.logoMargin}px</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={16}
                  step={1}
                  value={customization.logoMargin}
                  onChange={(e) =>
                    updateCustomization({ logoMargin: parseInt(e.target.value, 10) })
                  }
                  className="w-full accent-blue-600"
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Frames */}
      <section className="space-y-3 pt-2 border-t border-zinc-200 dark:border-zinc-800">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Callout Frame
        </h3>
        <div className="grid grid-cols-3 gap-1.5">
          {FRAME_OPTIONS.map((frame) => (
            <button
              key={frame.id}
              type="button"
              onClick={() =>
                updateCustomization({
                  frameStyle: frame.id,
                  frameText:
                    frame.id === "custom"
                      ? customization.frameText || "SCAN ME"
                      : frame.defaultText,
                })
              }
              className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                customization.frameStyle === frame.id
                  ? "border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                  : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              }`}
            >
              {frame.label}
            </button>
          ))}
        </div>
        {customization.frameStyle !== "none" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            <div className="sm:col-span-2">
              <label className="block text-[11px] text-zinc-500 mb-1">Frame Caption</label>
              <input
                type="text"
                maxLength={28}
                value={customization.frameText}
                onChange={(e) => updateCustomization({ frameText: e.target.value })}
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-500 mb-1">Frame Color</label>
              <div className="flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 px-2 py-1 bg-white dark:bg-zinc-900">
                <input
                  type="color"
                  value={customization.frameColor}
                  onChange={(e) => updateCustomization({ frameColor: e.target.value })}
                  className="h-5 w-5 rounded cursor-pointer border-0 bg-transparent p-0"
                />
                <span className="text-[11px] font-mono">{customization.frameColor}</span>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
