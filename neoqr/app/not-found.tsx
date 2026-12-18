import Link from "next/link";
import { Home, QrCode } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] p-8 text-center space-y-4 shadow-sm">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
          <QrCode className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-mono font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            404 — Page Not Found
          </p>
          <h1 className="text-xl font-bold tracking-tight">Route not found</h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            The QR Studio page you requested doesn&apos;t exist or was moved.
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors"
        >
          <Home className="h-4 w-4" />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
