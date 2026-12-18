import { describe, expect, it } from "vitest";
import QRCode from "qrcode";
import jsQR from "jsqr";
import { encodeQRPayload, encodeSocialUrl, normalizeUrl } from "../encoders";
import { DEFAULT_CUSTOMIZATION } from "../presets";
import { analyzeScannedPayload, computeContrastRatio, validateQRConfiguration } from "../validator";

describe("QR Payload Encoders", () => {
  it("normalizes web URLs missing a scheme", () => {
    expect(normalizeUrl("qrstudio.app")).toBe("https://qrstudio.app");
    expect(normalizeUrl("http://localhost:3000")).toBe("http://localhost:3000");
  });

  it("encodes Wi-Fi payloads with proper escaping and hidden flag", () => {
    const payload = encodeQRPayload("wifi-network", {
      ssid: "Cafe;Guest:1",
      security: "WPA",
      password: "pass\\word",
      hidden: true,
    });
    expect(payload).toBe("WIFI:T:WPA;S:Cafe\\;Guest\\:1;P:pass\\\\word;H:true;;");
  });

  it("encodes open Wi-Fi networks without password", () => {
    const payload = encodeQRPayload("wifi-network", {
      ssid: "PublicNet",
      security: "nopass",
      password: "ignored",
      hidden: false,
    });
    expect(payload).toBe("WIFI:T:nopass;S:PublicNet;;");
  });

  it("encodes standards-compliant vCard 3.0", () => {
    const payload = encodeQRPayload("business-vcard", {
      firstName: "Alex",
      lastName: "Rivera",
      org: "QR Studio, Inc.",
      title: "Engineer",
      phone: "+14155550199",
      email: "alex@qrstudio.app",
      website: "qrstudio.app",
    });
    expect(payload).toContain("BEGIN:VCARD");
    expect(payload).toContain("VERSION:3.0");
    expect(payload).toContain("FN:Alex Rivera");
    expect(payload).toContain("ORG:QR Studio\\, Inc.");
    expect(payload).toContain("URL:https://qrstudio.app");
    expect(payload).toContain("END:VCARD");
  });

  it("encodes UPI payment URIs accurately", () => {
    const payload = encodeQRPayload("upi", {
      upiId: "merchant@upi",
      merchantName: "QR Studio",
      amount: "250",
      note: "Coffee",
    });
    expect(payload.startsWith("upi://pay?")).toBe(true);
    const parsed = new URL(payload);
    expect(parsed.searchParams.get("pa")).toBe("merchant@upi");
    expect(parsed.searchParams.get("pn")).toBe("QR Studio");
    expect(parsed.searchParams.get("am")).toBe("250");
    expect(parsed.searchParams.get("cu")).toBe("INR");
    expect(parsed.searchParams.get("tn")).toBe("Coffee");
  });

  it("encodes iCalendar events", () => {
    const payload = encodeQRPayload("calendar-event", {
      title: "Launch Day",
      startDate: "2026-12-20T09:30",
      endDate: "2026-12-20T11:00",
      location: "Hall A",
    });
    expect(payload).toContain("BEGIN:VCALENDAR");
    expect(payload).toContain("BEGIN:VEVENT");
    expect(payload).toContain("SUMMARY:Launch Day");
    expect(payload).toContain("DTSTART:20261220T093000");
    expect(payload).toContain("DTEND:20261220T110000");
  });

  it("encodes social handles and preserves full URLs", () => {
    expect(encodeSocialUrl("github", "@octocat")).toBe("https://github.com/octocat");
    expect(encodeSocialUrl("instagram", "https://instagram.com/custom")).toBe(
      "https://instagram.com/custom"
    );
  });
});

describe("QR Validation & Scannability", () => {
  it("computes contrast ratio and flags low contrast", () => {
    expect(computeContrastRatio("#000000", "#ffffff")).toBe(21);
    const result = validateQRConfiguration("https://qrstudio.app", {
      ...DEFAULT_CUSTOMIZATION,
      foregroundColor: "#cccccc",
      backgroundColor: "#ffffff",
    });
    expect(result.isValid).toBe(true);
    expect(result.warnings.some((w) => w.id === "low-contrast")).toBe(true);
  });

  it("warns when a logo is used with low error correction", () => {
    const result = validateQRConfiguration("https://qrstudio.app", {
      ...DEFAULT_CUSTOMIZATION,
      logoDataUrl: "data:image/png;base64,iVBORw0KGgo=",
      errorCorrectionLevel: "L",
    });
    expect(result.warnings.some((w) => w.id === "logo-ec")).toBe(true);
  });

  it("performs real round-trip QR encode + jsQR decode", () => {
    const testText = "WIFI:T:WPA;S:StudioNet;P:Secret123;;";
    const qr = QRCode.create(testText, { errorCorrectionLevel: "M" });
    const size = qr.modules.size;
    const scale = 4;
    const margin = 4;
    const imgSize = (size + margin * 2) * scale;
    const rgba = new Uint8ClampedArray(imgSize * imgSize * 4);
    rgba.fill(255);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (qr.modules.get(y, x)) {
          for (let dy = 0; dy < scale; dy++) {
            for (let dx = 0; dx < scale; dx++) {
              const px = (x + margin) * scale + dx;
              const py = (y + margin) * scale + dy;
              const idx = (py * imgSize + px) * 4;
              rgba[idx] = 0;
              rgba[idx + 1] = 0;
              rgba[idx + 2] = 0;
              rgba[idx + 3] = 255;
            }
          }
        }
      }
    }

    const decoded = jsQR(rgba, imgSize, imgSize);
    expect(decoded?.data).toBe(testText);
  });
});

describe("Scanner Security Analyzer", () => {
  it("flags dangerous URI schemes", () => {
    const res = analyzeScannedPayload("javascript:alert(1)");
    expect(res.urlDetails?.isSuspicious).toBe(true);
    expect(res.summary).toContain("Blocked dangerous URI scheme");
  });

  it("parses Wi-Fi payloads without executing", () => {
    const res = analyzeScannedPayload("WIFI:T:WPA;S:OfficeNet;P:MyPass123;;");
    expect(res.kind).toBe("wifi");
    expect(res.wifiDetails?.ssid).toBe("OfficeNet");
    expect(res.wifiDetails?.password).toBe("MyPass123");
  });

  it("flags unencrypted HTTP and IP-based URLs", () => {
    const res = analyzeScannedPayload("http://192.168.1.1/login");
    expect(res.urlDetails?.isSuspicious).toBe(true);
    expect(res.urlDetails?.warnings.length).toBeGreaterThanOrEqual(2);
  });
});
