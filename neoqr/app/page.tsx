"use client";

import Link from "next/link";
import {
  Contact,
  CreditCard,
  FileText,
  Globe,
  Layers,
  MessageSquare,
  ScanLine,
  Share2,
  ShieldCheck,
  Wifi,
} from "lucide-react";
import { QRWorkspace } from "@/components/qr/qr-workspace";
import { useQRStore } from "@/lib/store/qr-store";
import type { QRCategoryId, QRSubTypeId } from "@/lib/qr/types";

const QUICK_STARTS: {
  label: string;
  category: QRCategoryId;
  subType: QRSubTypeId;
  sampleName: string;
  sampleData: Record<string, unknown>;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    label: "Website URL",
    category: "url",
    subType: "website",
    sampleName: "Website Link",
    sampleData: { url: "https://qrstudio.app" },
    icon: Globe,
  },
  {
    label: "Wi-Fi Login",
    category: "wifi",
    subType: "wifi-network",
    sampleName: "Guest Wi-Fi",
    sampleData: { ssid: "Studio_Guest", security: "WPA", password: "password123", hidden: false },
    icon: Wifi,
  },
  {
    label: "Contact vCard",
    category: "contact",
    subType: "business-vcard",
    sampleName: "Alex Rivera Card",
    sampleData: {
      firstName: "Alex",
      lastName: "Rivera",
      phone: "+1 415 555 0199",
      email: "alex@studio.dev",
      org: "QR Studio",
      title: "Product Lead",
    },
    icon: Contact,
  },
  {
    label: "UPI Payment",
    category: "payment",
    subType: "upi",
    sampleName: "Store UPI",
    sampleData: { upiId: "store@upi", merchantName: "QR Studio Store", amount: "" },
    icon: CreditCard,
  },
  {
    label: "WhatsApp",
    category: "communication",
    subType: "whatsapp",
    sampleName: "WhatsApp Support",
    sampleData: { phone: "+14155550199", message: "Hi! I have a question." },
    icon: MessageSquare,
  },
  {
    label: "Instagram",
    category: "social",
    subType: "instagram",
    sampleName: "Instagram Profile",
    sampleData: { handle: "@qrstudio" },
    icon: Share2,
  },
  {
    label: "Plain Text",
    category: "text",
    subType: "plain-text",
    sampleName: "Quick Note",
    sampleData: { text: "Anything In. One Scan Away." },
    icon: FileText,
  },
];

export default function HomePage() {
  const { loadTemplate } = useQRStore();

  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-2">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-600 dark:text-blue-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>100% Client-Side • Offline Ready • Zero Sign-Up</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Create a QR Code for Absolutely Anything.
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Turn links, text, contact details, Wi-Fi credentials, documents, and more into
            beautiful, scannable QR codes in seconds.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/scan"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 py-2 text-xs font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
          >
            <ScanLine className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            Scan QR
          </Link>
          <Link
            href="/bulk"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 py-2 text-xs font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
          >
            <Layers className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            Bulk CSV/Excel
          </Link>
        </div>
      </section>

      {/* Quick Start */}
      <section aria-label="Quick start QR types" className="space-y-2.5">
        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Quick Start
        </p>
        <div className="flex flex-wrap gap-2">
          {QUICK_STARTS.map((qs) => {
            const Icon = qs.icon;
            return (
              <button
                key={qs.subType}
                type="button"
                onClick={() =>
                  loadTemplate({
                    name: qs.sampleName,
                    category: qs.category,
                    subType: qs.subType,
                    formData: qs.sampleData,
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] px-3 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-blue-500/50 hover:text-blue-600 dark:hover:text-blue-400 transition-colors shadow-2xs"
              >
                <Icon className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                <span>{qs.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Two-Panel Workspace */}
      <QRWorkspace initialTab="content" />

      {/* Local-First Privacy Footer */}
      <footer className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-400">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
          <p>
            Your QR codes are generated directly on your device. Your input data stays local
            unless you explicitly choose an online file-hosting feature.
          </p>
        </div>
        <Link
          href="/privacy"
          className="text-blue-600 dark:text-blue-400 font-medium hover:underline shrink-0"
        >
          Privacy Policy →
        </Link>
      </footer>
    </div>
  );
}
