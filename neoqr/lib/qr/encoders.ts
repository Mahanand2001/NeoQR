import type { QRSubTypeId } from "./types";

function escapeVCard(val: string): string {
  return val
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

function escapeWifi(val: string): string {
  return val
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/:/g, "\\:")
    .replace(/"/g, '\\"');
}

function escapeICal(val: string): string {
  return val
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function formatICalDate(isoLocal: string): string {
  if (!isoLocal) return "";
  // Accepts YYYY-MM-DDTHH:mm or YYYY-MM-DD
  const cleaned = isoLocal.replace(/[-:]/g, "");
  if (cleaned.length === 8) return `${cleaned}T000000`;
  if (cleaned.length === 13) return `${cleaned}00`;
  return cleaned.slice(0, 15);
}

const SOCIAL_BASE_URLS: Record<string, string> = {
  instagram: "https://instagram.com/",
  facebook: "https://facebook.com/",
  linkedin: "https://linkedin.com/in/",
  youtube: "https://youtube.com/@",
  x: "https://x.com/",
  pinterest: "https://pinterest.com/",
  snapchat: "https://snapchat.com/add/",
  tiktok: "https://tiktok.com/@",
  github: "https://github.com/",
};

export function encodeSocialUrl(platform: string, input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const handle = trimmed.replace(/^@/, "");
  const base = SOCIAL_BASE_URLS[platform] ?? "https://";
  return `${base}${encodeURIComponent(handle)}`;
}

export function encodeQRPayload(
  subType: QRSubTypeId,
  data: Record<string, unknown>
): string {
  const str = (key: string) => String(data[key] ?? "").trim();
  const bool = (key: string) => Boolean(data[key]);

  switch (subType) {
    // A. URL AND WEB
    case "website":
    case "landing":
    case "blog":
    case "youtube-video":
    case "google-review":
    case "app-download":
    case "custom-url":
    case "payment-url":
    case "file-url":
    case "file-upload":
      return normalizeUrl(str("url"));

    // B. TEXT AND INFORMATION
    case "plain-text":
    case "long-text":
    case "notes":
    case "product-desc":
      return String(data["text"] ?? "");

    // C. CONTACT INFORMATION (vCard 3.0)
    case "personal-vcard":
    case "business-vcard": {
      const firstName = str("firstName");
      const lastName = str("lastName");
      const fullName = [firstName, lastName].filter(Boolean).join(" ") || str("org");
      if (!fullName && !str("phone") && !str("email")) return "";

      const lines = [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${escapeVCard(lastName)};${escapeVCard(firstName)};;;`,
        `FN:${escapeVCard(fullName)}`,
      ];
      if (str("org")) lines.push(`ORG:${escapeVCard(str("org"))}`);
      if (str("title")) lines.push(`TITLE:${escapeVCard(str("title"))}`);
      if (str("phone")) lines.push(`TEL;TYPE=CELL:${str("phone")}`);
      if (str("email")) lines.push(`EMAIL;TYPE=INTERNET:${str("email")}`);
      if (str("website")) lines.push(`URL:${normalizeUrl(str("website"))}`);
      if (str("address")) {
        lines.push(`ADR;TYPE=WORK:;;${escapeVCard(str("address"))};;;;`);
      }
      lines.push("END:VCARD");
      return lines.join("\n");
    }

    // D. COMMUNICATION
    case "phone": {
      const phone = str("phone").replace(/\s+/g, "");
      return phone ? `tel:${phone}` : "";
    }
    case "sms": {
      const phone = str("phone").replace(/\s+/g, "");
      const message = str("message");
      if (!phone) return "";
      return message ? `SMSTO:${phone}:${message}` : `SMSTO:${phone}`;
    }
    case "whatsapp": {
      const phone = str("phone").replace(/[^\d]/g, "");
      const message = str("message");
      if (!phone) return "";
      return message
        ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
        : `https://wa.me/${phone}`;
    }
    case "email": {
      const email = str("email");
      if (!email) return "";
      const params = new URLSearchParams();
      if (str("subject")) params.set("subject", str("subject"));
      if (str("body")) params.set("body", str("body"));
      const qs = params.toString();
      return qs ? `mailto:${email}?${qs}` : `mailto:${email}`;
    }
    case "telegram": {
      const username = str("username").replace(/^@/, "");
      if (!username) return "";
      if (/^https?:\/\//i.test(username)) return username;
      return `https://t.me/${encodeURIComponent(username)}`;
    }
    case "skype": {
      const username = str("username");
      const action = str("action") || "chat";
      return username ? `skype:${username}?${action}` : "";
    }

    // E. WI-FI
    case "wifi-network": {
      const ssid = str("ssid");
      if (!ssid) return "";
      const security = str("security") || "WPA";
      const password = str("password");
      const hidden = bool("hidden");
      const parts = [`T:${security}`, `S:${escapeWifi(ssid)}`];
      if (security !== "nopass" && password) {
        parts.push(`P:${escapeWifi(password)}`);
      }
      if (hidden) {
        parts.push("H:true");
      }
      return `WIFI:${parts.join(";")};;`;
    }

    // F. LOCATION AND MAPS
    case "google-maps":
      return normalizeUrl(str("url"));
    case "coordinates": {
      const lat = str("latitude");
      const lng = str("longitude");
      if (!lat || !lng) return "";
      return `https://maps.google.com/?q=${encodeURIComponent(`${lat},${lng}`)}`;
    }
    case "physical-address": {
      const address = str("address");
      return address
        ? `https://maps.google.com/?q=${encodeURIComponent(address)}`
        : "";
    }

    // G. BUSINESS AND PAYMENTS
    case "upi": {
      const upiId = str("upiId");
      const merchantName = str("merchantName");
      if (!upiId) return "";
      const params = new URLSearchParams();
      params.set("pa", upiId);
      if (merchantName) params.set("pn", merchantName);
      if (str("amount")) params.set("am", str("amount"));
      params.set("cu", "INR");
      if (str("note")) params.set("tn", str("note"));
      return `upi://pay?${params.toString()}`;
    }
    case "paypal": {
      const handle = str("username").replace(/^@/, "");
      const amount = str("amount");
      if (!handle) return "";
      if (/^https?:\/\//i.test(handle)) return handle;
      return amount
        ? `https://paypal.me/${encodeURIComponent(handle)}/${encodeURIComponent(amount)}`
        : `https://paypal.me/${encodeURIComponent(handle)}`;
    }

    // H. EVENTS AND CALENDAR
    case "calendar-event": {
      const title = str("title");
      const start = formatICalDate(str("startDate"));
      if (!title || !start) return "";
      const end = formatICalDate(str("endDate")) || start;
      const lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "BEGIN:VEVENT",
        `SUMMARY:${escapeICal(title)}`,
        `DTSTART:${start}`,
        `DTEND:${end}`,
      ];
      if (str("location")) lines.push(`LOCATION:${escapeICal(str("location"))}`);
      if (str("description")) {
        lines.push(`DESCRIPTION:${escapeICal(str("description"))}`);
      }
      lines.push("END:VEVENT", "END:VCALENDAR");
      return lines.join("\n");
    }

    // I. SOCIAL MEDIA
    case "instagram":
    case "facebook":
    case "linkedin":
    case "youtube":
    case "x":
    case "pinterest":
    case "snapchat":
    case "tiktok":
    case "github":
      return encodeSocialUrl(subType, str("handle"));

    default:
      return "";
  }
}
