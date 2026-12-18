export type QRCategoryId =
  | "url"
  | "text"
  | "contact"
  | "communication"
  | "wifi"
  | "location"
  | "payment"
  | "event"
  | "social"
  | "document";

export type QRSubTypeId =
  // URL & Web
  | "website"
  | "landing"
  | "blog"
  | "youtube-video"
  | "google-review"
  | "app-download"
  | "custom-url"
  // Text
  | "plain-text"
  | "long-text"
  | "notes"
  | "product-desc"
  // Contact
  | "personal-vcard"
  | "business-vcard"
  // Communication
  | "phone"
  | "sms"
  | "whatsapp"
  | "email"
  | "telegram"
  | "skype"
  // Wi-Fi
  | "wifi-network"
  // Location
  | "google-maps"
  | "coordinates"
  | "physical-address"
  // Payment
  | "upi"
  | "paypal"
  | "payment-url"
  // Event
  | "calendar-event"
  // Social
  | "instagram"
  | "facebook"
  | "linkedin"
  | "youtube"
  | "x"
  | "pinterest"
  | "snapchat"
  | "tiktok"
  | "github"
  // Document
  | "file-url"
  | "file-upload";

export type DotStyle =
  | "square"
  | "dots"
  | "rounded"
  | "extra-rounded"
  | "classy"
  | "classy-rounded";

export type CornerSquareStyle = "square" | "dot" | "extra-rounded";
export type CornerDotStyle = "square" | "dot";
export type ErrorCorrectionLevel = "L" | "M" | "Q" | "H";

export type FrameStyle =
  | "none"
  | "scan-me"
  | "scan-visit"
  | "scan-pay"
  | "scan-wifi"
  | "custom";

export interface GradientConfig {
  enabled: boolean;
  type: "linear" | "radial";
  rotation: number;
  color1: string;
  color2: string;
}

export interface QRCustomization {
  presetId: string;
  foregroundColor: string;
  backgroundColor: string;
  transparentBg: boolean;
  gradient: GradientConfig;
  dotStyle: DotStyle;
  cornerSquareStyle: CornerSquareStyle;
  cornerDotStyle: CornerDotStyle;
  errorCorrectionLevel: ErrorCorrectionLevel;
  margin: number;
  logoDataUrl?: string;
  logoSize: number; // 0.15 to 0.45
  logoMargin: number; // 0 to 20
  frameStyle: FrameStyle;
  frameText: string;
  frameColor: string;
  frameTextColor: string;
}

export interface QRValidationResult {
  isValid: boolean;
  version: number | null;
  moduleCount: number | null;
  byteLength: number;
  maxCapacityBytes: number;
  utilizationPercent: number;
  contrastRatio: number;
  warnings: {
    id: string;
    severity: "info" | "warning" | "error";
    message: string;
  }[];
}

export interface QRHistoryItem {
  id: string;
  name: string;
  category: QRCategoryId;
  subType: QRSubTypeId;
  payload: string;
  formData: Record<string, unknown>;
  customization: QRCustomization;
  collectionId: string;
  source: "generated" | "scanned" | "bulk";
  createdAt: number;
  updatedAt: number;
}

export interface QRCollection {
  id: string;
  name: string;
  color: string;
  createdAt: number;
}

export type ExportFormat = "png" | "svg" | "jpeg" | "webp" | "pdf";

export interface ExportOptions {
  format: ExportFormat;
  size: number;
  transparentBg: boolean;
  fileName: string;
}
