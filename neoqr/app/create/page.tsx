import type { Metadata } from "next";
import { QRWorkspace } from "@/components/qr/qr-workspace";

export const metadata: Metadata = {
  title: "Create QR Code — QR Studio",
  description:
    "Generate QR codes for URLs, Wi-Fi, vCard contacts, UPI payments, events, social profiles, and documents locally in your browser.",
};

export default function CreatePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Create QR Code</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Select any category, enter your data, and preview your scannable QR code in real time.
        </p>
      </div>
      <QRWorkspace initialTab="content" />
    </div>
  );
}
