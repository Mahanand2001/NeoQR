import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { AppShell } from "@/components/app-shell";
import { ToastContainer } from "@/components/toast-container";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: "QR Studio — Universal QR Code Generator & Scanner",
    template: "%s | QR Studio",
  },
  description:
    "Anything In. One Scan Away. Free QR Code Generator, WiFi QR Code Generator, vCard Maker, Bulk QR Code Generator, and Privacy-First QR Code Scanner.",
  keywords: [
    "Free QR Code Generator",
    "QR Code Maker",
    "WiFi QR Code Generator",
    "Text to QR Code",
    "URL to QR Code",
    "QR Code Scanner",
    "Custom QR Code Generator",
    "Bulk QR Code Generator",
  ],
  manifest: "/manifest.json",
  icons: {
    icon: "/icons/icon.svg",
    apple: "/icons/icon.svg",
  },
  openGraph: {
    title: "QR Studio — Universal QR Code Generator & Scanner",
    description:
      "Turn links, text, contact details, Wi-Fi credentials, documents, and more into beautiful, scannable QR codes in seconds.",
    type: "website",
    siteName: "QR Studio",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <AppShell>{children}</AppShell>
          <ToastContainer />
        </ThemeProvider>
      </body>
    </html>
  );
}
