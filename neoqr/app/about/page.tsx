import type { Metadata } from "next";
import { Cpu, Layers, ShieldCheck, Smartphone } from "lucide-react";

export const metadata: Metadata = {
  title: "About — QR Studio",
  description:
    "Learn about QR Studio's local-first architecture, offline PWA capabilities, and Capacitor readiness for iOS & Android.",
};

export default function AboutPage() {
  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">About QR Studio</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5">
          Anything In. One Scan Away. Built as a privacy-first, offline-capable universal QR platform.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5 space-y-2">
          <Cpu className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-sm font-semibold">100% Client-Side Engine</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Every QR matrix, vCard, Wi-Fi payload, UPI URI, iCalendar event, and bulk ZIP export is
            computed locally in your browser without server roundtrips.
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5 space-y-2">
          <Smartphone className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-sm font-semibold">Installable PWA & Capacitor Ready</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Install QR Studio directly to your home screen as a standalone Progressive Web App.
            Platform APIs (camera, clipboard, filesystem, share, storage) are cleanly abstracted in{" "}
            <code className="font-mono">lib/platform/</code> for future{" "}
            <code className="font-mono">npx cap add android</code> /{" "}
            <code className="font-mono">ios</code> packaging.
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5 space-y-2">
          <ShieldCheck className="h-5 w-5 text-emerald-500" />
          <h2 className="text-sm font-semibold">Scanner Safety Gate</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Scanned QR codes are never executed automatically. URLs display their full destination
            domain, protocol warnings, and require explicit confirmation.
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-5 space-y-2">
          <Layers className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-sm font-semibold">Multi-Format Export</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Export crisp vector SVGs, high-DPI PNGs, JPEGs, WebPs, or print-ready A4 PDFs with
            optional callout frames and center logos.
          </p>
        </div>
      </div>
    </div>
  );
}
