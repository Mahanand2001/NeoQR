import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy — QR Studio",
  description:
    "QR Studio processes all QR generation, scanning, and bulk exports locally on your device.",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Privacy Policy</h1>
          <p className="text-xs text-zinc-500">Local-First Architecture • Zero Tracking</p>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-6 space-y-5 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
        <p className="font-medium text-zinc-900 dark:text-zinc-100">
          &ldquo;Your QR codes are generated directly on your device. Your input data stays local
          unless you explicitly choose an online file-hosting feature.&rdquo;
        </p>

        <section className="space-y-1.5">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            1. Local QR Generation & Scanning
          </h2>
          <p className="text-xs leading-relaxed">
            All QR code encoding, customization, image/PDF rendering, bulk CSV/Excel parsing, and
            camera/image QR decoding happen entirely inside your browser. Sensitive inputs such as
            Wi-Fi passwords, vCard contacts, and UPI IDs are never transmitted to any QR Studio
            server.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            2. Local Storage & IndexedDB
          </h2>
          <p className="text-xs leading-relaxed">
            Saved QR codes and collections are stored locally in your browser&apos;s IndexedDB, and
            lightweight UI preferences (such as theme) are stored in LocalStorage. You can delete
            individual items or clear all local data at any time from the My QR Codes page.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            3. Camera Permissions
          </h2>
          <p className="text-xs leading-relaxed">
            Camera access is requested only when you click &ldquo;Start Camera&rdquo; on the QR
            Scanner page. Video frames are analyzed in memory on your device and are never recorded
            or uploaded.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            4. No Mandatory Accounts or Analytics
          </h2>
          <p className="text-xs leading-relaxed">
            QR Studio does not require registration and does not embed third-party ad trackers.
          </p>
        </section>
      </div>
    </div>
  );
}
