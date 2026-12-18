"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, CloudOff, Lock, Server } from "lucide-react";
import { QR_PRESETS } from "@/lib/qr/presets";
import type { QRCategoryId, QRCustomization, QRSubTypeId } from "@/lib/qr/types";
import { useQRStore } from "@/lib/store/qr-store";

interface TemplateItem {
  id: string;
  title: string;
  description: string;
  category: QRCategoryId;
  subType: QRSubTypeId;
  formData: Record<string, unknown>;
  presetId: string;
  frameStyle?: QRCustomization["frameStyle"];
  frameText?: string;
}

const TEMPLATES: TemplateItem[] = [
  {
    id: "guest-wifi",
    title: "Guest Wi-Fi Card",
    description: "Electric Blue frame ready for reception desks or Airbnbs.",
    category: "wifi",
    subType: "wifi-network",
    formData: { ssid: "Guest_Network", security: "WPA", password: "Welcome2026", hidden: false },
    presetId: "electric-blue",
    frameStyle: "scan-wifi",
    frameText: "SCAN FOR WI-FI",
  },
  {
    id: "exec-vcard",
    title: "Executive vCard",
    description: "Corporate slate business contact card with full details.",
    category: "contact",
    subType: "business-vcard",
    formData: {
      firstName: "Jordan",
      lastName: "Lee",
      org: "Apex Ventures",
      title: "Managing Partner",
      phone: "+1 415 555 0144",
      email: "jordan@apex.vc",
      website: "https://apex.vc",
    },
    presetId: "corporate",
    frameStyle: "scan-me",
    frameText: "SAVE CONTACT",
  },
  {
    id: "upi-checkout",
    title: "UPI Merchant Standee",
    description: "High-contrast UPI payment QR with Scan to Pay callout.",
    category: "payment",
    subType: "upi",
    formData: { upiId: "merchant@upi", merchantName: "Artisan Coffee", note: "Table Order" },
    presetId: "minimal-black",
    frameStyle: "scan-pay",
    frameText: "SCAN TO PAY",
  },
  {
    id: "event-pass",
    title: "Conference Session",
    description: "iCalendar event QR for instant calendar scheduling.",
    category: "event",
    subType: "calendar-event",
    formData: {
      title: "Design Systems Summit",
      startDate: "2026-12-20T10:00",
      endDate: "2026-12-20T12:00",
      location: "Main Auditorium",
      description: "Keynote & Q&A",
    },
    presetId: "gradient",
    frameStyle: "custom",
    frameText: "ADD TO CALENDAR",
  },
  {
    id: "ig-creator",
    title: "Creator Social Drop",
    description: "Neon gradient style for Instagram or TikTok bios.",
    category: "social",
    subType: "instagram",
    formData: { handle: "@qrstudio" },
    presetId: "neon",
    frameStyle: "scan-visit",
    frameText: "FOLLOW US",
  },
];

const BACKEND_FEATURES = [
  {
    title: "Dynamic Short-Link Redirects",
    detail: "Edit destination URLs after printing. Requires a hosted redirect service & database.",
  },
  {
    title: "Scan Analytics & Geolocation",
    detail: "Track scan counts, device types, and timestamps via server-side redirect logging.",
  },
  {
    title: "Password-Protected & Expiring Links",
    detail: "Enforce server-side access gates or TTL expiration before redirecting.",
  },
];

export default function TemplatesPage() {
  const router = useRouter();
  const { loadTemplate } = useQRStore();

  const applyTemplate = (tpl: TemplateItem) => {
    const preset = QR_PRESETS.find((p) => p.id === tpl.presetId);
    loadTemplate({
      name: tpl.title,
      category: tpl.category,
      subType: tpl.subType,
      formData: tpl.formData,
      customization: {
        presetId: tpl.presetId,
        ...(preset?.customization ?? {}),
        frameStyle: tpl.frameStyle ?? "none",
        frameText: tpl.frameText ?? "",
      },
    });
    router.push("/create");
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Templates & Architecture</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Start with a curated, scannable template—all running 100% offline on your device.
        </p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {TEMPLATES.map((tpl) => (
          <div
            key={tpl.id}
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5 flex flex-col justify-between gap-4 shadow-xs"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2.5 py-0.5 text-[11px] font-medium">
                <CheckCircle2 className="h-3 w-3" />
                Works 100% Offline
              </div>
              <h2 className="text-base font-semibold">{tpl.title}</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {tpl.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => applyTemplate(tpl)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition-colors"
            >
              Use Template
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </section>

      {/* Honest separation of Offline vs Backend-Required features */}
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Server className="h-5 w-5 text-zinc-400" />
          <div>
            <h2 className="text-base font-semibold">
              Server-Dependent Capabilities (Not Active in Local-Only Mode)
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              QR Studio never fakes server-side features. The capabilities below require connecting a hosted backend:
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {BACKEND_FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 p-4 space-y-1.5"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                <CloudOff className="h-3.5 w-3.5 text-amber-500" />
                <span>{f.title}</span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {f.detail}
              </p>
              <span className="inline-flex items-center gap-1 text-[10px] font-mono text-zinc-400 pt-1">
                <Lock className="h-3 w-3" /> Requires Backend Adapter
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
