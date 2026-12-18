"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FolderHeart,
  Home,
  Info,
  Layers,
  LayoutTemplate,
  Monitor,
  Moon,
  Palette,
  PlusSquare,
  QrCode,
  ScanLine,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { useTheme } from "./theme-provider";
import { PWAInstallButton } from "./pwa-install";

const PRIMARY_NAV = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/create", label: "Create QR", icon: PlusSquare },
  { href: "/customize", label: "Customize", icon: Palette },
  { href: "/scan", label: "Scanner", icon: ScanLine },
  { href: "/bulk", label: "Bulk Generator", icon: Layers },
  { href: "/history", label: "My QR Codes", icon: FolderHeart },
  { href: "/templates", label: "Templates", icon: LayoutTemplate },
];

const SECONDARY_NAV = [
  { href: "/about", label: "About", icon: Info },
  { href: "/privacy", label: "Privacy Policy", icon: ShieldCheck },
];

const MOBILE_BOTTOM_NAV = [
  { href: "/", label: "Home", icon: Home },
  { href: "/create", label: "Create", icon: PlusSquare },
  { href: "/scan", label: "Scan", icon: ScanLine },
  { href: "/bulk", label: "Bulk", icon: Layers },
  { href: "/history", label: "Saved", icon: FolderHeart },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();

  const cycleTheme = () => {
    const next = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
    setTheme(next);
  };

  const ThemeIcon = theme === "light" ? Sun : theme === "dark" ? Moon : Monitor;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[var(--background)] text-[var(--foreground)]">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-zinc-200 dark:border-zinc-800/80 bg-white dark:bg-[#0d0d10] z-30">
        <div className="flex items-center gap-3 px-5 h-16 border-b border-zinc-200 dark:border-zinc-800/80">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm">
            <QrCode className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <span className="block text-sm font-semibold tracking-tight">QR Studio</span>
            <span className="block text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
              Anything In. One Scan Away.
            </span>
          </div>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Workspace
          </p>
          {PRIMARY_NAV.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-100"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <div className="pt-4 mt-4 border-t border-zinc-200 dark:border-zinc-800/80 space-y-1">
            <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Platform
            </p>
            {SECONDARY_NAV.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400"
                      : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-100"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="p-3 border-t border-zinc-200 dark:border-zinc-800/80 space-y-2.5">
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Local-First Privacy</span>
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
              Your QR codes are generated directly on your device. No account required.
            </p>
          </div>
          <div className="flex items-center justify-between gap-2 px-1">
            <button
              type="button"
              onClick={cycleTheme}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 px-2.5 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
              title={`Theme: ${theme}`}
            >
              <ThemeIcon className="h-3.5 w-3.5" />
              <span className="capitalize">{theme}</span>
            </button>
            <PWAInstallButton compact />
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-30 flex items-center justify-between h-14 px-4 border-b border-zinc-200 dark:border-zinc-800 bg-white/90 dark:bg-[#0d0d10]/90 backdrop-blur-md">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
            <QrCode className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight">QR Studio</span>
        </Link>
        <div className="flex items-center gap-2">
          <PWAInstallButton compact />
          <Link
            href="/customize"
            aria-label="Customize QR"
            className="p-2 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <Palette className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={cycleTheme}
            aria-label={`Switch theme (current: ${theme})`}
            className="p-2 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <ThemeIcon className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 md:pl-64 pb-20 md:pb-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-[#0d0d10]/95 backdrop-blur-md"
      >
        <div className="grid grid-cols-5 h-16">
          {MOBILE_BOTTOM_NAV.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                  active
                    ? "text-blue-600 dark:text-blue-400"
                    : "text-zinc-500 dark:text-zinc-400"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
