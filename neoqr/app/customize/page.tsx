import type { Metadata } from "next";
import { QRWorkspace } from "@/components/qr/qr-workspace";

export const metadata: Metadata = {
  title: "Customize QR Code — QR Studio",
  description:
    "Style your QR code with custom colors, gradients, dot shapes, center logos, callout frames, and scannability validation.",
};

export default function CustomizePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Customization Studio</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Personalize colors, module geometry, center logos, and frames with live contrast & scannability checks.
        </p>
      </div>
      <QRWorkspace initialTab="customize" />
    </div>
  );
}
