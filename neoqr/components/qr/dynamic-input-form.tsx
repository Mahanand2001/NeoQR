"use client";

import { useState } from "react";
import { Eye, EyeOff, Info, ServerOff } from "lucide-react";
import { useQRStore } from "@/lib/store/qr-store";

const inputClass =
  "w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/80 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 transition-colors";

const labelClass =
  "block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5";

export function DynamicInputForm() {
  const { subType, formData, updateField, payload } = useQRStore();
  const [showWifiPass, setShowWifiPass] = useState(false);

  const val = (key: string) => String(formData[key] ?? "");

  const renderFieldError = (msg: string | null) =>
    msg ? (
      <p className="mt-1 text-[11px] font-medium text-red-600 dark:text-red-400">
        {msg}
      </p>
    ) : null;

  // A. URL AND WEB + F. Google Maps + G. Payment URL + J. File URL
  if (
    [
      "website",
      "landing",
      "blog",
      "youtube-video",
      "google-review",
      "app-download",
      "custom-url",
      "google-maps",
      "payment-url",
      "file-url",
    ].includes(subType)
  ) {
    const placeholders: Record<string, string> = {
      website: "https://example.com",
      landing: "https://yoursite.com/launch",
      blog: "https://yoursite.com/blog/article",
      "youtube-video": "https://youtube.com/watch?v=...",
      "google-review": "https://g.page/r/your-place-id/review",
      "app-download": "https://apps.apple.com/app/...",
      "custom-url": "myapp://open/screen",
      "google-maps": "https://maps.google.com/?q=...",
      "payment-url": "https://buy.stripe.com/...",
      "file-url": "https://drive.google.com/file/d/.../view",
    };
    return (
      <div className="space-y-4">
        {subType === "file-url" && (
          <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-3 text-xs text-zinc-600 dark:text-zinc-300 flex gap-2.5">
            <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
            <p>
              QR codes cannot embed arbitrary binary files (PDF, DOCX, XLSX) directly.
              Paste a public link from Google Drive, Dropbox, OneDrive, or your website.
            </p>
          </div>
        )}
        <div>
          <label htmlFor="qr-url" className={labelClass}>
            Destination URL
          </label>
          <input
            id="qr-url"
            type="url"
            value={val("url")}
            onChange={(e) => updateField("url", e.target.value)}
            placeholder={placeholders[subType] ?? "https://"}
            className={inputClass}
          />
          {renderFieldError(
            /^(javascript|data|vbscript):/i.test(val("url").trim())
              ? "Dangerous URI scheme detected. Use https:// or a safe app scheme."
              : null
          )}
          <p className="mt-1.5 text-[11px] text-zinc-500">
            Missing <code className="font-mono">https://</code> is added automatically for web URLs.
          </p>
        </div>
      </div>
    );
  }

  // J2. Optional File Upload Backend Integration Point
  if (subType === "file-upload") {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 dark:text-amber-400">
            <ServerOff className="h-4 w-4" />
            <span>Optional Storage Backend Required</span>
          </div>
          <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
            Because QR Studio is 100% local-first and does not upload your private files to any
            server by default, direct file hosting requires connecting an external storage adapter
            (e.g., S3, Cloudflare R2, or Supabase Storage).
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            A local file path on your device cannot be opened by someone else&apos;s phone.
            Use <strong>Public File URL</strong> or paste your hosted download URL below:
          </p>
        </div>
        <div>
          <label htmlFor="qr-hosted-url" className={labelClass}>
            Hosted File Download URL
          </label>
          <input
            id="qr-hosted-url"
            type="url"
            value={val("url")}
            onChange={(e) => updateField("url", e.target.value)}
            placeholder="https://cdn.yourdomain.com/brochure.pdf"
            className={inputClass}
          />
        </div>
      </div>
    );
  }

  // B. TEXT AND INFORMATION
  if (["plain-text", "long-text", "notes", "product-desc"].includes(subType)) {
    const byteLen = new TextEncoder().encode(val("text")).length;
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label htmlFor="qr-text" className={labelClass}>
            Text Content
          </label>
          <span className="text-[11px] font-mono text-zinc-500">
            {byteLen} bytes
          </span>
        </div>
        <textarea
          id="qr-text"
          rows={subType === "long-text" ? 6 : 4}
          value={val("text")}
          onChange={(e) => updateField("text", e.target.value)}
          placeholder="Enter any text, instructions, serial number, or notes..."
          className={`${inputClass} resize-y`}
        />
        {byteLen > 500 && (
          <p className="text-[11px] text-amber-600 dark:text-amber-400">
            Long text increases QR density. Keep under 1,000 bytes for fast scanning on older cameras.
          </p>
        )}
      </div>
    );
  }

  // C. CONTACT INFORMATION (vCard)
  if (subType === "personal-vcard" || subType === "business-vcard") {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="vc-first" className={labelClass}>First Name</label>
          <input
            id="vc-first"
            type="text"
            value={val("firstName")}
            onChange={(e) => updateField("firstName", e.target.value)}
            placeholder="Alex"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="vc-last" className={labelClass}>Last Name</label>
          <input
            id="vc-last"
            type="text"
            value={val("lastName")}
            onChange={(e) => updateField("lastName", e.target.value)}
            placeholder="Rivera"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="vc-phone" className={labelClass}>Phone Number</label>
          <input
            id="vc-phone"
            type="tel"
            value={val("phone")}
            onChange={(e) => updateField("phone", e.target.value)}
            placeholder="+1 415 555 0199"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="vc-email" className={labelClass}>Email Address</label>
          <input
            id="vc-email"
            type="email"
            value={val("email")}
            onChange={(e) => updateField("email", e.target.value)}
            placeholder="alex@company.com"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="vc-org" className={labelClass}>Organization</label>
          <input
            id="vc-org"
            type="text"
            value={val("org")}
            onChange={(e) => updateField("org", e.target.value)}
            placeholder="Acme Inc."
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="vc-title" className={labelClass}>Job Title</label>
          <input
            id="vc-title"
            type="text"
            value={val("title")}
            onChange={(e) => updateField("title", e.target.value)}
            placeholder="Product Designer"
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="vc-web" className={labelClass}>Website</label>
          <input
            id="vc-web"
            type="url"
            value={val("website")}
            onChange={(e) => updateField("website", e.target.value)}
            placeholder="https://alexrivera.design"
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="vc-addr" className={labelClass}>Physical Address</label>
          <input
            id="vc-addr"
            type="text"
            value={val("address")}
            onChange={(e) => updateField("address", e.target.value)}
            placeholder="548 Market St, San Francisco, CA"
            className={inputClass}
          />
        </div>
      </div>
    );
  }

  // D. COMMUNICATION
  if (subType === "phone") {
    return (
      <div>
        <label htmlFor="comm-phone" className={labelClass}>Phone Number</label>
        <input
          id="comm-phone"
          type="tel"
          value={val("phone")}
          onChange={(e) => updateField("phone", e.target.value)}
          placeholder="+1 415 555 0199"
          className={inputClass}
        />
      </div>
    );
  }

  if (subType === "sms" || subType === "whatsapp") {
    return (
      <div className="space-y-3.5">
        <div>
          <label htmlFor="msg-phone" className={labelClass}>
            {subType === "whatsapp" ? "WhatsApp Number (with country code)" : "Phone Number"}
          </label>
          <input
            id="msg-phone"
            type="tel"
            value={val("phone")}
            onChange={(e) => updateField("phone", e.target.value)}
            placeholder={subType === "whatsapp" ? "+14155550199" : "+1 415 555 0199"}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="msg-body" className={labelClass}>Prefilled Message (Optional)</label>
          <textarea
            id="msg-body"
            rows={3}
            value={val("message")}
            onChange={(e) => updateField("message", e.target.value)}
            placeholder="Hi! I scanned your QR code..."
            className={inputClass}
          />
        </div>
      </div>
    );
  }

  if (subType === "email") {
    return (
      <div className="space-y-3.5">
        <div>
          <label htmlFor="em-to" className={labelClass}>Recipient Email</label>
          <input
            id="em-to"
            type="email"
            value={val("email")}
            onChange={(e) => updateField("email", e.target.value)}
            placeholder="hello@company.com"
            className={inputClass}
          />
          {renderFieldError(
            val("email").trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val("email").trim())
              ? "Enter a valid email address (e.g. name@domain.com)."
              : null
          )}
        </div>
        <div>
          <label htmlFor="em-sub" className={labelClass}>Subject (Optional)</label>
          <input
            id="em-sub"
            type="text"
            value={val("subject")}
            onChange={(e) => updateField("subject", e.target.value)}
            placeholder="Inquiry from QR Code"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="em-body" className={labelClass}>Body (Optional)</label>
          <textarea
            id="em-body"
            rows={3}
            value={val("body")}
            onChange={(e) => updateField("body", e.target.value)}
            placeholder="Write a prefilled email message..."
            className={inputClass}
          />
        </div>
      </div>
    );
  }

  if (subType === "telegram" || subType === "skype") {
    return (
      <div className="space-y-3.5">
        <div>
          <label htmlFor="chat-user" className={labelClass}>
            {subType === "telegram" ? "Telegram Username or Link" : "Skype Username"}
          </label>
          <input
            id="chat-user"
            type="text"
            value={val("username")}
            onChange={(e) => updateField("username", e.target.value)}
            placeholder={subType === "telegram" ? "@username" : "live:username"}
            className={inputClass}
          />
        </div>
        {subType === "skype" && (
          <div>
            <label htmlFor="skype-action" className={labelClass}>Action</label>
            <select
              id="skype-action"
              value={val("action") || "chat"}
              onChange={(e) => updateField("action", e.target.value)}
              className={inputClass}
            >
              <option value="chat">Open Chat</option>
              <option value="call">Start Call</option>
            </select>
          </div>
        )}
      </div>
    );
  }

  // E. WI-FI
  if (subType === "wifi-network") {
    const security = val("security") || "WPA";
    return (
      <div className="space-y-3.5">
        <div>
          <label htmlFor="wifi-ssid" className={labelClass}>Network Name (SSID)</label>
          <input
            id="wifi-ssid"
            type="text"
            value={val("ssid")}
            onChange={(e) => updateField("ssid", e.target.value)}
            placeholder="Studio_Guest_5G"
            className={inputClass}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="wifi-sec" className={labelClass}>Security Type</label>
            <select
              id="wifi-sec"
              value={security}
              onChange={(e) => updateField("security", e.target.value)}
              className={inputClass}
            >
              <option value="WPA">WPA / WPA2 / WPA3</option>
              <option value="WEP">WEP</option>
              <option value="nopass">None (Open Network)</option>
            </select>
          </div>
          {security !== "nopass" && (
            <div>
              <label htmlFor="wifi-pass" className={labelClass}>Password</label>
              <div className="relative">
                <input
                  id="wifi-pass"
                  type={showWifiPass ? "text" : "password"}
                  value={val("password")}
                  onChange={(e) => updateField("password", e.target.value)}
                  placeholder="••••••••"
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowWifiPass((s) => !s)}
                  aria-label={showWifiPass ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 p-1"
                >
                  {showWifiPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}
        </div>
        <label className="flex items-center gap-2.5 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={Boolean(formData["hidden"])}
            onChange={(e) => updateField("hidden", e.target.checked)}
            className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
          />
          <span>Hidden network (SSID not broadcast)</span>
        </label>
      </div>
    );
  }

  // F. LOCATION
  if (subType === "coordinates") {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="loc-lat" className={labelClass}>Latitude</label>
          <input
            id="loc-lat"
            type="text"
            value={val("latitude")}
            onChange={(e) => updateField("latitude", e.target.value)}
            placeholder="37.7749"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="loc-lng" className={labelClass}>Longitude</label>
          <input
            id="loc-lng"
            type="text"
            value={val("longitude")}
            onChange={(e) => updateField("longitude", e.target.value)}
            placeholder="-122.4194"
            className={inputClass}
          />
        </div>
      </div>
    );
  }

  if (subType === "physical-address") {
    return (
      <div>
        <label htmlFor="loc-addr" className={labelClass}>Street Address or Landmark</label>
        <input
          id="loc-addr"
          type="text"
          value={val("address")}
          onChange={(e) => updateField("address", e.target.value)}
          placeholder="1600 Amphitheatre Parkway, Mountain View, CA"
          className={inputClass}
        />
      </div>
    );
  }

  // G. PAYMENTS
  if (subType === "upi") {
    return (
      <div className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="upi-id" className={labelClass}>UPI ID (VPA)</label>
            <input
              id="upi-id"
              type="text"
              value={val("upiId")}
              onChange={(e) => updateField("upiId", e.target.value)}
              placeholder="merchant@upi"
              className={inputClass}
            />
            {renderFieldError(
              val("upiId").trim() && !/^[\w.-]+@[\w.-]+$/.test(val("upiId").trim())
                ? "UPI ID must look like name@bank."
                : null
            )}
          </div>
          <div>
            <label htmlFor="upi-name" className={labelClass}>Merchant / Payee Name</label>
            <input
              id="upi-name"
              type="text"
              value={val("merchantName")}
              onChange={(e) => updateField("merchantName", e.target.value)}
              placeholder="QR Studio Store"
              className={inputClass}
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="upi-amt" className={labelClass}>Amount in INR (Optional)</label>
            <input
              id="upi-amt"
              type="number"
              min="0"
              step="0.01"
              value={val("amount")}
              onChange={(e) => updateField("amount", e.target.value)}
              placeholder="499.00"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="upi-note" className={labelClass}>Transaction Note (Optional)</label>
            <input
              id="upi-note"
              type="text"
              value={val("note")}
              onChange={(e) => updateField("note", e.target.value)}
              placeholder="Order #1042"
              className={inputClass}
            />
          </div>
        </div>
        <p className="text-[11px] text-zinc-500">
          Encodes a standard <code className="font-mono">upi://pay</code> URI. QR Studio does not process payments directly.
        </p>
      </div>
    );
  }

  if (subType === "paypal") {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="pp-user" className={labelClass}>PayPal.me Username or Link</label>
          <input
            id="pp-user"
            type="text"
            value={val("username")}
            onChange={(e) => updateField("username", e.target.value)}
            placeholder="yourname"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="pp-amt" className={labelClass}>Amount (Optional)</label>
          <input
            id="pp-amt"
            type="number"
            min="0"
            step="0.01"
            value={val("amount")}
            onChange={(e) => updateField("amount", e.target.value)}
            placeholder="25.00"
            className={inputClass}
          />
        </div>
      </div>
    );
  }

  // H. EVENTS AND CALENDAR
  if (subType === "calendar-event") {
    return (
      <div className="space-y-3.5">
        <div>
          <label htmlFor="ev-title" className={labelClass}>Event Title</label>
          <input
            id="ev-title"
            type="text"
            value={val("title")}
            onChange={(e) => updateField("title", e.target.value)}
            placeholder="Product Launch Keynote"
            className={inputClass}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="ev-start" className={labelClass}>Start Date & Time</label>
            <input
              id="ev-start"
              type="datetime-local"
              value={val("startDate")}
              onChange={(e) => updateField("startDate", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="ev-end" className={labelClass}>End Date & Time</label>
            <input
              id="ev-end"
              type="datetime-local"
              value={val("endDate")}
              onChange={(e) => updateField("endDate", e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label htmlFor="ev-loc" className={labelClass}>Location (Optional)</label>
          <input
            id="ev-loc"
            type="text"
            value={val("location")}
            onChange={(e) => updateField("location", e.target.value)}
            placeholder="Moscone Center, San Francisco"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="ev-desc" className={labelClass}>Description (Optional)</label>
          <textarea
            id="ev-desc"
            rows={2}
            value={val("description")}
            onChange={(e) => updateField("description", e.target.value)}
            placeholder="Agenda and joining details..."
            className={inputClass}
          />
        </div>
      </div>
    );
  }

  // I. SOCIAL MEDIA
  return (
    <div className="space-y-3">
      <div>
        <label htmlFor="soc-handle" className={labelClass}>
          Username or Profile URL
        </label>
        <input
          id="soc-handle"
          type="text"
          value={val("handle")}
          onChange={(e) => updateField("handle", e.target.value)}
          placeholder="@username or https://..."
          className={inputClass}
        />
      </div>
      {payload && (
        <p className="text-[11px] text-zinc-500 truncate">
          Resolved link: <code className="font-mono text-zinc-700 dark:text-zinc-300">{payload}</code>
        </p>
      )}
    </div>
  );
}
