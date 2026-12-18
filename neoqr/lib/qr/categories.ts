import type { QRCategoryId, QRSubTypeId } from "./types";

export interface QRCategoryMeta {
  id: QRCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  iconName: string;
  subTypes: QRSubTypeMeta[];
}

export interface QRSubTypeMeta {
  id: QRSubTypeId;
  category: QRCategoryId;
  label: string;
  description: string;
  placeholder?: string;
  popular?: boolean;
}

export const QR_CATEGORIES: QRCategoryMeta[] = [
  {
    id: "url",
    label: "URL & Web",
    shortLabel: "URL",
    description: "Websites, landing pages, reviews & app links",
    iconName: "Globe",
    subTypes: [
      { id: "website", category: "url", label: "Website URL", description: "Any website or landing page", popular: true },
      { id: "youtube-video", category: "url", label: "YouTube Video", description: "Direct link to a YouTube video" },
      { id: "google-review", category: "url", label: "Google Review", description: "Collect customer reviews" },
      { id: "app-download", category: "url", label: "App Download", description: "App Store or Google Play link" },
      { id: "blog", category: "url", label: "Blog / Article", description: "Share a post or publication" },
      { id: "custom-url", category: "url", label: "Custom URI / URL", description: "Deep link or custom protocol" },
    ],
  },
  {
    id: "wifi",
    label: "Wi-Fi",
    shortLabel: "Wi-Fi",
    description: "Instant Wi-Fi login without typing passwords",
    iconName: "Wifi",
    subTypes: [
      { id: "wifi-network", category: "wifi", label: "Wi-Fi Network", description: "WPA/WPA2/WPA3, WEP, or Open", popular: true },
    ],
  },
  {
    id: "contact",
    label: "Contact (vCard)",
    shortLabel: "vCard",
    description: "Digital business & personal contact cards",
    iconName: "Contact",
    subTypes: [
      { id: "personal-vcard", category: "contact", label: "Personal Contact", description: "Save directly to phone contacts", popular: true },
      { id: "business-vcard", category: "contact", label: "Business Card", description: "Includes company, role & address" },
    ],
  },
  {
    id: "text",
    label: "Text & Notes",
    shortLabel: "Text",
    description: "Plain text, notes, instructions & product info",
    iconName: "FileText",
    subTypes: [
      { id: "plain-text", category: "text", label: "Plain Text", description: "Short or structured text", popular: true },
      { id: "long-text", category: "text", label: "Long Text / Notes", description: "Up to QR byte capacity with live meter" },
      { id: "product-desc", category: "text", label: "Product Info", description: "Specs, care instructions, or serials" },
    ],
  },
  {
    id: "communication",
    label: "Communication",
    shortLabel: "Message",
    description: "Phone, SMS, WhatsApp, Email, Telegram & Skype",
    iconName: "MessageSquare",
    subTypes: [
      { id: "whatsapp", category: "communication", label: "WhatsApp", description: "Start a chat with prefilled message", popular: true },
      { id: "email", category: "communication", label: "Email", description: "Recipient, subject & body" },
      { id: "phone", category: "communication", label: "Phone Call", description: "One-tap dialer link" },
      { id: "sms", category: "communication", label: "SMS", description: "Text message with prefilled body" },
      { id: "telegram", category: "communication", label: "Telegram", description: "Direct Telegram profile or channel" },
      { id: "skype", category: "communication", label: "Skype", description: "Chat or call URI" },
    ],
  },
  {
    id: "payment",
    label: "Payments",
    shortLabel: "Pay",
    description: "UPI payment QR, PayPal.me & checkout links",
    iconName: "CreditCard",
    subTypes: [
      { id: "upi", category: "payment", label: "UPI Payment", description: "Standard UPI URI with optional amount", popular: true },
      { id: "paypal", category: "payment", label: "PayPal.me", description: "Direct PayPal payment link" },
      { id: "payment-url", category: "payment", label: "Payment Link", description: "Stripe, Razorpay, or checkout URL" },
    ],
  },
  {
    id: "social",
    label: "Social Media",
    shortLabel: "Social",
    description: "Instagram, LinkedIn, X, GitHub, TikTok & more",
    iconName: "Share2",
    subTypes: [
      { id: "instagram", category: "social", label: "Instagram", description: "Username or profile URL", popular: true },
      { id: "linkedin", category: "social", label: "LinkedIn", description: "Profile or company page" },
      { id: "x", category: "social", label: "X / Twitter", description: "Handle or profile URL" },
      { id: "youtube", category: "social", label: "YouTube", description: "Channel handle or URL" },
      { id: "github", category: "social", label: "GitHub", description: "Developer profile or org" },
      { id: "tiktok", category: "social", label: "TikTok", description: "Creator handle or URL" },
      { id: "facebook", category: "social", label: "Facebook", description: "Profile or page URL" },
      { id: "pinterest", category: "social", label: "Pinterest", description: "Board or profile" },
      { id: "snapchat", category: "social", label: "Snapchat", description: "Add friend link" },
    ],
  },
  {
    id: "location",
    label: "Location & Maps",
    shortLabel: "Maps",
    description: "Coordinates, street addresses & Google Maps",
    iconName: "MapPin",
    subTypes: [
      { id: "physical-address", category: "location", label: "Physical Address", description: "Opens in default Maps app" },
      { id: "coordinates", category: "location", label: "Latitude & Longitude", description: "Exact GPS pin" },
      { id: "google-maps", category: "location", label: "Google Maps URL", description: "Custom shared map link" },
    ],
  },
  {
    id: "event",
    label: "Events & Calendar",
    shortLabel: "Event",
    description: "iCalendar (.ics) events with date & location",
    iconName: "Calendar",
    subTypes: [
      { id: "calendar-event", category: "event", label: "Calendar Event", description: "Add directly to Apple/Google Calendar" },
    ],
  },
  {
    id: "document",
    label: "Documents & Files",
    shortLabel: "Files",
    description: "PDFs, images, docs via public or hosted URL",
    iconName: "FolderOpen",
    subTypes: [
      { id: "file-url", category: "document", label: "Public File URL", description: "Drive, Dropbox, S3, or web PDF link" },
      { id: "file-upload", category: "document", label: "Hosted Upload (Optional)", description: "Requires external storage backend" },
    ],
  },
];

export function getCategoryById(id: QRCategoryId): QRCategoryMeta {
  return QR_CATEGORIES.find((c) => c.id === id) ?? QR_CATEGORIES[0];
}

export function getSubTypeMeta(subTypeId: QRSubTypeId): QRSubTypeMeta {
  for (const cat of QR_CATEGORIES) {
    const found = cat.subTypes.find((s) => s.id === subTypeId);
    if (found) return found;
  }
  return QR_CATEGORIES[0].subTypes[0];
}
