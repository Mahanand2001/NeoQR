/**
 * Platform-agnostic Share abstraction.
 * Web uses navigator.share; Capacitor can swap in @capacitor/share.
 */
export async function shareQRCode(options: {
  title: string;
  text: string;
  blob?: Blob;
  fileName?: string;
}): Promise<{ ok: boolean; error?: string }> {
  if (typeof navigator === "undefined" || !navigator.share) {
    return {
      ok: false,
      error: "Web Share API is not supported on this browser or device. Use Download or Copy instead.",
    };
  }

  try {
    if (options.blob && navigator.canShare) {
      const file = new File([options.blob], options.fileName ?? "qr-studio.png", {
        type: options.blob.type || "image/png",
      });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: options.title,
          text: options.text,
          files: [file],
        });
        return { ok: true };
      }
    }

    await navigator.share({
      title: options.title,
      text: options.text,
    });
    return { ok: true };
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return { ok: false, error: "Share cancelled." };
    }
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to share QR code.",
    };
  }
}
