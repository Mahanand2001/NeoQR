# QR Studio

**Anything In. One Scan Away.**

A local-first, privacy-focused, offline-capable Universal QR Code Generator, Customization Studio, Scanner, and Bulk Processor built with Next.js (App Router), TypeScript, and Tailwind CSS.

> **Privacy Guarantee:** Your QR codes are generated directly on your device. Your input data stays local unless you explicitly choose an online file-hosting feature.

---

## Features

### Universal QR Code Generator
Generate standards-compliant QR codes across **10 categories**:
- **URL & Web**: Websites, landing pages, YouTube videos, Google Reviews, app store links, custom URIs.
- **Wi-Fi**: `WIFI:` payloads supporting WPA/WPA2/WPA3, WEP, Open networks, and hidden SSIDs.
- **Contact (vCard 3.0)**: Personal and business contact cards (name, phone, email, organization, title, website, address).
- **Text & Notes**: Plain text, long text with live byte-capacity meter, and product info.
- **Communication**: Phone (`tel:`), SMS (`SMSTO:`), WhatsApp (`wa.me`), Email (`mailto:`), Telegram, and Skype.
- **Payments**: Standard UPI payment URIs (`upi://pay`), PayPal.me, and checkout links.
- **Social Media**: Instagram, LinkedIn, X, YouTube, GitHub, TikTok, Facebook, Pinterest, and Snapchat.
- **Location & Maps**: Street addresses, GPS coordinates, and Google Maps links.
- **Events & Calendar**: iCalendar (`VCALENDAR` / `VEVENT`) payloads.
- **Documents & Files**: Public file-sharing URLs and an integration point for optional storage backends.

### Customization Studio & Live Validation
- **9 Curated Presets**: Minimal Black, Classic White, Electric Blue, Midnight, Neon, Corporate, Elegant Gold, Gradient, and Monochrome.
- **Full Styling**: Custom foreground/background colors, transparent backgrounds, linear/radial gradients, 6 dot styles, corner styles, center logo upload with automatic error-correction boosting, and callout frames.
- **Real-Time Scannability Checks**: Live QR version, module grid size, byte utilization, WCAG contrast ratio calculation, and readability warnings.
- **Preview Modes**: Standard, Mobile mockup, and A4 Print preview with zoom and light/dark stage toggles.

### Export, Scanner, Bulk & Local History
- **Multi-Format Export**: High-resolution **PNG**, **SVG**, **JPEG**, **WebP**, and **A4 PDF** (`512px`–`4096px`), plus clipboard image copy and Web Share API integration.
- **QR Scanner (`/scan`)**: Real-time camera scanning and screenshot/image upload powered by `jsQR`, with a strict security gate that blocks dangerous URI schemes (`javascript:`, `data:`, `vbscript:`) and requires confirmation before opening external links.
- **Bulk Generator (`/bulk`)**: Client-side CSV & Excel (`.xlsx`, `.xls`) parsing, column mapping, duplicate/error detection, and one-click ZIP archive download.
- **My QR Codes (`/history`)**: Persistent local storage in **IndexedDB** with collections/folders, search, duplicate, rename, edit, and clear-storage controls.

### PWA & Future Mobile Readiness
- **Installable PWA**: Configured with `public/manifest.json`, service worker (`public/sw.js`), offline fallback (`public/offline.html`), and install prompt.
- **Capacitor-Compatible Architecture**: Browser/device APIs (camera, clipboard, filesystem, share, storage) are isolated in `lib/platform/` and `capacitor.config.ts` is preconfigured for future Android/iOS packaging.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router) & React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 & Lucide React
- **State**: Zustand
- **QR Engine**: `qr-code-styling`, `qrcode`, `jsqr`
- **Exports & Parsing**: `jspdf`, `jszip`, `papaparse`, `xlsx`
- **Storage**: `idb` (IndexedDB) & `localStorage`
- **Testing**: Vitest

---

## Project Structure

```text
neoqr/
├── app/
│   ├── page.tsx            # Home / Dashboard workspace
│   ├── create/             # Dedicated QR creation view
│   ├── customize/          # Dedicated customization studio
│   ├── scan/               # Camera & image QR scanner
│   ├── bulk/               # CSV/Excel bulk QR generator & ZIP export
│   ├── history/            # IndexedDB saved QR codes & collections
│   ├── templates/          # Ready-to-use templates & architecture matrix
│   ├── about/              # Platform & architecture overview
│   └── privacy/            # Local-first privacy policy
├── components/
│   ├── app-shell.tsx       # Responsive sidebar & mobile bottom navigation
│   ├── pwa-install.tsx     # Service worker registration & install button
│   ├── theme-provider.tsx  # Light / Dark / System theme switcher
│   └── qr/                 # Workspace, dynamic forms, customizer & preview
├── lib/
│   ├── qr/                 # Encoders, categories, presets, validator, renderer
│   ├── platform/           # Capacitor-ready abstractions (camera, storage, etc.)
│   └── store/              # Zustand state & toast notifications
├── public/
│   ├── manifest.json       # PWA manifest
│   ├── sw.js               # Offline caching service worker
│   ├── offline.html        # Offline fallback page
│   └── icons/              # App icons
└── capacitor.config.ts     # Capacitor configuration
```

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

```bash
npm run dev     # Start Next.js development server
npm test        # Run Vitest unit & round-trip QR tests
npm run build   # Build optimized production bundle
npm run start   # Serve production build
npm run lint    # Run ESLint
```

---

## Future Native Mobile Packaging (Capacitor)

`capacitor.config.ts` is preconfigured with `webDir: "out"`. When ready to package for iOS or Android:

1. Enable static export (`output: "export"`) in `next.config.ts`.
2. Build the web bundle: `npm run build`.
3. Add native platforms: `npx cap add android` / `npx cap add ios`.
4. Sync assets: `npx cap sync`.
