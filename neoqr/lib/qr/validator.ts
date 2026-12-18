import QRCode from "qrcode";
import type { ErrorCorrectionLevel, QRCustomization, QRValidationResult } from "./types";

// Approximate byte capacities at Version 40 for each EC level
const MAX_CAPACITY_BYTES: Record<ErrorCorrectionLevel, number> = {
  L: 2953,
  M: 2331,
  Q: 1663,
  H: 1273,
};

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return [r, g, b];
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return [r, g, b];
  }
  return null;
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function computeContrastRatio(fgHex: string, bgHex: string): number {
  const fg = hexToRgb(fgHex);
  const bg = hexToRgb(bgHex);
  if (!fg || !bg) return 21;
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export function validateQRConfiguration(
  payload: string,
  customization: QRCustomization
): QRValidationResult {
  const byteLength = new TextEncoder().encode(payload).length;
  const ec = customization.errorCorrectionLevel;
  const maxCapacityBytes = MAX_CAPACITY_BYTES[ec];
  const warnings: QRValidationResult["warnings"] = [];

  const fgColor = customization.gradient.enabled
    ? customization.gradient.color1
    : customization.foregroundColor;
  const bgColor = customization.transparentBg ? "#ffffff" : customization.backgroundColor;
  const contrastRatio = computeContrastRatio(fgColor, bgColor);

  if (!payload.trim()) {
    return {
      isValid: false,
      version: null,
      moduleCount: null,
      byteLength: 0,
      maxCapacityBytes,
      utilizationPercent: 0,
      contrastRatio,
      warnings: [
        {
          id: "empty",
          severity: "info",
          message: "Enter content to generate a scannable QR code.",
        },
      ],
    };
  }

  let version: number | null = null;
  let moduleCount: number | null = null;
  let isValid = true;

  try {
    const qr = QRCode.create(payload, { errorCorrectionLevel: ec });
    version = qr.version;
    moduleCount = qr.modules.size;
  } catch {
    isValid = false;
    warnings.push({
      id: "capacity-exceeded",
      severity: "error",
      message: `Content (${byteLength} bytes) exceeds maximum QR capacity for Error Correction ${ec} (${maxCapacityBytes} bytes). Shorten the text or lower Error Correction to L.`,
    });
  }

  const utilizationPercent = Math.min(
    100,
    Math.round((byteLength / maxCapacityBytes) * 100)
  );

  if (isValid && byteLength > 800) {
    warnings.push({
      id: "dense-qr",
      severity: "warning",
      message: `High data density (${byteLength} bytes, Version ${version}). Dense QR codes require larger print sizes and steady camera focus.`,
    });
  }

  if (contrastRatio < 3.0) {
    warnings.push({
      id: "low-contrast",
      severity: "error",
      message: `Low contrast ratio (${contrastRatio}:1). Most QR scanners require at least 3:1 contrast between modules and background.`,
    });
  } else if (contrastRatio < 4.5) {
    warnings.push({
      id: "moderate-contrast",
      severity: "warning",
      message: `Moderate contrast (${contrastRatio}:1). Consider darker modules or a lighter background for reliable scanning in dim light.`,
    });
  }

  if (customization.transparentBg) {
    warnings.push({
      id: "transparent-bg",
      severity: "info",
      message: "Transparent background enabled. Ensure the surface you place this QR code on provides strong contrast.",
    });
  }

  if (customization.logoDataUrl) {
    if (ec === "L" || ec === "M") {
      warnings.push({
        id: "logo-ec",
        severity: "warning",
        message: "A center logo covers QR modules. Switch Error Correction to Q or H for reliable scanning.",
      });
    }
    if (customization.logoSize > 0.36) {
      warnings.push({
        id: "logo-size",
        severity: "warning",
        message: "Logo size is large (>36%). Reduce logo size if scanners struggle to read the code.",
      });
    }
  }

  return {
    isValid,
    version,
    moduleCount,
    byteLength,
    maxCapacityBytes,
    utilizationPercent,
    contrastRatio,
    warnings,
  };
}

export interface ScannedPayloadAnalysis {
  raw: string;
  kind: "url" | "wifi" | "vcard" | "upi" | "email" | "phone" | "sms" | "ical" | "text";
  summary: string;
  urlDetails?: {
    fullUrl: string;
    domain: string;
    protocol: string;
    isSuspicious: boolean;
    warnings: string[];
  };
  wifiDetails?: {
    ssid: string;
    security: string;
    password: string;
    hidden: boolean;
  };
  parsedFields?: Record<string, string>;
}

const DANGEROUS_SCHEMES = ["javascript:", "data:", "vbscript:", "file:", "blob:"];

export function analyzeScannedPayload(raw: string): ScannedPayloadAnalysis {
  const trimmed = raw.trim();
  const lower = trimmed.toLowerCase();

  // Check dangerous schemes first
  for (const scheme of DANGEROUS_SCHEMES) {
    if (lower.startsWith(scheme)) {
      return {
        raw: trimmed,
        kind: "url",
        summary: `Blocked dangerous URI scheme (${scheme})`,
        urlDetails: {
          fullUrl: trimmed,
          domain: "Unsafe scheme",
          protocol: scheme.replace(":", ""),
          isSuspicious: true,
          warnings: [
            `This QR code uses the "${scheme}" scheme, which can execute code or access local data. Do not open it.`,
          ],
        },
      };
    }
  }

  // Wi-Fi
  if (trimmed.startsWith("WIFI:")) {
    const getTag = (tag: string) => {
      const match = trimmed.match(new RegExp(`(?:^|;)${tag}:([^;]*)`));
      return match ? match[1].replace(/\\([\\;,:""])/g, "$1") : "";
    };
    const ssid = getTag("S");
    const security = getTag("T") || "nopass";
    const password = getTag("P");
    const hidden = getTag("H").toLowerCase() === "true";
    return {
      raw: trimmed,
      kind: "wifi",
      summary: `Wi-Fi Network: ${ssid || "Unnamed"} (${security})`,
      wifiDetails: { ssid, security, password, hidden },
    };
  }

  // UPI
  if (lower.startsWith("upi://pay")) {
    try {
      const url = new URL(trimmed);
      const pa = url.searchParams.get("pa") ?? "";
      const pn = url.searchParams.get("pn") ?? "";
      const am = url.searchParams.get("am") ?? "";
      const tn = url.searchParams.get("tn") ?? "";
      return {
        raw: trimmed,
        kind: "upi",
        summary: `UPI Payment${pn ? ` to ${pn}` : ""}${am ? ` (₹${am})` : ""}`,
        parsedFields: {
          "UPI ID": pa,
          Merchant: pn || "—",
          Amount: am ? `₹${am}` : "Open amount",
          Note: tn || "—",
        },
      };
    } catch {
      // fall through
    }
  }

  // vCard
  if (trimmed.includes("BEGIN:VCARD")) {
    const fn = trimmed.match(/FN:([^\r\n]+)/)?.[1] ?? "Contact Card";
    const tel = trimmed.match(/TEL[^:]*:([^\r\n]+)/)?.[1] ?? "";
    const email = trimmed.match(/EMAIL[^:]*:([^\r\n]+)/)?.[1] ?? "";
    const org = trimmed.match(/ORG:([^\r\n]+)/)?.[1] ?? "";
    return {
      raw: trimmed,
      kind: "vcard",
      summary: `Contact Card: ${fn}`,
      parsedFields: {
        Name: fn,
        ...(tel ? { Phone: tel } : {}),
        ...(email ? { Email: email } : {}),
        ...(org ? { Organization: org } : {}),
      },
    };
  }

  // iCal
  if (trimmed.includes("BEGIN:VCALENDAR")) {
    const summary = trimmed.match(/SUMMARY:([^\r\n]+)/)?.[1] ?? "Calendar Event";
    const location = trimmed.match(/LOCATION:([^\r\n]+)/)?.[1] ?? "";
    return {
      raw: trimmed,
      kind: "ical",
      summary: `Calendar Event: ${summary}`,
      parsedFields: {
        Event: summary,
        ...(location ? { Location: location } : {}),
      },
    };
  }

  // mailto / tel / sms
  if (lower.startsWith("mailto:")) {
    return {
      raw: trimmed,
      kind: "email",
      summary: `Email: ${trimmed.slice(7).split("?")[0]}`,
    };
  }
  if (lower.startsWith("tel:")) {
    return {
      raw: trimmed,
      kind: "phone",
      summary: `Phone: ${trimmed.slice(4)}`,
    };
  }
  if (lower.startsWith("smsto:") || lower.startsWith("sms:")) {
    return {
      raw: trimmed,
      kind: "sms",
      summary: `SMS: ${trimmed.replace(/^smsto?:/i, "").split(":")[0]}`,
    };
  }

  // HTTP(S) URL
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      const warnings: string[] = [];
      if (parsed.protocol === "http:") {
        warnings.push("Uses unencrypted HTTP instead of HTTPS.");
      }
      if (/^\d{1,3}(\.\d{1,3}){3}$/.test(parsed.hostname)) {
        warnings.push("Destination is a raw IP address rather than a domain name.");
      }
      if (parsed.hostname.includes("xn--")) {
        warnings.push("Domain uses Punycode (IDN) — verify carefully for homograph spoofing.");
      }
      if (parsed.username || parsed.password) {
        warnings.push("URL contains embedded credentials (@), which can obscure the real destination.");
      }
      return {
        raw: trimmed,
        kind: "url",
        summary: `Website: ${parsed.hostname}`,
        urlDetails: {
          fullUrl: trimmed,
          domain: parsed.hostname,
          protocol: parsed.protocol.replace(":", ""),
          isSuspicious: warnings.length > 0,
          warnings,
        },
      };
    } catch {
      // fall through to text
    }
  }

  return {
    raw: trimmed,
    kind: "text",
    summary: trimmed.length > 60 ? `${trimmed.slice(0, 60)}…` : trimmed,
  };
}
