/**
 * Platform-agnostic Clipboard abstraction.
 * Web uses navigator.clipboard; Capacitor can swap in @capacitor/clipboard.
 */
export async function copyTextToClipboard(text: string): Promise<{ ok: boolean; error?: string }> {
  if (typeof navigator === "undefined" || !navigator.clipboard) {
    return { ok: false, error: "Clipboard API is not available in this environment." };
  }
  try {
    await navigator.clipboard.writeText(text);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to copy text to clipboard.",
    };
  }
}

export async function copyImageBlobToClipboard(
  blob: Blob
): Promise<{ ok: boolean; error?: string }> {
  if (
    typeof navigator === "undefined" ||
    !navigator.clipboard ||
    typeof ClipboardItem === "undefined"
  ) {
    return {
      ok: false,
      error: "Copying images to clipboard is not supported in this browser. Try downloading PNG instead.",
    };
  }
  try {
    const item = new ClipboardItem({ [blob.type || "image/png"]: blob });
    await navigator.clipboard.write([item]);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Browser blocked image clipboard write. Try downloading PNG instead.",
    };
  }
}
