"use client";

import { useState } from "react";
import {
  Calendar,
  Contact,
  CreditCard,
  FileText,
  FolderOpen,
  Globe,
  MapPin,
  MessageSquare,
  Palette,
  Share2,
  SlidersHorizontal,
  Wifi,
} from "lucide-react";
import { QR_CATEGORIES, getCategoryById } from "@/lib/qr/categories";
import type { QRCategoryId, QRSubTypeId } from "@/lib/qr/types";
import { useQRStore } from "@/lib/store/qr-store";
import { DynamicInputForm } from "./dynamic-input-form";
import { CustomizationPanel } from "./customization-panel";
import { LivePreviewPanel } from "./live-preview-panel";

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Globe,
  Wifi,
  Contact,
  FileText,
  MessageSquare,
  CreditCard,
  Share2,
  MapPin,
  Calendar,
  FolderOpen,
};

export function QRWorkspace({
  initialTab = "content",
}: {
  initialTab?: "content" | "customize";
}) {
  const { category, subType, name, setCategory, setSubType, setName } = useQRStore();
  const [leftTab, setLeftTab] = useState<"content" | "customize">(initialTab);
  const activeCategory = getCategoryById(category);

  const handleSelectCategory = (catId: QRCategoryId, defaultSub: QRSubTypeId) => {
    setCategory(catId, defaultSub);
    setLeftTab("content");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT PANEL */}
      <div className="lg:col-span-7 space-y-5">
        {/* Category Selector */}
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              1. Choose QR Type
            </h2>
            <span className="text-[11px] text-zinc-400">
              {QR_CATEGORIES.length} Categories
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {QR_CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.iconName] ?? Globe;
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id, cat.subTypes[0].id)}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-2.5 text-center transition-all ${
                    active
                      ? "border-blue-500 bg-blue-600/10 text-blue-600 dark:text-blue-400 shadow-xs"
                      : "border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900/70 hover:text-zinc-900 dark:hover:text-zinc-100"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="text-xs font-medium leading-tight">{cat.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {/* Sub-types if category has >1 */}
          {activeCategory.subTypes.length > 1 && (
            <div className="mt-3 pt-3 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap gap-1.5">
              {activeCategory.subTypes.map((st) => {
                const active = subType === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSubType(st.id)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                        : "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                    }`}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Content / Customize Tabbed Card */}
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] shadow-sm overflow-hidden">
          <div className="flex border-b border-zinc-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setLeftTab("content")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-semibold border-b-2 transition-colors ${
                leftTab === "content"
                  ? "border-blue-600 text-blue-600 dark:text-blue-400"
                  : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              2. Content & Data
            </button>
            <button
              type="button"
              onClick={() => setLeftTab("customize")}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-semibold border-b-2 transition-colors ${
                leftTab === "customize"
                  ? "border-blue-600 text-blue-600 dark:text-blue-400"
                  : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              <Palette className="h-3.5 w-3.5" />
              3. Customize Design
            </button>
          </div>

          <div className="p-5">
            {leftTab === "content" ? (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="qr-label-name"
                    className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
                  >
                    QR Title / Label (for exports & saved history)
                  </label>
                  <input
                    id="qr-label-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="My QR Code"
                    className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 px-3.5 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
                  />
                </div>
                <DynamicInputForm />
              </div>
            ) : (
              <CustomizationPanel />
            )}
          </div>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="lg:col-span-5 lg:sticky lg:top-6">
        <LivePreviewPanel />
      </div>
    </div>
  );
}
